import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { CacheKeys, CacheTtlSeconds } from '../../cache/cache.constants';
import { RedisCacheService } from '../../cache/redis-cache.service';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateLocationDto } from './dto/create-location.dto';
import { UpdateLocationDto } from './dto/update-location.dto';
import { QueryLocationDto } from './dto/query-location.dto';

@Injectable()
export class LocationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: RedisCacheService,
  ) {}

  async create(userId: string, dto: CreateLocationDto) {
    const location = await this.prisma.location.create({
      data: {
        ...dto,
        userId,
      },
      include: { media: true, tags: { include: { tag: true } } },
    });

    await this.cache.invalidateUserTravelData(userId);
    return location;
  }

  async findAll(userId: string, query: QueryLocationDto) {
    const normalizedQuery = {
      page: query.page ?? 1,
      limit: query.limit ?? 20,
      country: query.country ?? null,
      category: query.category ?? null,
      search: query.search ?? null,
      sortBy: query.sortBy ?? 'visitDate',
      order: query.order ?? 'desc',
    };
    const cacheKey = CacheKeys.locationsList(userId, this.cache.buildHash(normalizedQuery));
    const cached = await this.cache.getJson(cacheKey);
    if (cached) return cached;

    const { page, limit, country, category, search, sortBy, order } = normalizedQuery;
    const skip = (page - 1) * limit;

    const where: any = { userId };
    if (country) where.country = country;
    if (category) where.category = category;
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { city: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [locations, total] = await Promise.all([
      this.prisma.location.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: order },
        include: { media: true, tags: { include: { tag: true } } },
      }),
      this.prisma.location.count({ where }),
    ]);

    const result = {
      data: locations,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };

    await this.cache.setJson(cacheKey, result, CacheTtlSeconds.locationsList);
    return result;
  }

  async findById(id: string, userId: string) {
    const location = await this.prisma.location.findUnique({
      where: { id },
      include: { media: true, tags: { include: { tag: true } } },
    });

    if (!location) throw new NotFoundException('Location not found');
    if (location.userId !== userId) throw new ForbiddenException();

    return location;
  }

  async update(id: string, userId: string, dto: UpdateLocationDto) {
    await this.findById(id, userId);

    const location = await this.prisma.location.update({
      where: { id },
      data: dto,
      include: { media: true, tags: { include: { tag: true } } },
    });

    await this.cache.invalidateUserTravelData(userId);
    return location;
  }

  async delete(id: string, userId: string) {
    await this.findById(id, userId);
    await this.prisma.location.delete({ where: { id } });
    await this.cache.invalidateUserTravelData(userId);
    return { message: 'Location deleted successfully' };
  }

  async findNearby(userId: string, lat: number, lng: number, radiusKm: number = 50) {
    const radiusMeters = radiusKm * 1000;

    const locations = await this.prisma.$queryRaw`
      SELECT l.*,
        ST_Distance(l.geom, ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)::geography) as distance
      FROM locations l
      WHERE l.user_id = ${userId}
        AND ST_DWithin(l.geom, ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)::geography, ${radiusMeters})
      ORDER BY distance ASC
      LIMIT 50
    `;

    return locations;
  }

  async getVisitedCountries(userId: string) {
    const cacheKey = CacheKeys.locationsCountries(userId);
    const cached = await this.cache.getJson<string[]>(cacheKey);
    if (cached) return cached;

    const countries = await this.prisma.location.findMany({
      where: { userId, country: { not: null } },
      select: { country: true },
      distinct: ['country'],
      orderBy: { country: 'asc' },
    });

    const result = countries
      .map((c: Prisma.LocationGetPayload<{ select: { country: true } }>) => c.country)
      .filter((country: string | null): country is string => Boolean(country));
    await this.cache.setJson(cacheKey, result, CacheTtlSeconds.locationsCountries);
    return result;
  }
}

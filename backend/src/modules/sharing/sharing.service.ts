import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, LocationCategory } from '@prisma/client';
import { randomBytes } from 'crypto';
import { CacheKeys, CacheTtlSeconds } from '../../cache/cache.constants';
import { RedisCacheService } from '../../cache/redis-cache.service';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateSharedMapDto } from './dto/create-shared-map.dto';
import { UpdateSharedMapDto } from './dto/update-shared-map.dto';

@Injectable()
export class SharingService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: RedisCacheService,
  ) {}

  async findMine(userId: string) {
    return this.prisma.sharedMap.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(userId: string, dto: CreateSharedMapDto) {
    const sharedMap = await this.prisma.sharedMap.create({
      data: {
        title: dto.title,
        description: dto.description,
        isPublic: dto.isPublic,
        filters: dto.filters as Prisma.InputJsonValue | undefined,
        userId,
        slug: randomBytes(6).toString('base64url'),
        expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : undefined,
      },
    });

    await this.cache.registerSharedMapSlug(userId, sharedMap.slug);
    await this.cache.invalidateUserSharedPublicMaps(userId);
    return sharedMap;
  }

  async findPublicBySlug(slug: string) {
    const cacheKey = CacheKeys.sharedPublicMap(slug);
    const cached = await this.cache.getJson<any>(cacheKey);
    if (cached) {
      const viewCountDelta = await this.cache.incr(CacheKeys.sharedMapViewCounter(slug));
      return { ...cached, viewCount: Number(cached.viewCount || 0) + viewCountDelta };
    }

    const sharedMap = await this.prisma.sharedMap.findUnique({ where: { slug } });
    if (!sharedMap || !sharedMap.isPublic) throw new NotFoundException('Shared map not found');
    if (sharedMap.expiresAt && sharedMap.expiresAt < new Date()) throw new NotFoundException('Shared map expired');

    await this.cache.incr(CacheKeys.sharedMapViewCounter(slug));
    const locations = await this.findSharedLocations(sharedMap.userId, sharedMap.filters as { countries?: string[]; categories?: string[] } | undefined);
    const result = { ...sharedMap, viewCount: sharedMap.viewCount + 1, locations };

    await this.cache.registerSharedMapSlug(sharedMap.userId, sharedMap.slug);
    await this.cache.setJson(cacheKey, result, CacheTtlSeconds.sharedPublicMap);
    return result;
  }

  async update(id: string, userId: string, dto: UpdateSharedMapDto) {
    const existing = await this.assertOwner(id, userId);
    const updated = await this.prisma.sharedMap.update({
      where: { id },
      data: {
        title: dto.title,
        description: dto.description,
        isPublic: dto.isPublic,
        filters: dto.filters as Prisma.InputJsonValue | undefined,
        expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : undefined,
      },
    });

    await this.cache.registerSharedMapSlug(userId, existing.slug);
    await this.cache.invalidateUserSharedPublicMaps(userId);
    return updated;
  }

  async delete(id: string, userId: string) {
    const sharedMap = await this.assertOwner(id, userId);
    await this.prisma.sharedMap.delete({ where: { id } });
    await this.cache.del(CacheKeys.sharedPublicMap(sharedMap.slug), CacheKeys.sharedMapViewCounter(sharedMap.slug));
    await this.cache.invalidateUserSharedPublicMaps(userId);
    return { message: 'Shared map deleted successfully' };
  }

  private async assertOwner(id: string, userId: string) {
    const sharedMap = await this.prisma.sharedMap.findUnique({ where: { id } });
    if (!sharedMap) throw new NotFoundException('Shared map not found');
    if (sharedMap.userId !== userId) throw new ForbiddenException();
    return sharedMap;
  }

  private findSharedLocations(userId: string, filters?: { countries?: string[]; categories?: string[] }) {
    return this.prisma.location.findMany({
      where: {
        userId,
        country: filters?.countries?.length ? { in: filters.countries } : undefined,
        category: filters?.categories?.length ? { in: filters.categories as LocationCategory[] } : undefined,
      },
      orderBy: { visitDate: 'desc' },
      include: { media: true, tags: { include: { tag: true } } },
    });
  }
}

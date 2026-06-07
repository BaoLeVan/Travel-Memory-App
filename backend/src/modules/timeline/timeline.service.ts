import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CacheKeys, CacheTtlSeconds } from '../../cache/cache.constants';
import { RedisCacheService } from '../../cache/redis-cache.service';

type TimelineLocation = { visitDate: Date } & Record<string, unknown>;

type TimelineBucket = {
  year: number;
  locations: TimelineLocation[];
};

@Injectable()
export class TimelineService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: RedisCacheService,
  ) {}

  async findAll(userId: string) {
    const cacheKey = CacheKeys.timelineAll(userId);
    const cached = await this.cache.getJson<TimelineBucket[]>(cacheKey);
    if (cached) return cached;

    const locations = await this.prisma.location.findMany({
      where: { userId },
      orderBy: { visitDate: 'desc' },
      include: { media: true, tags: { include: { tag: true } } },
    });

    const result = this.groupByYear(locations);
    await this.cache.setJson(cacheKey, result, CacheTtlSeconds.timeline);
    return result;
  }

  async findByYear(userId: string, year: number) {
    const cacheKey = CacheKeys.timelineYear(userId, year);
    const cached = await this.cache.getJson(cacheKey);
    if (cached) return cached;

    const start = new Date(Date.UTC(year, 0, 1));
    const end = new Date(Date.UTC(year + 1, 0, 1));

    const result = await this.prisma.location.findMany({
      where: { userId, visitDate: { gte: start, lt: end } },
      orderBy: { visitDate: 'desc' },
      include: { media: true, tags: { include: { tag: true } } },
    });

    await this.cache.setJson(cacheKey, result, CacheTtlSeconds.timeline);
    return result;
  }

  private groupByYear(locations: TimelineLocation[]) {
    return locations.reduce<TimelineBucket[]>((acc, location) => {
      const year = location.visitDate.getUTCFullYear();
      const bucket = acc.find((item) => item.year === year);
      if (bucket) {
        bucket.locations.push(location);
      } else {
        acc.push({ year, locations: [location] });
      }
      return acc;
    }, []);
  }
}

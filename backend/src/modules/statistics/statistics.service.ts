import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CacheKeys, CacheTtlSeconds } from '../../cache/cache.constants';
import { RedisCacheService } from '../../cache/redis-cache.service';

@Injectable()
export class StatisticsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: RedisCacheService,
  ) {}

  async overview(userId: string) {
    const cacheKey = CacheKeys.statisticsOverview(userId);
    const cached = await this.cache.getJson(cacheKey);
    if (cached) return cached;

    const [totalLocations, totalMedia, countries, latestLocation] = await Promise.all([
      this.prisma.location.count({ where: { userId } }),
      this.prisma.media.count({ where: { userId } }),
      this.prisma.location.findMany({
        where: { userId, country: { not: null } },
        select: { country: true },
        distinct: ['country'],
      }),
      this.prisma.location.findFirst({ where: { userId }, orderBy: { visitDate: 'desc' } }),
    ]);

    const result = {
      totalLocations,
      totalMedia,
      totalCountries: countries.length,
      latestLocation,
    };

    await this.cache.setJson(cacheKey, result, CacheTtlSeconds.statisticsOverview);
    return result;
  }

  async countries(userId: string) {
    const cacheKey = CacheKeys.statisticsCountries(userId);
    const cached = await this.cache.getJson(cacheKey);
    if (cached) return cached;

    const result = await this.prisma.location.groupBy({
      by: ['country'],
      where: { userId, country: { not: null } },
      _count: { _all: true },
      orderBy: { _count: { country: 'desc' } },
    });

    await this.cache.setJson(cacheKey, result, CacheTtlSeconds.statisticsBreakdown);
    return result;
  }

  async categories(userId: string) {
    const cacheKey = CacheKeys.statisticsCategories(userId);
    const cached = await this.cache.getJson(cacheKey);
    if (cached) return cached;

    const result = await this.prisma.location.groupBy({
      by: ['category'],
      where: { userId },
      _count: { _all: true },
      orderBy: { _count: { category: 'desc' } },
    });

    await this.cache.setJson(cacheKey, result, CacheTtlSeconds.statisticsBreakdown);
    return result;
  }

  async monthly(userId: string) {
    const cacheKey = CacheKeys.statisticsMonthly(userId);
    const cached = await this.cache.getJson(cacheKey);
    if (cached) return cached;

    const result = await this.prisma.$queryRaw`
      SELECT date_trunc('month', visit_date) AS month, count(*)::int AS count
      FROM locations
      WHERE user_id = ${userId}
      GROUP BY month
      ORDER BY month DESC
    `;

    await this.cache.setJson(cacheKey, result, CacheTtlSeconds.statisticsBreakdown);
    return result;
  }

  async heatmap(userId: string) {
    const cacheKey = CacheKeys.statisticsHeatmap(userId);
    const cached = await this.cache.getJson(cacheKey);
    if (cached) return cached;

    const result = await this.prisma.location.findMany({
      where: { userId },
      select: { id: true, title: true, latitude: true, longitude: true, visitDate: true, rating: true },
      orderBy: { visitDate: 'desc' },
    });

    await this.cache.setJson(cacheKey, result, CacheTtlSeconds.statisticsHeatmap);
    return result;
  }
}

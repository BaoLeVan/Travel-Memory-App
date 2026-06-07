"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StatisticsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const cache_constants_1 = require("../../cache/cache.constants");
const redis_cache_service_1 = require("../../cache/redis-cache.service");
let StatisticsService = class StatisticsService {
    constructor(prisma, cache) {
        this.prisma = prisma;
        this.cache = cache;
    }
    async overview(userId) {
        const cacheKey = cache_constants_1.CacheKeys.statisticsOverview(userId);
        const cached = await this.cache.getJson(cacheKey);
        if (cached)
            return cached;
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
        await this.cache.setJson(cacheKey, result, cache_constants_1.CacheTtlSeconds.statisticsOverview);
        return result;
    }
    async countries(userId) {
        const cacheKey = cache_constants_1.CacheKeys.statisticsCountries(userId);
        const cached = await this.cache.getJson(cacheKey);
        if (cached)
            return cached;
        const result = await this.prisma.location.groupBy({
            by: ['country'],
            where: { userId, country: { not: null } },
            _count: { _all: true },
            orderBy: { _count: { country: 'desc' } },
        });
        await this.cache.setJson(cacheKey, result, cache_constants_1.CacheTtlSeconds.statisticsBreakdown);
        return result;
    }
    async categories(userId) {
        const cacheKey = cache_constants_1.CacheKeys.statisticsCategories(userId);
        const cached = await this.cache.getJson(cacheKey);
        if (cached)
            return cached;
        const result = await this.prisma.location.groupBy({
            by: ['category'],
            where: { userId },
            _count: { _all: true },
            orderBy: { _count: { category: 'desc' } },
        });
        await this.cache.setJson(cacheKey, result, cache_constants_1.CacheTtlSeconds.statisticsBreakdown);
        return result;
    }
    async monthly(userId) {
        const cacheKey = cache_constants_1.CacheKeys.statisticsMonthly(userId);
        const cached = await this.cache.getJson(cacheKey);
        if (cached)
            return cached;
        const result = await this.prisma.$queryRaw `
      SELECT date_trunc('month', visit_date) AS month, count(*)::int AS count
      FROM locations
      WHERE user_id = ${userId}
      GROUP BY month
      ORDER BY month DESC
    `;
        await this.cache.setJson(cacheKey, result, cache_constants_1.CacheTtlSeconds.statisticsBreakdown);
        return result;
    }
    async heatmap(userId) {
        const cacheKey = cache_constants_1.CacheKeys.statisticsHeatmap(userId);
        const cached = await this.cache.getJson(cacheKey);
        if (cached)
            return cached;
        const result = await this.prisma.location.findMany({
            where: { userId },
            select: { id: true, title: true, latitude: true, longitude: true, visitDate: true, rating: true },
            orderBy: { visitDate: 'desc' },
        });
        await this.cache.setJson(cacheKey, result, cache_constants_1.CacheTtlSeconds.statisticsHeatmap);
        return result;
    }
};
exports.StatisticsService = StatisticsService;
exports.StatisticsService = StatisticsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        redis_cache_service_1.RedisCacheService])
], StatisticsService);
//# sourceMappingURL=statistics.service.js.map
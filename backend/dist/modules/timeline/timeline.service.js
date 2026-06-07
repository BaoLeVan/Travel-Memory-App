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
exports.TimelineService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const cache_constants_1 = require("../../cache/cache.constants");
const redis_cache_service_1 = require("../../cache/redis-cache.service");
let TimelineService = class TimelineService {
    constructor(prisma, cache) {
        this.prisma = prisma;
        this.cache = cache;
    }
    async findAll(userId) {
        const cacheKey = cache_constants_1.CacheKeys.timelineAll(userId);
        const cached = await this.cache.getJson(cacheKey);
        if (cached)
            return cached;
        const locations = await this.prisma.location.findMany({
            where: { userId },
            orderBy: { visitDate: 'desc' },
            include: { media: true, tags: { include: { tag: true } } },
        });
        const result = this.groupByYear(locations);
        await this.cache.setJson(cacheKey, result, cache_constants_1.CacheTtlSeconds.timeline);
        return result;
    }
    async findByYear(userId, year) {
        const cacheKey = cache_constants_1.CacheKeys.timelineYear(userId, year);
        const cached = await this.cache.getJson(cacheKey);
        if (cached)
            return cached;
        const start = new Date(Date.UTC(year, 0, 1));
        const end = new Date(Date.UTC(year + 1, 0, 1));
        const result = await this.prisma.location.findMany({
            where: { userId, visitDate: { gte: start, lt: end } },
            orderBy: { visitDate: 'desc' },
            include: { media: true, tags: { include: { tag: true } } },
        });
        await this.cache.setJson(cacheKey, result, cache_constants_1.CacheTtlSeconds.timeline);
        return result;
    }
    groupByYear(locations) {
        return locations.reduce((acc, location) => {
            const year = location.visitDate.getUTCFullYear();
            const bucket = acc.find((item) => item.year === year);
            if (bucket) {
                bucket.locations.push(location);
            }
            else {
                acc.push({ year, locations: [location] });
            }
            return acc;
        }, []);
    }
};
exports.TimelineService = TimelineService;
exports.TimelineService = TimelineService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        redis_cache_service_1.RedisCacheService])
], TimelineService);
//# sourceMappingURL=timeline.service.js.map
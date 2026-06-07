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
exports.SharingService = void 0;
const common_1 = require("@nestjs/common");
const crypto_1 = require("crypto");
const cache_constants_1 = require("../../cache/cache.constants");
const redis_cache_service_1 = require("../../cache/redis-cache.service");
const prisma_service_1 = require("../../prisma/prisma.service");
let SharingService = class SharingService {
    constructor(prisma, cache) {
        this.prisma = prisma;
        this.cache = cache;
    }
    async findMine(userId) {
        return this.prisma.sharedMap.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
        });
    }
    async create(userId, dto) {
        const sharedMap = await this.prisma.sharedMap.create({
            data: {
                title: dto.title,
                description: dto.description,
                isPublic: dto.isPublic,
                filters: dto.filters,
                userId,
                slug: (0, crypto_1.randomBytes)(6).toString('base64url'),
                expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : undefined,
            },
        });
        await this.cache.registerSharedMapSlug(userId, sharedMap.slug);
        await this.cache.invalidateUserSharedPublicMaps(userId);
        return sharedMap;
    }
    async findPublicBySlug(slug) {
        const cacheKey = cache_constants_1.CacheKeys.sharedPublicMap(slug);
        const cached = await this.cache.getJson(cacheKey);
        if (cached) {
            const viewCountDelta = await this.cache.incr(cache_constants_1.CacheKeys.sharedMapViewCounter(slug));
            return { ...cached, viewCount: Number(cached.viewCount || 0) + viewCountDelta };
        }
        const sharedMap = await this.prisma.sharedMap.findUnique({ where: { slug } });
        if (!sharedMap || !sharedMap.isPublic)
            throw new common_1.NotFoundException('Shared map not found');
        if (sharedMap.expiresAt && sharedMap.expiresAt < new Date())
            throw new common_1.NotFoundException('Shared map expired');
        await this.cache.incr(cache_constants_1.CacheKeys.sharedMapViewCounter(slug));
        const locations = await this.findSharedLocations(sharedMap.userId, sharedMap.filters);
        const result = { ...sharedMap, viewCount: sharedMap.viewCount + 1, locations };
        await this.cache.registerSharedMapSlug(sharedMap.userId, sharedMap.slug);
        await this.cache.setJson(cacheKey, result, cache_constants_1.CacheTtlSeconds.sharedPublicMap);
        return result;
    }
    async update(id, userId, dto) {
        const existing = await this.assertOwner(id, userId);
        const updated = await this.prisma.sharedMap.update({
            where: { id },
            data: {
                title: dto.title,
                description: dto.description,
                isPublic: dto.isPublic,
                filters: dto.filters,
                expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : undefined,
            },
        });
        await this.cache.registerSharedMapSlug(userId, existing.slug);
        await this.cache.invalidateUserSharedPublicMaps(userId);
        return updated;
    }
    async delete(id, userId) {
        const sharedMap = await this.assertOwner(id, userId);
        await this.prisma.sharedMap.delete({ where: { id } });
        await this.cache.del(cache_constants_1.CacheKeys.sharedPublicMap(sharedMap.slug), cache_constants_1.CacheKeys.sharedMapViewCounter(sharedMap.slug));
        await this.cache.invalidateUserSharedPublicMaps(userId);
        return { message: 'Shared map deleted successfully' };
    }
    async assertOwner(id, userId) {
        const sharedMap = await this.prisma.sharedMap.findUnique({ where: { id } });
        if (!sharedMap)
            throw new common_1.NotFoundException('Shared map not found');
        if (sharedMap.userId !== userId)
            throw new common_1.ForbiddenException();
        return sharedMap;
    }
    findSharedLocations(userId, filters) {
        return this.prisma.location.findMany({
            where: {
                userId,
                country: filters?.countries?.length ? { in: filters.countries } : undefined,
                category: filters?.categories?.length ? { in: filters.categories } : undefined,
            },
            orderBy: { visitDate: 'desc' },
            include: { media: true, tags: { include: { tag: true } } },
        });
    }
};
exports.SharingService = SharingService;
exports.SharingService = SharingService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        redis_cache_service_1.RedisCacheService])
], SharingService);
//# sourceMappingURL=sharing.service.js.map
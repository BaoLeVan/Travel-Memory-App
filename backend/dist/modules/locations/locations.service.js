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
exports.LocationsService = void 0;
const common_1 = require("@nestjs/common");
const cache_constants_1 = require("../../cache/cache.constants");
const redis_cache_service_1 = require("../../cache/redis-cache.service");
const prisma_service_1 = require("../../prisma/prisma.service");
let LocationsService = class LocationsService {
    constructor(prisma, cache) {
        this.prisma = prisma;
        this.cache = cache;
    }
    async create(userId, dto) {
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
    async findAll(userId, query) {
        const normalizedQuery = {
            page: query.page ?? 1,
            limit: query.limit ?? 20,
            country: query.country ?? null,
            category: query.category ?? null,
            search: query.search ?? null,
            sortBy: query.sortBy ?? 'visitDate',
            order: query.order ?? 'desc',
        };
        const cacheKey = cache_constants_1.CacheKeys.locationsList(userId, this.cache.buildHash(normalizedQuery));
        const cached = await this.cache.getJson(cacheKey);
        if (cached)
            return cached;
        const { page, limit, country, category, search, sortBy, order } = normalizedQuery;
        const skip = (page - 1) * limit;
        const where = { userId };
        if (country)
            where.country = country;
        if (category)
            where.category = category;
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
        await this.cache.setJson(cacheKey, result, cache_constants_1.CacheTtlSeconds.locationsList);
        return result;
    }
    async findById(id, userId) {
        const location = await this.prisma.location.findUnique({
            where: { id },
            include: { media: true, tags: { include: { tag: true } } },
        });
        if (!location)
            throw new common_1.NotFoundException('Location not found');
        if (location.userId !== userId)
            throw new common_1.ForbiddenException();
        return location;
    }
    async update(id, userId, dto) {
        await this.findById(id, userId);
        const location = await this.prisma.location.update({
            where: { id },
            data: dto,
            include: { media: true, tags: { include: { tag: true } } },
        });
        await this.cache.invalidateUserTravelData(userId);
        return location;
    }
    async delete(id, userId) {
        await this.findById(id, userId);
        await this.prisma.location.delete({ where: { id } });
        await this.cache.invalidateUserTravelData(userId);
        return { message: 'Location deleted successfully' };
    }
    async findNearby(userId, lat, lng, radiusKm = 50) {
        const radiusMeters = radiusKm * 1000;
        const locations = await this.prisma.$queryRaw `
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
    async getVisitedCountries(userId) {
        const cacheKey = cache_constants_1.CacheKeys.locationsCountries(userId);
        const cached = await this.cache.getJson(cacheKey);
        if (cached)
            return cached;
        const countries = await this.prisma.location.findMany({
            where: { userId, country: { not: null } },
            select: { country: true },
            distinct: ['country'],
            orderBy: { country: 'asc' },
        });
        const result = countries.map((c) => c.country).filter(Boolean);
        await this.cache.setJson(cacheKey, result, cache_constants_1.CacheTtlSeconds.locationsCountries);
        return result;
    }
};
exports.LocationsService = LocationsService;
exports.LocationsService = LocationsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        redis_cache_service_1.RedisCacheService])
], LocationsService);
//# sourceMappingURL=locations.service.js.map
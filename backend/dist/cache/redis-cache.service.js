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
var RedisCacheService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.RedisCacheService = void 0;
const crypto_1 = require("crypto");
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const ioredis_1 = require("ioredis");
const cache_constants_1 = require("./cache.constants");
let RedisCacheService = RedisCacheService_1 = class RedisCacheService {
    constructor(configService) {
        this.configService = configService;
        this.logger = new common_1.Logger(RedisCacheService_1.name);
        this.redis = new ioredis_1.default({
            host: this.configService.get('REDIS_HOST', 'redis'),
            port: parseInt(this.configService.get('REDIS_PORT', '6379'), 10),
            password: this.configService.get('REDIS_PASSWORD') || undefined,
            lazyConnect: true,
            maxRetriesPerRequest: 1,
            enableReadyCheck: false,
        });
        this.redis.on('error', (error) => {
            this.logger.warn(`Redis unavailable: ${error.message}`);
        });
    }
    async onModuleDestroy() {
        await this.redis.quit().catch(() => undefined);
    }
    buildHash(payload) {
        return (0, crypto_1.createHash)('md5').update(JSON.stringify(payload)).digest('hex');
    }
    async getJson(key) {
        try {
            const value = await this.redis.get(key);
            return value ? JSON.parse(value) : null;
        }
        catch {
            return null;
        }
    }
    async setJson(key, value, ttlSeconds) {
        try {
            const payload = JSON.stringify(value);
            if (ttlSeconds) {
                await this.redis.set(key, payload, 'EX', ttlSeconds);
                return;
            }
            await this.redis.set(key, payload);
        }
        catch {
            return;
        }
    }
    async set(key, value, ttlSeconds) {
        try {
            if (ttlSeconds) {
                await this.redis.set(key, value, 'EX', ttlSeconds);
                return;
            }
            await this.redis.set(key, value);
        }
        catch {
            return;
        }
    }
    async get(key) {
        try {
            return await this.redis.get(key);
        }
        catch {
            return null;
        }
    }
    async incr(key) {
        try {
            const value = await this.redis.incr(key);
            await this.redis.expire(key, cache_constants_1.CacheTtlSeconds.sharedMapViewCounter);
            return value;
        }
        catch {
            return 0;
        }
    }
    async del(...keys) {
        if (!keys.length)
            return;
        try {
            await this.redis.del(...keys);
        }
        catch {
            return;
        }
    }
    async deleteByPattern(pattern) {
        try {
            let cursor = '0';
            do {
                const [nextCursor, keys] = await this.redis.scan(cursor, 'MATCH', pattern, 'COUNT', 100);
                cursor = nextCursor;
                if (keys.length) {
                    await this.redis.del(...keys);
                }
            } while (cursor !== '0');
        }
        catch {
            return;
        }
    }
    async scanKeys(pattern) {
        const result = [];
        try {
            let cursor = '0';
            do {
                const [nextCursor, keys] = await this.redis.scan(cursor, 'MATCH', pattern, 'COUNT', 100);
                cursor = nextCursor;
                result.push(...keys);
            } while (cursor !== '0');
        }
        catch {
            return [];
        }
        return result;
    }
    async registerSharedMapSlug(userId, slug) {
        await this.set(cache_constants_1.CacheKeys.sharedPublicMapIndex(userId, slug), slug, 7 * 24 * 60 * 60);
    }
    async invalidateUserAnalytics(userId) {
        await this.del(cache_constants_1.CacheKeys.locationsCountries(userId), cache_constants_1.CacheKeys.statisticsOverview(userId), cache_constants_1.CacheKeys.statisticsCountries(userId), cache_constants_1.CacheKeys.statisticsCategories(userId), cache_constants_1.CacheKeys.statisticsMonthly(userId), cache_constants_1.CacheKeys.statisticsHeatmap(userId), cache_constants_1.CacheKeys.timelineAll(userId));
        await this.deleteByPattern(cache_constants_1.CacheKeys.locationsListPattern(userId));
        await this.deleteByPattern(cache_constants_1.CacheKeys.timelineYear(userId, 0).replace(/:0$/, ':*'));
    }
    async invalidateUserSharedPublicMaps(userId) {
        try {
            let cursor = '0';
            do {
                const [nextCursor, keys] = await this.redis.scan(cursor, 'MATCH', cache_constants_1.CacheKeys.sharedPublicMapPatternByUser(userId), 'COUNT', 100);
                cursor = nextCursor;
                if (!keys.length)
                    continue;
                const slugs = await this.redis.mget(keys);
                const publicKeys = slugs.filter((value) => Boolean(value)).flatMap((slug) => [
                    cache_constants_1.CacheKeys.sharedPublicMap(slug),
                    cache_constants_1.CacheKeys.sharedMapViewCounter(slug),
                ]);
                await this.redis.del(...keys, ...publicKeys);
            } while (cursor !== '0');
        }
        catch {
            return;
        }
    }
    async invalidateUserTravelData(userId) {
        await this.invalidateUserAnalytics(userId);
        await this.invalidateUserSharedPublicMaps(userId);
    }
};
exports.RedisCacheService = RedisCacheService;
exports.RedisCacheService = RedisCacheService = RedisCacheService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], RedisCacheService);
//# sourceMappingURL=redis-cache.service.js.map
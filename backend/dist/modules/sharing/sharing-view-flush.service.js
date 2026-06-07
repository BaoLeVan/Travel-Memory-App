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
exports.SharingViewFlushService = void 0;
const common_1 = require("@nestjs/common");
const cache_constants_1 = require("../../cache/cache.constants");
const redis_cache_service_1 = require("../../cache/redis-cache.service");
const prisma_service_1 = require("../../prisma/prisma.service");
let SharingViewFlushService = class SharingViewFlushService {
    constructor(cache, prisma) {
        this.cache = cache;
        this.prisma = prisma;
        this.flushing = false;
    }
    onModuleInit() {
        this.timer = setInterval(() => {
            void this.flushCounters();
        }, cache_constants_1.CacheIntervalsMs.sharedMapViewFlush);
    }
    onModuleDestroy() {
        if (this.timer) {
            clearInterval(this.timer);
        }
    }
    async flushCounters() {
        if (this.flushing)
            return;
        this.flushing = true;
        try {
            const keys = await this.cache.scanKeys(cache_constants_1.CacheKeys.sharedMapViewCounterPattern());
            for (const key of keys) {
                const slug = key.replace('sharing:view:', '');
                const rawValue = await this.cache.get(key);
                const increment = Number(rawValue || '0');
                if (!slug || increment <= 0)
                    continue;
                await this.prisma.sharedMap.updateMany({
                    where: { slug },
                    data: { viewCount: { increment } },
                });
                await this.cache.del(key);
            }
        }
        finally {
            this.flushing = false;
        }
    }
};
exports.SharingViewFlushService = SharingViewFlushService;
exports.SharingViewFlushService = SharingViewFlushService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [redis_cache_service_1.RedisCacheService,
        prisma_service_1.PrismaService])
], SharingViewFlushService);
//# sourceMappingURL=sharing-view-flush.service.js.map
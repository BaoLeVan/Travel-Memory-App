import { OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
export declare class RedisCacheService implements OnModuleDestroy {
    private readonly configService;
    private readonly logger;
    private readonly redis;
    constructor(configService: ConfigService);
    onModuleDestroy(): Promise<void>;
    buildHash(payload: unknown): string;
    getJson<T>(key: string): Promise<T | null>;
    setJson(key: string, value: unknown, ttlSeconds?: number): Promise<void>;
    set(key: string, value: string, ttlSeconds?: number): Promise<void>;
    get(key: string): Promise<string | null>;
    incr(key: string): Promise<number>;
    del(...keys: string[]): Promise<void>;
    deleteByPattern(pattern: string): Promise<void>;
    scanKeys(pattern: string): Promise<string[]>;
    registerSharedMapSlug(userId: string, slug: string): Promise<void>;
    invalidateUserAnalytics(userId: string): Promise<void>;
    invalidateUserSharedPublicMaps(userId: string): Promise<void>;
    invalidateUserTravelData(userId: string): Promise<void>;
}

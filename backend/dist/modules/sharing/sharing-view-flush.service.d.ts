import { OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { RedisCacheService } from '../../cache/redis-cache.service';
import { PrismaService } from '../../prisma/prisma.service';
export declare class SharingViewFlushService implements OnModuleInit, OnModuleDestroy {
    private readonly cache;
    private readonly prisma;
    private timer?;
    private flushing;
    constructor(cache: RedisCacheService, prisma: PrismaService);
    onModuleInit(): void;
    onModuleDestroy(): void;
    flushCounters(): Promise<void>;
}

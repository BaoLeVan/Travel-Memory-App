import { PrismaService } from '../../prisma/prisma.service';
import { RedisCacheService } from '../../cache/redis-cache.service';
export declare class StatisticsService {
    private readonly prisma;
    private readonly cache;
    constructor(prisma: PrismaService, cache: RedisCacheService);
    overview(userId: string): Promise<{}>;
    countries(userId: string): Promise<{}>;
    categories(userId: string): Promise<{}>;
    monthly(userId: string): Promise<unknown>;
    heatmap(userId: string): Promise<{}>;
}

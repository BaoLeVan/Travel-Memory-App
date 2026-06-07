import { PrismaService } from '../../prisma/prisma.service';
import { RedisCacheService } from '../../cache/redis-cache.service';
type TimelineLocation = {
    visitDate: Date;
} & Record<string, unknown>;
type TimelineBucket = {
    year: number;
    locations: TimelineLocation[];
};
export declare class TimelineService {
    private readonly prisma;
    private readonly cache;
    constructor(prisma: PrismaService, cache: RedisCacheService);
    findAll(userId: string): Promise<TimelineBucket[]>;
    findByYear(userId: string, year: number): Promise<{}>;
    private groupByYear;
}
export {};

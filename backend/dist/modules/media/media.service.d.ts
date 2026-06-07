import { ConfigService } from '@nestjs/config';
import { Queue } from 'bull';
import { PrismaService } from '../../prisma/prisma.service';
import { RedisCacheService } from '../../cache/redis-cache.service';
export declare class MediaService {
    private readonly prisma;
    private readonly configService;
    private readonly cache;
    private readonly mediaQueue;
    constructor(prisma: PrismaService, configService: ConfigService, cache: RedisCacheService, mediaQueue: Queue);
    upload(userId: string, locationId: string, file: Express.Multer.File): Promise<{
        id: string;
        type: import(".prisma/client").$Enums.MediaType;
        url: string;
        thumbnailUrl: string | null;
        originalName: string;
        mimeType: string;
        size: number;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
        createdAt: Date;
        userId: string;
        locationId: string;
    }>;
    findById(id: string): Promise<{
        id: string;
        type: import(".prisma/client").$Enums.MediaType;
        url: string;
        thumbnailUrl: string | null;
        originalName: string;
        mimeType: string;
        size: number;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
        createdAt: Date;
        userId: string;
        locationId: string;
    }>;
    findByLocation(locationId: string): Promise<{
        id: string;
        type: import(".prisma/client").$Enums.MediaType;
        url: string;
        thumbnailUrl: string | null;
        originalName: string;
        mimeType: string;
        size: number;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
        createdAt: Date;
        userId: string;
        locationId: string;
    }[]>;
    delete(id: string, userId: string): Promise<{
        message: string;
    }>;
}

import { Prisma } from '@prisma/client';
import { RedisCacheService } from '../../cache/redis-cache.service';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateSharedMapDto } from './dto/create-shared-map.dto';
import { UpdateSharedMapDto } from './dto/update-shared-map.dto';
export declare class SharingService {
    private readonly prisma;
    private readonly cache;
    constructor(prisma: PrismaService, cache: RedisCacheService);
    findMine(userId: string): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        description: string | null;
        title: string;
        updatedAt: Date;
        slug: string;
        isPublic: boolean;
        expiresAt: Date | null;
        filters: Prisma.JsonValue | null;
        viewCount: number;
    }[]>;
    create(userId: string, dto: CreateSharedMapDto): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        description: string | null;
        title: string;
        updatedAt: Date;
        slug: string;
        isPublic: boolean;
        expiresAt: Date | null;
        filters: Prisma.JsonValue | null;
        viewCount: number;
    }>;
    findPublicBySlug(slug: string): Promise<any>;
    update(id: string, userId: string, dto: UpdateSharedMapDto): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        description: string | null;
        title: string;
        updatedAt: Date;
        slug: string;
        isPublic: boolean;
        expiresAt: Date | null;
        filters: Prisma.JsonValue | null;
        viewCount: number;
    }>;
    delete(id: string, userId: string): Promise<{
        message: string;
    }>;
    private assertOwner;
    private findSharedLocations;
}

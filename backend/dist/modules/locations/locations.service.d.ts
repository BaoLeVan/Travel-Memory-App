import { RedisCacheService } from '../../cache/redis-cache.service';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateLocationDto } from './dto/create-location.dto';
import { UpdateLocationDto } from './dto/update-location.dto';
import { QueryLocationDto } from './dto/query-location.dto';
export declare class LocationsService {
    private readonly prisma;
    private readonly cache;
    constructor(prisma: PrismaService, cache: RedisCacheService);
    create(userId: string, dto: CreateLocationDto): Promise<{
        media: {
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
        }[];
        tags: ({
            tag: {
                id: string;
                name: string;
            };
        } & {
            locationId: string;
            tagId: string;
        })[];
    } & {
        id: string;
        createdAt: Date;
        userId: string;
        description: string | null;
        title: string;
        notes: string | null;
        latitude: number;
        longitude: number;
        country: string | null;
        city: string | null;
        address: string | null;
        visitDate: Date;
        rating: number | null;
        category: import(".prisma/client").$Enums.LocationCategory;
        updatedAt: Date;
    }>;
    findAll(userId: string, query: QueryLocationDto): Promise<{}>;
    findById(id: string, userId: string): Promise<{
        media: {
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
        }[];
        tags: ({
            tag: {
                id: string;
                name: string;
            };
        } & {
            locationId: string;
            tagId: string;
        })[];
    } & {
        id: string;
        createdAt: Date;
        userId: string;
        description: string | null;
        title: string;
        notes: string | null;
        latitude: number;
        longitude: number;
        country: string | null;
        city: string | null;
        address: string | null;
        visitDate: Date;
        rating: number | null;
        category: import(".prisma/client").$Enums.LocationCategory;
        updatedAt: Date;
    }>;
    update(id: string, userId: string, dto: UpdateLocationDto): Promise<{
        media: {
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
        }[];
        tags: ({
            tag: {
                id: string;
                name: string;
            };
        } & {
            locationId: string;
            tagId: string;
        })[];
    } & {
        id: string;
        createdAt: Date;
        userId: string;
        description: string | null;
        title: string;
        notes: string | null;
        latitude: number;
        longitude: number;
        country: string | null;
        city: string | null;
        address: string | null;
        visitDate: Date;
        rating: number | null;
        category: import(".prisma/client").$Enums.LocationCategory;
        updatedAt: Date;
    }>;
    delete(id: string, userId: string): Promise<{
        message: string;
    }>;
    findNearby(userId: string, lat: number, lng: number, radiusKm?: number): Promise<unknown>;
    getVisitedCountries(userId: string): Promise<string[]>;
}

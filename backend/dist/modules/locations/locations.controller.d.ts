import { LocationsService } from './locations.service';
import { CreateLocationDto } from './dto/create-location.dto';
import { UpdateLocationDto } from './dto/update-location.dto';
import { QueryLocationDto } from './dto/query-location.dto';
export declare class LocationsController {
    private readonly locationsService;
    constructor(locationsService: LocationsService);
    create(req: any, dto: CreateLocationDto): Promise<{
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
    findAll(req: any, query: QueryLocationDto): Promise<{}>;
    getCountries(req: any): Promise<string[]>;
    findNearby(req: any, lat: number, lng: number, radius?: number): Promise<unknown>;
    findOne(req: any, id: string): Promise<{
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
    update(req: any, id: string, dto: UpdateLocationDto): Promise<{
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
    delete(req: any, id: string): Promise<{
        message: string;
    }>;
}

import { MediaService } from './media.service';
export declare class MediaController {
    private readonly mediaService;
    constructor(mediaService: MediaService);
    upload(req: any, file: Express.Multer.File, locationId: string): Promise<{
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
    findOne(id: string): Promise<{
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
    delete(req: any, id: string): Promise<{
        message: string;
    }>;
}

import { CreateSharedMapDto } from './dto/create-shared-map.dto';
import { UpdateSharedMapDto } from './dto/update-shared-map.dto';
import { SharingService } from './sharing.service';
export declare class SharingController {
    private readonly sharingService;
    constructor(sharingService: SharingService);
    findMine(req: any): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        description: string | null;
        title: string;
        updatedAt: Date;
        slug: string;
        isPublic: boolean;
        expiresAt: Date | null;
        filters: import("@prisma/client/runtime/library").JsonValue | null;
        viewCount: number;
    }[]>;
    create(req: any, dto: CreateSharedMapDto): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        description: string | null;
        title: string;
        updatedAt: Date;
        slug: string;
        isPublic: boolean;
        expiresAt: Date | null;
        filters: import("@prisma/client/runtime/library").JsonValue | null;
        viewCount: number;
    }>;
    findPublicBySlug(slug: string): Promise<any>;
    update(req: any, id: string, dto: UpdateSharedMapDto): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        description: string | null;
        title: string;
        updatedAt: Date;
        slug: string;
        isPublic: boolean;
        expiresAt: Date | null;
        filters: import("@prisma/client/runtime/library").JsonValue | null;
        viewCount: number;
    }>;
    delete(req: any, id: string): Promise<{
        message: string;
    }>;
}

import { PrismaService } from '../../prisma/prisma.service';
export declare class UsersService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(data: {
        email: string;
        passwordHash?: string;
        displayName: string;
        googleId?: string;
        avatarUrl?: string;
    }): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        email: string;
        passwordHash: string | null;
        displayName: string;
        avatarUrl: string | null;
        googleId: string | null;
    }>;
    findById(id: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        email: string;
        passwordHash: string | null;
        displayName: string;
        avatarUrl: string | null;
        googleId: string | null;
    }>;
    findByEmail(email: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        email: string;
        passwordHash: string | null;
        displayName: string;
        avatarUrl: string | null;
        googleId: string | null;
    } | null>;
    findByGoogleId(googleId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        email: string;
        passwordHash: string | null;
        displayName: string;
        avatarUrl: string | null;
        googleId: string | null;
    } | null>;
    update(id: string, data: {
        displayName?: string;
        avatarUrl?: string;
    }): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        email: string;
        passwordHash: string | null;
        displayName: string;
        avatarUrl: string | null;
        googleId: string | null;
    }>;
    delete(id: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        email: string;
        passwordHash: string | null;
        displayName: string;
        avatarUrl: string | null;
        googleId: string | null;
    }>;
}

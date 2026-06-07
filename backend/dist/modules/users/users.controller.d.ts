import { UsersService } from './users.service';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    getProfile(req: any): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        email: string;
        displayName: string;
        avatarUrl: string | null;
        googleId: string | null;
    }>;
    updateProfile(req: any, data: {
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
    deleteAccount(req: any): Promise<{
        message: string;
    }>;
}

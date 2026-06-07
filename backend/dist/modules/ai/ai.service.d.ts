import { PrismaService } from '../../prisma/prisma.service';
import { AiProvider } from './providers/ai-provider.interface';
export declare class AiService {
    private readonly prisma;
    private readonly aiProvider;
    constructor(prisma: PrismaService, aiProvider: AiProvider);
    generateStory(userId: string, locationIds: string[], userPrompt?: string): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        title: string;
        content: string;
        prompt: string;
        locationIds: string[];
    }>;
    suggestCaption(userId: string, locationId: string, imageDescription: string): Promise<string>;
    getStories(userId: string): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        title: string;
        content: string;
        prompt: string;
        locationIds: string[];
    }[]>;
    getStory(id: string, userId: string): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        title: string;
        content: string;
        prompt: string;
        locationIds: string[];
    } | null>;
    deleteStory(id: string, userId: string): Promise<{
        message: string;
    }>;
}

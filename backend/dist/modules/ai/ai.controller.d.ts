import { AiService } from './ai.service';
import { GenerateStoryDto } from './dto/generate-story.dto';
import { SuggestCaptionDto } from './dto/suggest-caption.dto';
export declare class AiController {
    private readonly aiService;
    constructor(aiService: AiService);
    generateStory(req: any, dto: GenerateStoryDto): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        title: string;
        content: string;
        prompt: string;
        locationIds: string[];
    }>;
    suggestCaption(req: any, dto: SuggestCaptionDto): Promise<{
        caption: string;
    }>;
    getStories(req: any): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        title: string;
        content: string;
        prompt: string;
        locationIds: string[];
    }[]>;
    getStory(req: any, id: string): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        title: string;
        content: string;
        prompt: string;
        locationIds: string[];
    } | null>;
    deleteStory(req: any, id: string): Promise<{
        message: string;
    }>;
}

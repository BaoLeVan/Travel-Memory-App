import { ConfigService } from '@nestjs/config';
import { AiProvider, TravelContext, LocationInfo } from './ai-provider.interface';
export declare class ClaudeProvider implements AiProvider {
    private readonly configService;
    private client;
    private model;
    constructor(configService: ConfigService);
    generateStory(context: TravelContext): Promise<string>;
    suggestCaption(imageDescription: string, location: LocationInfo): Promise<string>;
}

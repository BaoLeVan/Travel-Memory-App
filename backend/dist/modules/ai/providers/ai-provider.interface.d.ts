export interface TravelContext {
    locations: {
        title: string;
        country?: string;
        city?: string;
        visitDate: string;
        description?: string;
        notes?: string;
        category?: string;
        rating?: number;
    }[];
    userPrompt?: string;
}
export interface LocationInfo {
    title: string;
    country?: string;
    city?: string;
    category?: string;
}
export interface AiProvider {
    generateStory(context: TravelContext): Promise<string>;
    suggestCaption(imageDescription: string, location: LocationInfo): Promise<string>;
}

import { LocationCategory } from '@prisma/client';
export declare class CreateLocationDto {
    title: string;
    description?: string;
    notes?: string;
    latitude: number;
    longitude: number;
    country?: string;
    city?: string;
    address?: string;
    visitDate: string;
    rating?: number;
    category?: LocationCategory;
}

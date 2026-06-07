import { LocationCategory } from '@prisma/client';
export declare class QueryLocationDto {
    page?: number;
    limit?: number;
    country?: string;
    category?: LocationCategory;
    search?: string;
    sortBy?: string;
    order?: 'asc' | 'desc';
}

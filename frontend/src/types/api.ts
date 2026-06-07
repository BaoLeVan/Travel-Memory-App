export type LocationCategory =
  | 'RESTAURANT'
  | 'HOTEL'
  | 'ATTRACTION'
  | 'NATURE'
  | 'SHOPPING'
  | 'ENTERTAINMENT'
  | 'TRANSPORT'
  | 'OTHER';

export type MediaType = 'IMAGE' | 'VIDEO';

export interface User {
  id: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
}

export interface Media {
  id: string;
  type: MediaType;
  url: string;
  thumbnailUrl?: string;
  originalName: string;
  mimeType: string;
  size: number;
  createdAt: string;
}

export interface Location {
  id: string;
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
  category: LocationCategory;
  media?: Media[];
  createdAt: string;
  updatedAt: string;
}

export interface Paginated<T> {
  data: T[];
  meta: { total: number; page: number; limit: number; totalPages: number };
}

export interface AiStory {
  id: string;
  title: string;
  content: string;
  prompt: string;
  locationIds: string[];
  createdAt: string;
}

export interface SharedMapFilters {
  countries?: string[];
  categories?: LocationCategory[];
}

export interface SharedMapInput {
  title: string;
  description?: string;
  isPublic?: boolean;
  expiresAt?: string;
  filters?: SharedMapFilters;
}

export interface SharedMap {
  id: string;
  slug: string;
  title: string;
  description?: string;
  isPublic: boolean;
  expiresAt?: string;
  filters?: SharedMapFilters;
  viewCount: number;
  locations?: Location[];
  createdAt?: string;
  updatedAt?: string;
}

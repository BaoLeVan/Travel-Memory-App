import { apiFetch } from './api';
import type { Location, LocationCategory, Paginated } from '../types/api';

export interface LocationInput {
  title: string;
  latitude: number;
  longitude: number;
  visitDate: string;
  description?: string;
  notes?: string;
  country?: string;
  city?: string;
  address?: string;
  rating?: number;
  category?: LocationCategory;
}

export const locationsService = {
  list: (query = '') => apiFetch<Paginated<Location>>(`/locations${query}`),
  detail: (id: string) => apiFetch<Location>(`/locations/${id}`),
  create: (payload: LocationInput) => apiFetch<Location>('/locations', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id: string, payload: Partial<LocationInput>) =>
    apiFetch<Location>(`/locations/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  remove: (id: string) => apiFetch<{ message: string }>(`/locations/${id}`, { method: 'DELETE' }),
  countries: () => apiFetch<string[]>('/locations/countries'),
  nearby: (lat: number, lng: number, radius = 50) =>
    apiFetch<Location[]>(`/locations/nearby?lat=${lat}&lng=${lng}&radius=${radius}`),
};


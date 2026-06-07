import { apiFetch } from './api';
import type { AiStory, Location, SharedMap, SharedMapInput } from '../types/api';

export const timelineService = {
  all: () => apiFetch<Array<{ year: number; locations: Location[] }>>('/timeline'),
  year: (year: number) => apiFetch<Location[]>(`/timeline/year/${year}`),
};

export const statisticsService = {
  overview: () => apiFetch<Record<string, unknown>>('/statistics/overview'),
  countries: () => apiFetch<Array<Record<string, unknown>>>('/statistics/countries'),
  categories: () => apiFetch<Array<Record<string, unknown>>>('/statistics/categories'),
  monthly: () => apiFetch<Array<Record<string, unknown>>>('/statistics/monthly'),
  heatmap: () => apiFetch<Location[]>('/statistics/heatmap'),
};

export const aiService = {
  stories: () => apiFetch<AiStory[]>('/ai/stories'),
  story: (id: string) => apiFetch<AiStory>(`/ai/stories/${id}`),
  generateStory: (locationIds: string[], prompt?: string) =>
    apiFetch<AiStory>('/ai/generate-story', { method: 'POST', body: JSON.stringify({ locationIds, prompt }) }),
  suggestCaption: (locationId: string, imageDescription: string) =>
    apiFetch<{ caption: string }>('/ai/suggest-caption', { method: 'POST', body: JSON.stringify({ locationId, imageDescription }) }),
  removeStory: (id: string) => apiFetch<{ message: string }>(`/ai/stories/${id}`, { method: 'DELETE' }),
};

export const sharingService = {
  mine: () => apiFetch<SharedMap[]>('/sharing'),
  create: (payload: SharedMapInput) => apiFetch<SharedMap>('/sharing', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id: string, payload: Partial<SharedMapInput>) =>
    apiFetch<SharedMap>(`/sharing/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  remove: (id: string) => apiFetch<{ message: string }>(`/sharing/${id}`, { method: 'DELETE' }),
  publicMap: (slug: string) => apiFetch<SharedMap>(`/sharing/${slug}`),
};

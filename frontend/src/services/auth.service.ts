import { apiFetch } from './api';
import type { User } from '../types/api';

interface AuthResponse {
  accessToken: string;
  refreshToken: string;
}

export const authService = {
  login: (email: string, password: string) =>
    apiFetch<AuthResponse>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  register: (email: string, password: string, displayName: string) =>
    apiFetch<AuthResponse>('/auth/register', { method: 'POST', body: JSON.stringify({ email, password, displayName }) }),
  me: () => apiFetch<User>('/users/me'),
  refresh: (refreshToken: string) =>
    apiFetch<AuthResponse>('/auth/refresh', { method: 'POST', body: JSON.stringify({ refreshToken }) }),
};

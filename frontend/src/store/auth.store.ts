import { create } from 'zustand';
import { authService } from '../services/auth.service';
import type { User } from '../types/api';

interface AuthState {
  user?: User;
  loading: boolean;
  isAuthenticated: boolean;
  hydrate: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, displayName: string) => Promise<void>;
  logout: () => void;
}

function saveTokens(accessToken: string, refreshToken: string) {
  localStorage.setItem('accessToken', accessToken);
  localStorage.setItem('refreshToken', refreshToken);
}

export const useAuthStore = create<AuthState>((set) => ({
  loading: false,
  isAuthenticated: Boolean(localStorage.getItem('accessToken')),
  hydrate: async () => {
    if (!localStorage.getItem('accessToken')) return;
    set({ loading: true });
    try {
      const user = await authService.me();
      set({ user, isAuthenticated: true });
    } catch {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      set({ user: undefined, isAuthenticated: false });
    } finally {
      set({ loading: false });
    }
  },
  login: async (email, password) => {
    const tokens = await authService.login(email, password);
    saveTokens(tokens.accessToken, tokens.refreshToken);
    const user = await authService.me();
    set({ user, isAuthenticated: true });
  },
  register: async (email, password, displayName) => {
    const tokens = await authService.register(email, password, displayName);
    saveTokens(tokens.accessToken, tokens.refreshToken);
    const user = await authService.me();
    set({ user, isAuthenticated: true });
  },
  logout: () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    set({ user: undefined, isAuthenticated: false });
  },
}));

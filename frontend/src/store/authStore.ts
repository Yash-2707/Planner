import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import client from '@/api/client';
import { User } from '@/types';

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: User | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  refresh: () => Promise<boolean>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      accessToken: null,
      refreshToken: null,
      user: null,
      login: async (username, password) => {
        const { data } = await client.post('/auth/login/', { username, password });
        set({ accessToken: data.access, refreshToken: data.refresh });
        const profile = await client.get('/auth/me/');
        set({ user: profile.data });
      },
      logout: () => set({ accessToken: null, refreshToken: null, user: null }),
      refresh: async () => {
        try {
          const { data } = await client.post('/auth/token/refresh/', {
            refresh: get().refreshToken,
          });
          set({ accessToken: data.access });
          return true;
        } catch {
          return false;
        }
      },
    }),
    { 
      name: 'proplanner-auth', 
      partialize: (s) => ({ accessToken: s.accessToken, refreshToken: s.refreshToken, user: s.user }) 
    }
  )
);

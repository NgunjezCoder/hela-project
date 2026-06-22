import { create } from 'zustand';
import { MMKV } from 'react-native-mmkv';
import { authApi, setAuthToken, clearAuthToken } from '../services/api';
import { registerForPushNotifications } from '../services/notificationService';
import type { User } from '../types';

const storage = new MMKV();

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;

  login: (firebaseToken: string) => Promise<void>;
  logout: () => void;
  loadFromStorage: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: false,
  isAuthenticated: false,

  login: async (firebaseToken: string) => {
    set({ isLoading: true });
    try {
      setAuthToken(firebaseToken);
      const { data: user } = await authApi.login(firebaseToken);
      storage.set('user', JSON.stringify(user));
      set({ user, isAuthenticated: true, isLoading: false });

      // Register for push notifications — fire and forget
      registerForPushNotifications().then(token => {
        if (token) authApi.registerPushToken(token).catch(() => {});
      });
    } catch (error) {
      clearAuthToken();
      set({ isLoading: false });
      throw error;
    }
  },

  logout: () => {
    clearAuthToken();
    storage.delete('user');
    set({ user: null, isAuthenticated: false });
  },

  loadFromStorage: () => {
    const raw = storage.getString('user');
    const token = storage.getString('firebase_token');
    if (raw && token) {
      try {
        const user = JSON.parse(raw) as User;
        set({ user, isAuthenticated: true });
      } catch {
        storage.delete('user');
      }
    }
  },
}));

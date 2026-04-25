import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '../api/axios';
import { toast } from 'react-hot-toast';

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,

      // Login
      login: async (email, password) => {
        set({ isLoading: true });
        try {
          const { data } = await api.post('/api/auth/login', { email, password });
          set({
            user: data.user,
            accessToken: data.accessToken,
            refreshToken: data.refreshToken,
            isAuthenticated: true,
            isLoading: false
          });
          toast.success('Logged in successfully');
          return data;
        } catch (err) {
          set({ isLoading: false });
          const message = err.response?.data?.error || 'Login failed';
          toast.error(message);
          throw err;
        }
      },

      // Register
      register: async (formData) => {
        set({ isLoading: true });
        try {
          const { data } = await api.post('/api/auth/register', formData);
          set({ isLoading: false });
          toast.success('Registered successfully! Please login.');
          return data;
        } catch (err) {
          set({ isLoading: false });
          const message = err.response?.data?.error || 'Registration failed';
          toast.error(message);
          throw err;
        }
      },

      // Logout
      logout: async () => {
        try {
          const refreshToken = get().refreshToken;
          if (refreshToken) {
            await api.post('/api/auth/logout', { refreshToken });
          }
        } catch (err) {
          console.error('Logout error:', err);
        } finally {
          set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false });
          toast.success('Logged out');
        }
      },

      // Refresh token
      refreshToken: async () => {
        try {
          const refreshToken = get().refreshToken;
          if (!refreshToken) throw new Error('No refresh token');

          const { data } = await api.post('/api/auth/refresh', { refreshToken });
          set({ accessToken: data.accessToken, refreshToken: data.refreshToken || refreshToken, user: data.user });
          return data;
        } catch (err) {
          get().logout();
          throw err;
        }
      },

      // Set tokens (after login/refresh)
      setTokens: (accessToken, refreshToken) => {
        set({ accessToken, refreshToken });
      },

      // Load user profile (on app init)
      loadUser: async () => {
        const token = get().accessToken;
        if (!token) return;

        set({ isLoading: true });
        try {
          const { data } = await api.get('/api/auth/me');
          set({ user: data, isAuthenticated: true, isLoading: false });
        } catch (err) {
          set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false, isLoading: false });
        }
      }
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ accessToken: state.accessToken, refreshToken: state.refreshToken }),
    }
  )
);

export default useAuthStore;

import { create } from 'zustand';
import { api } from '../services/api';
import { disconnectAdminSocket } from '../services/socket';
import { useRealtimeStore } from './realtimeStore';

const USER_KEY = 'gts_admin_user';
const TOKEN_KEY = 'gts_admin_token';

const loadSession = () => {
  try {
    const user = JSON.parse(localStorage.getItem(USER_KEY));
    const token = localStorage.getItem(TOKEN_KEY);
    if (!user || !token) return { user: null, token: null };
    return { user, token };
  } catch {
    return { user: null, token: null };
  }
};

const initial = loadSession();

export const useAuthStore = create((set) => ({
  user: initial.user,
  token: initial.token,
  async login(email, password) {
    const { user, accessToken } = await api.login(email, password);
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
      localStorage.setItem(TOKEN_KEY, accessToken);
    } catch { /* ignore */ }
    set({ user, token: accessToken });
  },
  logout() {
    disconnectAdminSocket();
    useRealtimeStore.getState().reset();
    try {
      localStorage.removeItem(USER_KEY);
      localStorage.removeItem(TOKEN_KEY);
    } catch { /* ignore */ }
    set({ user: null, token: null });
  },
}));

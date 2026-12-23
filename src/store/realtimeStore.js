import { create } from 'zustand';

const MAX_NOTIFICATIONS = 30;
const MAX_TOASTS = 4;

const makeId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export const useRealtimeStore = create((set) => ({
  connected: false,
  unreadCount: 0,
  notifications: [],
  toasts: [],
  bookingsVersion: 0,
  dashboardVersion: 0,
  supportVersion: 0,

  setConnected: (connected) => set({ connected }),

  bumpBookings: () => set((s) => ({ bookingsVersion: s.bookingsVersion + 1 })),
  bumpDashboard: () => set((s) => ({ dashboardVersion: s.dashboardVersion + 1 })),
  bumpSupport: () => set((s) => ({ supportVersion: s.supportVersion + 1 })),

  pushToast: (toast) => {
    const id = toast.id || makeId();
    const item = {
      id,
      tone: toast.tone || 'info', // 'info' | 'urgent' | 'success' | 'warning'
      title: toast.title || 'Live Update',
      message: toast.message || '',
      bookingId: toast.bookingId || '',
      bookingKind: toast.bookingKind || '',
      createdAt: new Date().toISOString(),
    };
    set((s) => ({
      toasts: [item, ...s.toasts].slice(0, MAX_TOASTS),
    }));
    return id;
  },

  dismissToast: (id) =>
    set((s) => ({
      toasts: s.toasts.filter((t) => t.id !== id),
    })),

  addNotification: (notif, { incrementUnread = true } = {}) => {
    const item = {
      id: notif.id || notif._id || makeId(),
      title: notif.title || 'Notification',
      message: notif.message || notif.body || '',
      tone: notif.tone || 'info',
      bookingId: notif.bookingId || '',
      bookingKind: notif.bookingKind || '',
      read: false,
      createdAt: notif.createdAt || new Date().toISOString(),
    };
    set((s) => ({
      unreadCount: incrementUnread ? s.unreadCount + 1 : s.unreadCount,
      notifications: [item, ...s.notifications].slice(0, MAX_NOTIFICATIONS),
    }));
  },

  markAllRead: () =>
    set((s) => ({
      unreadCount: 0,
      notifications: s.notifications.map((n) => ({ ...n, read: true })),
    })),

  clearNotifications: () => set({ unreadCount: 0, notifications: [] }),

  reset: () =>
    set({
      connected: false,
      unreadCount: 0,
      notifications: [],
      toasts: [],
      bookingsVersion: 0,
      dashboardVersion: 0,
      supportVersion: 0,
    }),
}));

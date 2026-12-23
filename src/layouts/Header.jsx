import { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, Search, Bell, CheckCheck, Zap, CalendarDays } from 'lucide-react';
import { SIDEBAR_MENU } from '../constants/sidebarMenu';
import { useAuthStore } from '../store/authStore';
import { useRealtimeStore } from '../store/realtimeStore';
import { formatDate } from '../utils/formatDate';

export default function Header({ onMenu }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);

  const connected = useRealtimeStore((s) => s.connected);
  const unreadCount = useRealtimeStore((s) => s.unreadCount);
  const notifications = useRealtimeStore((s) => s.notifications);
  const markAllRead = useRealtimeStore((s) => s.markAllRead);

  const [notifOpen, setNotifOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const title = (
    SIDEBAR_MENU.find((m) => m.to === pathname) ||
    SIDEBAR_MENU.find((m) => m.to !== '/' && pathname.startsWith(m.to + '/')) ||
    SIDEBAR_MENU[0]
  ).label;

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 py-2.5 lg:px-5 backdrop-blur-md">
      <div className="flex items-center gap-3">
        <button
          className="rounded-lg p-1 text-slate-600 hover:bg-slate-100 lg:hidden"
          onClick={onMenu}
          aria-label="Menu"
        >
          <Menu size={22} />
        </button>
        <h2 className="text-lg font-extrabold text-slate-900 tracking-tight">{title}</h2>
        <span
          title={connected ? 'Live updates connected' : 'Live updates disconnected'}
          className={`hidden sm:inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
            connected
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-slate-100 text-slate-500 border border-slate-200'
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              connected ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
            }`}
          />
          {connected ? 'Live' : 'Offline'}
        </span>
      </div>

      <div className="flex items-center gap-4">
        {/* Search bar pill */}
        <div className="relative hidden w-64 md:block lg:w-72">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            className="w-full rounded-full border border-slate-200 bg-slate-50/50 py-2 pl-9 pr-4 text-[13px] font-medium text-slate-700 outline-none transition focus:border-brand-300 focus:bg-white focus:ring-2 focus:ring-brand-100"
            placeholder="Search bookings, users, providers..."
          />
        </div>

        {/* Notifications */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            className="relative rounded-full p-2 text-slate-600 hover:bg-brand-50 hover:text-[#9c0409] transition"
            aria-label="Notifications"
            title="Notifications"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-grad px-1 text-[10px] font-bold text-white ring-2 ring-white">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl z-50">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <span className="text-xs font-extrabold text-slate-900">
                  Notifications {unreadCount > 0 ? `(${unreadCount})` : ''}
                </span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand hover:underline"
                  >
                    <CheckCheck size={13} /> Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                {notifications.length === 0 ? (
                  <p className="py-10 text-center text-xs text-slate-400">
                    No live notifications yet.
                  </p>
                ) : (
                  notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        markAllRead();
                        setNotifOpen(false);
                        if (n.bookingId) {
                          navigate(
                            `/bookings/${encodeURIComponent(n.bookingId)}?kind=${encodeURIComponent(
                              n.bookingKind || 'NORMAL'
                            )}`
                          );
                        }
                      }}
                      className={`flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-slate-50 ${
                        !n.read ? 'bg-brand-50/30' : ''
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                          n.tone === 'urgent'
                            ? 'bg-red-100 text-red-600'
                            : 'bg-brand-50 text-brand'
                        }`}
                      >
                        {n.tone === 'urgent' ? <Zap size={14} /> : <CalendarDays size={14} />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-slate-900 truncate">{n.title}</p>
                        <p className="mt-0.5 text-[11px] text-slate-600 line-clamp-2">{n.message}</p>
                        <p className="mt-1 text-[10px] text-slate-400">
                          {n.createdAt ? formatDate(n.createdAt, true) : ''}
                        </p>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Avatar */}
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-grad text-sm font-bold text-white shadow-xs">
          {(user?.name || 'A')[0]}
        </span>
      </div>
    </header>
  );
}

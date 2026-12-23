import { Suspense, useEffect, useState } from 'react';
import { Navigate, Outlet, useNavigate } from 'react-router-dom';
import { Bell, CalendarCheck2, X, Zap, CheckCircle2 } from 'lucide-react';
import Sidebar from './Sidebar';
import Header from './Header';
import { Loader } from '../components/common/Loader';
import { ROUTES } from '../constants/routes';
import { useAuthStore } from '../store/authStore';
import { useRealtimeStore } from '../store/realtimeStore';
import { connectAdminSocket, disconnectAdminSocket } from '../services/socket';

function extractBookingMeta(payload = {}) {
  const b = payload.booking || payload.data || payload;
  const bookingId = b.bookingId || b._id || b.id || payload.bookingId || '';
  const bookingKind = String(
    b.bookingKind || payload.bookingKind || b.kind || 'NORMAL'
  ).toUpperCase();
  const ref = b.bookingNumber || b.requestNumber || b.referenceNumber || bookingId;
  const customer = b.customerName || b.customer?.name || b.customerId?.name || '';
  const status = b.status || payload.status || '';
  return { bookingId, bookingKind, ref, customer, status };
}

export default function AdminLayout() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token);
  const [open, setOpen] = useState(false);

  const toasts = useRealtimeStore((s) => s.toasts);
  const dismissToast = useRealtimeStore((s) => s.dismissToast);

  useEffect(() => {
    if (!user || !token) {
      disconnectAdminSocket();
      return;
    }

    const socket = connectAdminSocket(token);
    if (!socket) return;

    const store = useRealtimeStore.getState();

    const showAutoToast = (toastData, duration = 6000) => {
      const id = store.pushToast(toastData);
      setTimeout(() => {
        useRealtimeStore.getState().dismissToast(id);
      }, duration);
    };

    const onConnect = () => store.setConnected(true);
    const onDisconnect = () => store.setConnected(false);

    const onBookingCreated = (payload = {}) => {
      store.bumpBookings();
      store.bumpDashboard();
      const meta = extractBookingMeta(payload);
      showAutoToast({
        tone: meta.bookingKind === 'EMERGENCY' ? 'urgent' : 'info',
        title: `New ${meta.bookingKind} Booking`,
        message: [meta.ref, meta.customer].filter(Boolean).join(' • ') || 'A customer submitted a new booking.',
        bookingId: meta.bookingId,
        bookingKind: meta.bookingKind,
      });
    };

    const onBookingUpdated = (payload = {}) => {
      store.bumpBookings();
      store.bumpDashboard();
      const meta = extractBookingMeta(payload);
      showAutoToast({
        tone: 'success',
        title: 'Booking Updated',
        message:
          [meta.ref, meta.status].filter(Boolean).join(' → ') ||
          'A booking status or assignment was updated.',
        bookingId: meta.bookingId,
        bookingKind: meta.bookingKind,
      });
    };

    const onEmergencyNew = (payload = {}) => {
      store.bumpBookings();
      store.bumpDashboard();
      const meta = extractBookingMeta(payload);
      showAutoToast(
        {
          tone: 'urgent',
          title: 'Urgent Emergency Request',
          message: [meta.ref, meta.customer].filter(Boolean).join(' • ') || 'Immediate attention required!',
          bookingId: meta.bookingId,
          bookingKind: 'EMERGENCY',
        },
        12000
      );
    };

    const onDashboardUpdated = (payload = {}) => {
      store.bumpDashboard();
      if (
        payload?.event === 'SUPPORT_TICKET_CREATED' ||
        payload?.event === 'SUPPORT_TICKET_UPDATED'
      ) {
        store.bumpSupport();
      }
    };

    const onNotificationNew = (payload = {}) => {
      if (payload?.type === 'SUPPORT_TICKET_CREATED') {
        store.bumpSupport();
      }
      const meta = extractBookingMeta(payload);
      const title = payload.title || 'New Notification';
      const message = payload.message || payload.body || meta.ref || 'You have a new admin notification.';
      store.addNotification(
        {
          id: payload._id || payload.id,
          title,
          message,
          tone: meta.bookingKind === 'EMERGENCY' ? 'urgent' : 'info',
          bookingId: meta.bookingId,
          bookingKind: meta.bookingKind,
          createdAt: payload.createdAt,
        },
        { incrementUnread: true }
      );
      showAutoToast({
        tone: meta.bookingKind === 'EMERGENCY' ? 'urgent' : 'info',
        title,
        message,
        bookingId: meta.bookingId,
        bookingKind: meta.bookingKind,
      });
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('booking:created', onBookingCreated);
    socket.on('booking:updated', onBookingUpdated);
    socket.on('emergency:new', onEmergencyNew);
    socket.on('dashboard:updated', onDashboardUpdated);
    socket.on('notification:new', onNotificationNew);

    if (socket.connected) onConnect();

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('booking:created', onBookingCreated);
      socket.off('booking:updated', onBookingUpdated);
      socket.off('emergency:new', onEmergencyNew);
      socket.off('dashboard:updated', onDashboardUpdated);
      socket.off('notification:new', onNotificationNew);
    };
  }, [user, token]);

  if (!user) return <Navigate to={ROUTES.LOGIN} replace />;

  return (
    <div className="relative min-h-screen bg-[#fafafa] text-slate-800">
      {/* Decorative top-right corner wave ribbons matching the design mockup */}
      <svg
        className="pointer-events-none absolute right-0 top-0 w-full max-w-[900px] h-[280px] opacity-75 overflow-hidden -z-0"
        viewBox="0 0 1100 360"
        fill="none"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="topWave1" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f4c4c6" stopOpacity="0.5" />
            <stop offset="50%" stopColor="#fbe3e4" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#fdf1f1" stopOpacity="0.0" />
          </linearGradient>
          <linearGradient id="topWave2" x1="100%" y1="20%" x2="10%" y2="100%">
            <stop offset="0%" stopColor="#e99a9d" stopOpacity="0.4" />
            <stop offset="60%" stopColor="#f4c4c6" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.0" />
          </linearGradient>
          <linearGradient id="topWave3" x1="100%" y1="0%" x2="30%" y2="100%">
            <stop offset="0%" stopColor="#9c0409" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.0" />
          </linearGradient>
        </defs>
        <path d="M350,0 C650,90 850,20 1100,130 L1100,0 Z" fill="url(#topWave1)" />
        <path d="M200,0 C520,160 800,40 1100,210 L1100,0 Z" fill="url(#topWave2)" />
        <path d="M100,0 C420,200 750,70 1100,280 L1100,0 Z" fill="url(#topWave3)" />
      </svg>

      <Sidebar open={open} onClose={() => setOpen(false)} />

      <div className="lg:pl-[232px] relative z-10 flex flex-col min-h-screen">
        <Header onMenu={() => setOpen(true)} />
        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 lg:p-5 xl:p-6">
          <Suspense fallback={<Loader />}>
            <Outlet />
          </Suspense>
        </main>
      </div>

      {/* Live Socket.IO Toasts */}
      {toasts.length > 0 && (
        <div className="fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0">
          {toasts.map((t) => {
            const isUrgent = t.tone === 'urgent';
            const isSuccess = t.tone === 'success';
            const Icon = isUrgent ? Zap : isSuccess ? CheckCircle2 : Bell;

            return (
              <div
                key={t.id}
                onClick={() => {
                  if (t.bookingId) {
                    navigate(
                      `/bookings/${encodeURIComponent(t.bookingId)}?kind=${encodeURIComponent(
                        t.bookingKind || 'NORMAL'
                      )}`
                    );
                    dismissToast(t.id);
                  }
                }}
                className={`flex items-start gap-3 rounded-xl border p-3.5 shadow-lg backdrop-blur-md transition ${
                  t.bookingId ? 'cursor-pointer hover:brightness-98' : ''
                } ${
                  isUrgent
                    ? 'border-red-300 bg-red-50/95 text-red-900'
                    : isSuccess
                    ? 'border-emerald-200 bg-emerald-50/95 text-emerald-900'
                    : 'border-slate-200 bg-white/95 text-slate-900'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                    isUrgent
                      ? 'bg-red-600 text-white'
                      : isSuccess
                      ? 'bg-emerald-600 text-white'
                      : 'bg-brand-50 text-brand'
                  }`}
                >
                  <Icon size={16} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-extrabold">{t.title}</p>
                  {t.message && (
                    <p className="mt-0.5 text-xs opacity-80 line-clamp-2">{t.message}</p>
                  )}
                  {t.bookingId && (
                    <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-brand">
                      <CalendarCheck2 size={11} /> View booking →
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    dismissToast(t.id);
                  }}
                  aria-label="Dismiss"
                  className="rounded p-1 opacity-60 hover:opacity-100"
                >
                  <X size={14} />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

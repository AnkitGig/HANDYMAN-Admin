import { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft, Calendar, MapPin, Phone, Mail, Wrench, Building2,
  UserCheck, Lock, Loader2, AlertCircle, ExternalLink,
} from 'lucide-react';
import { Avatar } from '../../components/ui/Avatar';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Modal } from '../../components/ui/Modal';
import { PageHeader } from '../../components/ui/PageHeader';
import { formatCurrency } from '../../utils/formatCurrency';
import { api } from '../../services/api';
import { useRealtimeStore } from '../../store/realtimeStore';
import AssignProviderModal from './AssignProviderModal';

export default function BookingDetailPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const bookingKind = (searchParams.get('kind') || 'NORMAL').toUpperCase();
  const bookingsVersion = useRealtimeStore((s) => s.bookingsVersion);

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [previewPhoto, setPreviewPhoto] = useState('');

  useEffect(() => {
    let active = true;
    if (!booking) setLoading(true);
    setError('');
    api
      .getAdminBookingDetails({ bookingKind, bookingId: id })
      .then((data) => {
        if (active) setBooking(data);
      })
      .catch((err) => {
        if (active && !booking) setError(err.message || 'Failed to load booking details.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, bookingKind, bookingsVersion]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-slate-500">
        <Loader2 size={28} className="animate-spin text-brand" />
        <p className="mt-3 text-sm font-medium">Loading booking details...</p>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <AlertCircle size={32} className="text-red-400" />
        <h2 className="mt-3 text-xl font-bold text-slate-800">Unable to Load Booking</h2>
        <p className="mt-1.5 text-sm text-slate-500">{error || `The booking "${id}" was not found.`}</p>
        <Button className="mt-5" onClick={() => navigate('/bookings')}>
          ← Back to Bookings
        </Button>
      </div>
    );
  }

  const isLocked = Boolean(booking.isAssigned || booking.provider);
  const isCompany = booking.assigneeType === 'company';
  const customerObj = booking.customerObj || {};
  const addressText =
    booking.serviceAddress ||
    (typeof booking.address === 'string' ? booking.address : booking.address?.addressLine) ||
    booking.location ||
    customerObj.address ||
    '—';
  const photos = booking.photos || [];
  const notes = booking.workDetails || booking.description || booking.notes;
  const amountText = booking.amount > 0 ? formatCurrency(booking.amount) : 'To be assessed';

  const details = [
    {
      icon: Wrench,
      label: 'Service',
      value: booking.service,
      sub: [booking.categoryName, booking.serviceType].filter(Boolean).join(', '),
    },
    {
      icon: Calendar,
      label: 'Scheduled for',
      value: booking.date,
      sub: booking.createdText && `Submitted ${booking.createdText}`,
    },
    { icon: MapPin, label: 'Service location', value: addressText, wide: true },
  ];

  return (
    <div className="space-y-6 pb-12">
      <PageHeader
        title={`Booking ${booking.displayId || booking.id}`}
        sub={`Manage and review ${booking.bookingKind} request details for ${booking.customer}.`}
      >
        <button
          onClick={() => navigate('/bookings')}
          className="btn-light inline-flex items-center gap-2 text-sm font-semibold"
        >
          <ArrowLeft size={16} /> Back to Bookings
        </button>
      </PageHeader>

      <div className="grid items-start gap-6 lg:grid-cols-3">
        {/* Left: booking ka kaam */}
        <Card className="p-6 lg:col-span-2">
          <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 pb-4">
            <h2 className="mr-auto text-lg font-bold text-slate-900">Booking details</h2>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
              {booking.bookingKind}
            </span>
            <Badge>{booking.status}</Badge>
          </div>

          <dl className="grid gap-x-8 gap-y-6 py-5 sm:grid-cols-2">
            {details.map(({ icon: Icon, label, value, sub, wide }) => (
              <div key={label} className={`flex gap-3 ${wide ? 'sm:col-span-2' : ''}`}>
                <Icon size={18} className="mt-0.5 shrink-0 text-slate-400" />
                <div className="min-w-0">
                  <dt className="text-xs text-slate-500">{label}</dt>
                  <dd className="mt-1 break-words text-sm font-semibold text-slate-900">{value || '—'}</dd>
                  {sub && <dd className="mt-0.5 text-xs capitalize text-slate-500">{sub}</dd>}
                </div>
              </div>
            ))}
          </dl>

          {notes && (
            <div className="border-t border-slate-100 py-5">
              <h3 className="text-sm font-bold text-slate-900">Work details</h3>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-600">{notes}</p>
            </div>
          )}

          {photos.length > 0 && (
            <div className="border-t border-slate-100 pt-5">
              <h3 className="mb-3 text-sm font-bold text-slate-900">Photos ({photos.length})</h3>
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                {photos.map((url, idx) => (
                  <button
                    key={url}
                    type="button"
                    onClick={() => setPreviewPhoto(url)}
                    className="aspect-square overflow-hidden rounded-lg border border-slate-200 hover:border-brand"
                  >
                    <img src={url} alt={`Booking photo ${idx + 1}`} className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </Card>

        {/* Right: assignment, customer, payment */}
        <div className="space-y-6">
          <Card className="p-5">
            <h2 className="text-sm font-bold text-slate-900">Assignment</h2>
            {isLocked ? (
              <div className="mt-3 flex items-center gap-3">
                {isCompany ? (
                  <Building2 size={20} className="text-slate-400" />
                ) : (
                  <UserCheck size={20} className="text-slate-400" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-900">{booking.provider || 'Assigned'}</p>
                  <p className="text-xs text-slate-500">{isCompany ? 'Company' : 'Service provider'}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                  <Lock size={12} /> Locked
                </span>
              </div>
            ) : booking.status === 'Cancelled' || booking.status === 'Completed' || booking.status === 'Refunded' ? (
              <p className="mt-2 text-sm text-slate-500">
                Booking is {booking.status.toLowerCase()} — assignment unavailable.
              </p>
            ) : (
              <>
                <p className="mt-2 text-sm text-amber-600">No one is assigned yet.</p>
                <button
                  type="button"
                  onClick={() => setAssignModalOpen(true)}
                  className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand-grad px-4 py-2.5 text-sm font-bold text-white"
                >
                  <UserCheck size={16} /> Assign booking
                </button>
              </>
            )}
          </Card>

          <Card className="p-5">
            <h2 className="text-sm font-bold text-slate-900">Customer</h2>
            <div className="mt-3 flex items-center gap-3">
              {customerObj.profileImage ? (
                <img
                  src={customerObj.profileImage}
                  alt={booking.customer}
                  className="h-11 w-11 shrink-0 rounded-full object-cover"
                />
              ) : (
                <Avatar name={booking.customer} size={44} />
              )}
              <p className="min-w-0 text-sm font-semibold text-slate-900">{booking.customer}</p>
            </div>
            <div className="mt-3 space-y-2 text-sm text-slate-600">
              {customerObj.phone && (
                <a href={`tel:${customerObj.phone}`} className="flex items-center gap-2 hover:text-brand">
                  <Phone size={15} className="shrink-0 text-slate-400" /> {customerObj.phone}
                </a>
              )}
              {customerObj.email && (
                <a href={`mailto:${customerObj.email}`} className="flex items-center gap-2 break-all hover:text-brand">
                  <Mail size={15} className="shrink-0 text-slate-400" /> {customerObj.email}
                </a>
              )}
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="text-sm font-bold text-slate-900">Payment</h2>
            <div className="mt-3 flex items-baseline justify-between gap-3">
              <span className="text-sm text-slate-600">Total amount</span>
              <span className="text-xl font-extrabold text-brand">{amountText}</span>
            </div>
            {booking.rawStatus && (
              <div className="mt-2 flex justify-between text-xs text-slate-500">
                <span>Raw status</span>
                <span>{booking.rawStatus}</span>
              </div>
            )}
            {booking.pricingNote && (
              <p className="mt-3 border-t border-slate-100 pt-3 text-xs leading-relaxed text-slate-500">
                {booking.pricingNote}
              </p>
            )}
          </Card>
        </div>
      </div>

      {assignModalOpen && (
        <AssignProviderModal
          booking={booking}
          onClose={() => setAssignModalOpen(false)}
          onAssign={(_bookingId, newAssignee, assigneeType, assigneeId) => {
            setBooking((prev) => ({
              ...prev,
              provider: newAssignee,
              assigneeType,
              providerId: assigneeId,
              isAssigned: Boolean(newAssignee),
            }));
          }}
        />
      )}

      {previewPhoto && (
        <Modal title="Booking Photo" onClose={() => setPreviewPhoto('')}>
          <div className="space-y-3">
            <img
              src={previewPhoto}
              alt="Booking attachment"
              className="max-h-[70vh] w-full rounded-xl object-contain bg-slate-50 border border-slate-200"
            />
            <div className="flex justify-end">
              <a
                href={previewPhoto}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline"
              >
                Open full image <ExternalLink size={13} />
              </a>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
import { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Phone,
  Mail,
  Wrench,
  Building2,
  UserCheck,
  Lock,
  Loader2,
  AlertCircle,
  FileText,
} from 'lucide-react';
import { Avatar } from '../../components/ui/Avatar';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { PageHeader } from '../../components/ui/PageHeader';
import { formatCurrency } from '../../utils/formatCurrency';
import { api } from '../../services/api';
import AssignProviderModal from './AssignProviderModal';

export default function BookingDetailPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const bookingKind = (searchParams.get('kind') || 'NORMAL').toUpperCase();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [assignModalOpen, setAssignModalOpen] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    api
      .getAdminBookingDetails({ bookingKind, bookingId: id })
      .then((data) => {
        if (active) setBooking(data);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load booking details.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, bookingKind]);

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

  const bookingInfo = [
    { icon: Wrench, label: 'Service Booked', value: booking.service },
    {
      icon: isCompany ? Building2 : UserCheck,
      label: isLocked
        ? isCompany
          ? 'Assigned Company'
          : 'Assigned Service Provider'
        : 'Assigned To',
      value: (
        <div className="flex items-center justify-between gap-2 mt-0.5 flex-wrap">
          <span className="font-bold text-slate-800">
            {isLocked ? (
              <span className="inline-flex items-center gap-1.5 flex-wrap">
                <span>{booking.provider || 'Assigned'}</span>
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                    isCompany
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'bg-emerald-50 text-emerald-700'
                  }`}
                >
                  {isCompany ? 'Company' : 'Provider'}
                </span>
              </span>
            ) : (
              <span className="text-amber-600 font-semibold italic text-xs">Unassigned</span>
            )}
          </span>
          {isLocked ? (
            <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
              <Lock size={11} /> Locked
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setAssignModalOpen(true)}
              className="inline-flex items-center gap-1 rounded-md border border-brand-200 bg-brand-50/80 px-2 py-0.5 text-xs font-bold text-brand hover:bg-brand-100 transition shadow-2xs"
            >
              <UserCheck size={12} />
              <span>Assign</span>
            </button>
          )}
        </div>
      ),
    },
    { icon: Calendar, label: 'Booking Date & Time', value: booking.date },
    { icon: MapPin, label: 'Service Location', value: addressText },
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

      {/* 1. BOOKING DETAILS CARD */}
      <Card className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-6">
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-lg font-extrabold text-slate-900">Booking Details</h2>
            <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-bold font-mono text-slate-700">
              {booking.displayId || booking.id}
            </span>
            <span className="rounded-md bg-purple-50 px-2 py-0.5 text-[11px] font-bold text-purple-700 uppercase">
              {booking.bookingKind}
            </span>
            <Badge>{booking.status}</Badge>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {isLocked ? (
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600">
                <Lock size={13} />
                <span>Assignment Locked</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setAssignModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-brand-grad px-3.5 py-1.5 text-xs font-bold text-white hover:bg-brand-dark transition shadow-2xs"
              >
                <UserCheck size={14} />
                <span>Assign Booking</span>
              </button>
            )}
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-12 items-start">
          <div className="lg:col-span-8 grid gap-3 sm:grid-cols-2">
            {bookingInfo.map(({ icon: Icon, label, value }) => (
              <div
                key={label}
                className="flex items-start gap-3.5 rounded-xl border border-slate-100 bg-slate-50/70 p-4"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-xs text-slate-600">
                  <Icon size={18} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-slate-400">{label}</p>
                  <div className="mt-1 text-sm font-bold text-slate-800">{value}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4 rounded-xl border border-slate-100 bg-slate-50/80 p-4 space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Payment Summary
            </h3>
            <div className="flex justify-between text-sm text-slate-600">
              <span>Service Amount</span>
              <span className="font-semibold text-slate-800">{formatCurrency(booking.amount)}</span>
            </div>
            {booking.rawStatus && (
              <div className="flex justify-between text-sm text-slate-600">
                <span>Raw Status</span>
                <span className="font-mono text-xs font-semibold text-slate-700">
                  {booking.rawStatus}
                </span>
              </div>
            )}
            <div className="flex justify-between border-t border-slate-200/80 pt-2.5 text-base font-extrabold text-slate-900">
              <span>Total Amount</span>
              <span className="text-brand">{formatCurrency(booking.amount)}</span>
            </div>
          </div>
        </div>

        {(booking.description || booking.notes || booking.workDetails) && (
          <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50/60 p-4">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">
              <FileText size={13} /> Request Notes / Work Details
            </p>
            <p className="mt-1.5 text-sm text-slate-700 whitespace-pre-wrap">
              {booking.workDetails || booking.description || booking.notes}
            </p>
          </div>
        )}
      </Card>

      {/* 2. CUSTOMER DETAILS CARD */}
      <Card className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-5">
          <h2 className="text-lg font-extrabold text-slate-900">Customer Details</h2>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <Avatar name={booking.customer} size={56} />
          <div>
            <h3 className="text-lg font-bold text-slate-900">{booking.customer}</h3>
            <div className="mt-1.5 flex flex-wrap gap-4 text-sm text-slate-600">
              {customerObj.phone && (
                <span className="inline-flex items-center gap-1.5">
                  <Phone size={15} className="text-slate-400" /> {customerObj.phone}
                </span>
              )}
              {customerObj.email && (
                <span className="inline-flex items-center gap-1.5">
                  <Mail size={15} className="text-slate-400" /> {customerObj.email}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={15} className="text-slate-400" /> {addressText}
              </span>
            </div>
          </div>
        </div>
      </Card>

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
    </div>
  );
}

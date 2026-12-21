import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  Phone,
  Mail,
  FileText,
  Eye,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Briefcase,
  ClipboardList,
  Zap,
  Wrench,
  User,
} from 'lucide-react';
import { Avatar } from '../../components/ui/Avatar';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { PageHeader } from '../../components/ui/PageHeader';
import { Table } from '../../components/ui/Table';
import { formatCurrency } from '../../utils/formatCurrency';
import { api } from '../../services/api';

const STATUS_TONE = {
  ACTIVE: 'green',
  PENDING: 'yellow',
  INACTIVE: 'gray',
  BLOCKED: 'red',
  SUSPENDED: 'red',
};

const KIND_TONE = {
  NORMAL: 'bg-slate-100 text-slate-600',
  EMERGENCY: 'bg-red-50 text-red-700',
  CUSTOM: 'bg-purple-50 text-purple-700',
};

export default function CustomerDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('bookings'); // 'bookings' | 'addresses'

  const loadCustomer = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getAdminCustomer(id);
      setCustomer(data);
    } catch (err) {
      setError(err.message || 'Failed to load customer details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadCustomer();
  }, [loadCustomer]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-slate-500">
        <Loader2 size={28} className="animate-spin text-brand" />
        <p className="mt-3 text-sm font-medium">Loading customer details...</p>
      </div>
    );
  }

  if (error || !customer) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <AlertCircle size={32} className="text-red-400" />
        <h2 className="mt-3 text-xl font-bold text-slate-800">Customer Not Found</h2>
        <p className="mt-1.5 text-sm text-slate-500">{error || 'Unable to load this customer.'}</p>
        <Button className="mt-5" onClick={() => navigate('/customers')}>
          ← Back to Customers
        </Button>
      </div>
    );
  }

  const bookingColumns = [
    {
      h: '# Booking',
      r: (r) => <span className="font-mono text-xs font-bold text-slate-800">{r.displayId}</span>,
    },
    {
      h: 'Kind',
      r: (r) => (
        <span className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${KIND_TONE[r.bookingKind] || KIND_TONE.NORMAL}`}>
          {r.bookingKind}
        </span>
      ),
    },
    { h: 'Type', r: (r) => <span className="text-xs font-semibold text-slate-700">{r.type}</span> },
    { h: 'Date & Time', r: (r) => <span className="text-xs text-slate-600">{r.date}</span> },
    {
      h: 'Amount',
      r: (r) => (
        <b className="text-slate-800">
          {r.amount != null ? formatCurrency(r.amount) : 'To be assessed'}
        </b>
      ),
    },
    { h: 'Status', r: (r) => <Badge>{r.status}</Badge> },
    {
      h: 'Action',
      r: (r) => (
        <button
          onClick={() =>
            navigate(`/bookings/${encodeURIComponent(r.id)}?kind=${encodeURIComponent(r.bookingKind)}`)
          }
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold text-brand hover:bg-brand-50 transition"
        >
          <Eye size={14} /> View
        </button>
      ),
    },
  ];

  const recentBookings = customer.recentBookings || [];
  const addresses = customer.addresses || [];

  return (
    <div className="space-y-6 pb-12">
      <PageHeader
        title={`Customer: ${customer.name}`}
        sub={`Profile, saved addresses, and booking history for ${customer.name}`}
      >
        <button
          onClick={() => navigate('/customers')}
          className="btn-light inline-flex items-center gap-2 text-sm font-semibold"
        >
          <ArrowLeft size={16} /> Back to Customers
        </button>
      </PageHeader>

      {/* 1. PROFILE CARD */}
      <Card className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-6">
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-lg font-extrabold text-slate-900">Customer Profile</h2>
            <span className="rounded-md bg-slate-100 px-2.5 py-0.5 font-mono text-xs font-semibold text-slate-600">
              {customer.id}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={STATUS_TONE[customer.rawStatus] || 'gray'}>{customer.status}</Badge>
            {customer.isEmailVerified && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                <CheckCircle2 size={11} /> Email Verified
              </span>
            )}
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center gap-4">
              <Avatar name={customer.name} src={customer.profilePhoto} size={64} />
              <div>
                <h3 className="text-xl font-bold text-slate-900">{customer.name}</h3>
                {customer.bio && <p className="mt-1 text-sm text-slate-500">{customer.bio}</p>}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 pt-2 text-sm text-slate-600">
              <p className="flex items-center gap-2.5">
                <Phone size={16} className="text-slate-400 shrink-0" />
                <span>{customer.phone}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail size={16} className="text-slate-400 shrink-0" />
                <span className="truncate">{customer.email}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <MapPin size={16} className="text-slate-400 shrink-0" />
                <span>{customer.location}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <CalendarDays size={16} className="text-slate-400 shrink-0" />
                <span>Joined on {customer.joined}</span>
              </p>
              {(customer.gender || customer.dob) && (
                <p className="flex items-center gap-2.5">
                  <User size={16} className="text-slate-400 shrink-0" />
                  <span>
                    {[customer.gender, customer.dob].filter(Boolean).join(' • ')}
                  </span>
                </p>
              )}
            </div>
          </div>

          {/* Booking Stats */}
          <div className="lg:col-span-5 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3 text-center">
            <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
              <Briefcase size={20} className="mx-auto text-brand" />
              <p className="mt-1.5 text-lg font-extrabold text-slate-900">{customer.totalBookings}</p>
              <p className="text-xs text-slate-500 font-medium">Total Bookings</p>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
              <ClipboardList size={20} className="mx-auto text-blue-600" />
              <p className="mt-1.5 text-lg font-extrabold text-slate-900">{customer.normalCount}</p>
              <p className="text-xs text-slate-500 font-medium">Normal</p>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
              <Zap size={20} className="mx-auto text-red-600" />
              <p className="mt-1.5 text-lg font-extrabold text-slate-900">{customer.emergencyCount}</p>
              <p className="text-xs text-slate-500 font-medium">Emergency</p>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
              <Wrench size={20} className="mx-auto text-purple-600" />
              <p className="mt-1.5 text-lg font-extrabold text-slate-900">{customer.customCount}</p>
              <p className="text-xs text-slate-500 font-medium">Custom</p>
            </div>
          </div>
        </div>
      </Card>

      {/* 2. RECENT BOOKINGS & SAVED ADDRESSES TABS */}
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-6 border-b border-slate-100 px-6 pt-4 bg-slate-50/40">
          <button
            onClick={() => setActiveTab('bookings')}
            className={`flex items-center gap-2 pb-3.5 text-sm font-bold border-b-2 transition ${
              activeTab === 'bookings'
                ? 'border-brand text-brand'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <FileText size={16} /> Recent Bookings ({recentBookings.length})
          </button>

          <button
            onClick={() => setActiveTab('addresses')}
            className={`flex items-center gap-2 pb-3.5 text-sm font-bold border-b-2 transition ${
              activeTab === 'addresses'
                ? 'border-brand text-brand'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <MapPin size={16} /> Saved Addresses ({addresses.length})
          </button>
        </div>

        <div className="p-2 sm:p-4">
          {activeTab === 'bookings' && (
            <Table
              columns={bookingColumns}
              rows={recentBookings}
              empty={<p className="py-10 text-center text-slate-400">No bookings found for this customer.</p>}
            />
          )}

          {activeTab === 'addresses' &&
            (addresses.length === 0 ? (
              <p className="py-10 text-center text-slate-400">No saved addresses found.</p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 p-2">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-sm text-slate-900">
                        {addr.customLabel || addr.addressType || 'Address'}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {addr.addressType && (
                          <span className="rounded bg-slate-200/70 px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-700">
                            {addr.addressType}
                          </span>
                        )}
                        {addr.isDefault && (
                          <span className="rounded bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                            Default
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-600">{addr.formatted}</p>
                  </div>
                ))}
              </div>
            ))}
        </div>
      </Card>
    </div>
  );
}

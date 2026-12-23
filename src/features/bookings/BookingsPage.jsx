import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, CheckCircle2, Clock, XCircle, Layers, Wrench, Tag, UserCheck, Building2, Lock, Eye, Trash2 } from 'lucide-react';
import { ListPage } from '../../components/common/ListPage';
import { Avatar } from '../../components/ui/Avatar';
import { Badge } from '../../components/ui/Badge';
import { formatCurrency } from '../../utils/formatCurrency';
import { useRealtimeStore } from '../../store/realtimeStore';
import AssignProviderModal from './AssignProviderModal';

const KIND_TONE = {
  NORMAL: 'bg-slate-100 text-slate-600',
  EMERGENCY: 'bg-red-50 text-red-700',
  CUSTOM: 'bg-purple-50 text-purple-700',
};

const shortId = (label) => (label.length > 12 ? `${label.slice(0, 6)}…${label.slice(-4)}` : label);
const countStatus = (rows, status) => String(rows.filter((r) => r.status === status).length);

export default function Bookings() {
  const navigate = useNavigate();
  const [assigningBooking, setAssigningBooking] = useState(null);
  const bookingsVersion = useRealtimeStore((s) => s.bookingsVersion);

  return (
    <ListPage
      title="Bookings" sub="Manage and track all customer service requests." noun="bookings" file="bookings"
      resource="bookings" refreshKey={bookingsVersion} searchPh="Search by booking ID, customer, or service..."
      searchKeys={['id', 'displayId', 'customer', 'service', 'provider', 'bookingKind']}
      detailPath="/bookings/:id"
      tabs={['Pending', 'Scheduled', 'In Progress', 'Completed', 'Cancelled', 'Refunded']}
      filters={[
        { key: 'bookingKind', label: 'All Types', icon: Layers },
        { key: 'service', label: 'All Services', icon: Wrench },
        { key: 'status', label: 'All Status', icon: Tag },
      ]}
      stats={(rows) => [
        { icon: CalendarDays, label: 'Total Bookings', value: String(rows.length), change: '', tint: 'red' },
        { icon: CheckCircle2, label: 'Completed', value: countStatus(rows, 'Completed'), change: '', tint: 'green' },
        { icon: Clock, label: 'In Progress', value: countStatus(rows, 'In Progress'), change: '', tint: 'blue' },
        { icon: XCircle, label: 'Cancelled', value: countStatus(rows, 'Cancelled'), change: '', tint: 'red' },
      ]}
      columns={[
        {
          h: 'Booking',
          r: (r) => {
            const label = String(r.displayId || r.id || '');
            return (
              <div className="whitespace-nowrap">
                <b className="font-mono text-xs text-slate-800" title={label}>{shortId(label)}</b>
                <p className="mt-0.5 text-xs text-slate-500">{r.date}</p>
              </div>
            );
          },
        },
        {
          h: 'Customer',
          r: (r) => (
            <span className="flex items-center gap-2.5 whitespace-nowrap">
              <Avatar name={r.customer} src={r.customerObj?.profileImage} />
              {r.customer}
            </span>
          ),
        },
        {
          h: 'Service',
          r: (r) => (
            <div>
              <p className="font-semibold text-slate-800">{r.service}</p>
              <span className={`mt-1 inline-block rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase ${KIND_TONE[r.bookingKind] || KIND_TONE.NORMAL}`}>
                {r.bookingKind || 'NORMAL'}
              </span>
            </div>
          ),
        },
        {
          h: 'Assigned To',
          r: (r, c) => {
            if (!(r.isAssigned || r.provider)) {
              if (r.status === 'Cancelled' || r.status === 'Completed' || r.status === 'Refunded') {
                return <span className="text-xs font-medium text-slate-400">—</span>;
              }
              return (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setAssigningBooking({ booking: r, ctx: c });
                  }}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md bg-brand px-3 py-1.5 text-xs font-bold text-white hover:bg-brand-dark"
                >
                  <UserCheck size={13} /> Assign
                </button>
              );
            }
            const isCompany = r.assigneeType === 'company';
            const Icon = isCompany ? Building2 : UserCheck;
            return (
              <div title="Assignment is locked. It can be changed only if rejected.">
                <p className="flex items-center gap-1.5 font-semibold text-slate-800">
                  <span className="max-w-[150px] truncate">{r.provider || 'Assigned'}</span>
                  <Lock size={12} className="shrink-0 text-slate-400" />
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                  <Icon size={11} /> {isCompany ? 'Company' : 'Service provider'}
                </p>
              </div>
            );
          },
        },
        {
          h: 'Amount',
          r: (r) => (
            <b className="whitespace-nowrap">{r.amount > 0 ? formatCurrency(r.amount) : 'To be assessed'}</b>
          ),
        },
        { h: 'Status', r: (r) => <Badge>{r.status}</Badge> },
        {
          h: 'Action',
          r: (r, c) => (
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="View details"
                title="View details"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/bookings/${encodeURIComponent(r.id)}?kind=${encodeURIComponent(r.bookingKind || 'NORMAL')}`);
                }}
                className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <Eye size={16} />
              </button>
              <button
                type="button"
                aria-label="Delete"
                title="Delete"
                onClick={(e) => {
                  e.stopPropagation();
                  c.confirm('Delete this record?', () => c.remove(r.id));
                }}
                className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ),
        },
      ]}
    >
      {assigningBooking && (
        <AssignProviderModal
          booking={assigningBooking.booking}
          onClose={() => setAssigningBooking(null)}
          onAssign={(bookingId, assigneeName, assigneeType, assigneeId) => {
            assigningBooking.ctx.update(bookingId, {
              provider: assigneeName,
              assigneeType,
              providerId: assigneeId,
              isAssigned: Boolean(assigneeName),
            });
            setAssigningBooking(null);
          }}
        />
      )}
    </ListPage>
  );
}
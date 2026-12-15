import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, CheckCircle2, Clock, XCircle, Layers, MapPin, Tag, UserCheck, Building2, Lock, Eye, Trash2 } from 'lucide-react';
import { ListPage } from '../../components/common/ListPage';
import { Avatar } from '../../components/ui/Avatar';
import { Badge } from '../../components/ui/Badge';
import { formatCurrency } from '../../utils/formatCurrency';
import AssignProviderModal from './AssignProviderModal';

const KIND_TONE = {
  NORMAL: 'bg-slate-100 text-slate-600',
  EMERGENCY: 'bg-red-50 text-red-700',
  CUSTOM: 'bg-purple-50 text-purple-700',
};

export default function Bookings() {
  const navigate = useNavigate();
  const [assigningBooking, setAssigningBooking] = useState(null);

  return (
    <ListPage
      title="Bookings" sub="Manage and track all customer service requests." noun="bookings" file="bookings"
      resource="bookings" searchPh="Search by booking ID, customer, or service..." searchKeys={['id', 'displayId', 'customer', 'service', 'provider', 'bookingKind']}
      detailPath="/bookings/:id"
      tabs={['Pending', 'Scheduled', 'In Progress', 'Completed', 'Cancelled', 'Refunded']}
      filters={[
        { key: 'bookingKind', label: 'All Types', icon: Layers },
        { key: 'service', label: 'All Services', icon: MapPin },
        { key: 'status', label: 'All Status', icon: Tag },
      ]}
      stats={(rows) => [
        { icon: CalendarDays, label: 'Total Bookings', value: String(rows.length), change: '', tint: 'red' },
        { icon: CheckCircle2, label: 'Completed', value: String(rows.filter((r) => r.status === 'Completed').length), change: '', tint: 'green' },
        { icon: Clock, label: 'In Progress', value: String(rows.filter((r) => r.status === 'In Progress').length), change: '', tint: 'blue' },
        { icon: XCircle, label: 'Cancelled', value: String(rows.filter((r) => r.status === 'Cancelled').length), change: '', tint: 'red' },
      ]}
      columns={[
        {
          h: '#',
          r: (r) => {
            const label = String(r.displayId || r.id || '');
            const short = label.length > 12 ? `${label.slice(0, 6)}…${label.slice(-4)}` : label;
            return (
              <b className="font-mono text-xs text-slate-800" title={label}>
                {short}
              </b>
            );
          },
        },
        { h: 'Customer', r: (r) => <span className="flex items-center gap-3"><Avatar name={r.customer} />{r.customer}</span> },
        {
          h: 'Service',
          r: (r) => (
            <div className="flex flex-col leading-tight">
              <span className="font-semibold text-slate-800">{r.service}</span>
              <span
                className={`mt-1 inline-flex w-fit rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                  KIND_TONE[r.bookingKind] || KIND_TONE.NORMAL
                }`}
              >
                {r.bookingKind || 'NORMAL'}
              </span>
            </div>
          ),
        },
        {
          h: 'Assigned To',
          r: (r, c) => (
            <div className="flex items-center gap-2">
              {r.isAssigned || r.provider ? (
                <>
                  <span className="flex flex-col leading-tight min-w-0">
                    <span
                      className="max-w-[140px] truncate font-semibold text-slate-800"
                      title={r.provider}
                    >
                      {r.provider || 'Assigned'}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-semibold mt-0.5 ${
                        r.assigneeType === 'company' ? 'text-indigo-600' : 'text-emerald-600'
                      }`}
                    >
                      {r.assigneeType === 'company' ? (
                        <>
                          <Building2 size={10} className="shrink-0" /> Company
                        </>
                      ) : (
                        <>
                          <UserCheck size={10} className="shrink-0" /> Service Provider
                        </>
                      )}
                    </span>
                  </span>
                  <span
                    title="Locked once assigned (409 Conflict if re-assigned). Can be re-assigned only if rejected."
                    className="inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-bold text-slate-500"
                  >
                    <Lock size={10} className="shrink-0" />
                    <span>Locked</span>
                  </span>
                </>
              ) : (
                <>
                  <span className="rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700 italic">
                    Unassigned
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setAssigningBooking({ booking: r, ctx: c });
                    }}
                    title="Assign to service provider or company"
                    className="inline-flex shrink-0 items-center gap-1 rounded-md bg-brand text-white px-2 py-0.5 text-[11px] font-bold hover:bg-brand-dark transition shadow-2xs"
                  >
                    <UserCheck size={11} className="shrink-0" />
                    <span>Assign</span>
                  </button>
                </>
              )}
            </div>
          ),
        },
        { h: 'Booking Date', r: (r) => r.date },
        { h: 'Amount', r: (r) => <b>{formatCurrency(r.amount)}</b> },
        { h: 'Status', r: (r) => <Badge>{r.status}</Badge> },
        {
          h: 'Action',
          r: (r, c) => (
            <div className="flex shrink-0 items-center gap-2.5 whitespace-nowrap">
              <button
                type="button"
                onClick={() => setAssigningBooking({ booking: r, ctx: c })}
                title={r.isAssigned || r.provider ? 'View Assignment (Locked)' : 'Assign Provider / Company'}
                className="shrink-0 text-slate-500 hover:text-brand transition"
              >
                {r.isAssigned || r.provider ? <Lock size={15} /> : <UserCheck size={16} />}
              </button>
              <button
                type="button"
                aria-label="View"
                title="View details"
                onClick={() =>
                  navigate(`/bookings/${encodeURIComponent(r.id)}?kind=${encodeURIComponent(r.bookingKind || 'NORMAL')}`)
                }
                className="shrink-0 text-slate-500 hover:text-slate-900"
              >
                <Eye size={16} />
              </button>
              <button
                type="button"
                aria-label="Delete"
                title="Delete"
                onClick={() => c.confirm('Delete this record?', () => c.remove(r.id))}
                className="shrink-0 text-brand hover:text-brand-dark"
              >
                <Trash2 size={15} />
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

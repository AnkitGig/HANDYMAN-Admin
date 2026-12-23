import { useCallback, useEffect, useState } from 'react';
import {
  Headphones,
  AlertCircle,
  Clock,
  CheckCircle2,
  XCircle,
  Search,
  Eye,
  Loader2,
  Paperclip,
  ExternalLink,
  Phone,
  Mail,
  RotateCcw,
} from 'lucide-react';
import { api } from '../../services/api';
import { useDebounce } from '../../hooks/useDebounce';
import { useRealtimeStore } from '../../store/realtimeStore';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatCard } from '../../components/ui/StatCard';
import { Card } from '../../components/ui/Card';
import { Table } from '../../components/ui/Table';
import { Avatar } from '../../components/ui/Avatar';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';

const STATUS_TABS = [
  { key: '', label: 'All Tickets' },
  { key: 'OPEN', label: 'Open' },
  { key: 'IN_PROGRESS', label: 'In Progress' },
  { key: 'RESOLVED', label: 'Resolved' },
  { key: 'CLOSED', label: 'Closed' },
];

const CATEGORIES = [
  'BOOKING_ISSUE',
  'PAYMENT_REFUND',
  'WALLET_REFERRAL',
  'ACCOUNT_VERIFICATION',
  'TECHNICAL_BUG',
  'OTHER',
];

const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];
const USER_ROLES = ['CUSTOMER', 'PROVIDER', 'COMPANY'];

const STATUS_TONE = {
  OPEN: 'red',
  IN_PROGRESS: 'blue',
  RESOLVED: 'green',
  CLOSED: 'gray',
};

const PRIORITY_TONE = {
  LOW: 'gray',
  MEDIUM: 'yellow',
  HIGH: 'red',
  URGENT: 'red',
};

const ROLE_TONE = {
  CUSTOMER: 'bg-blue-50 text-blue-700',
  PROVIDER: 'bg-emerald-50 text-emerald-700',
  COMPANY: 'bg-indigo-50 text-indigo-700',
};

const formatEnum = (val) =>
  String(val || '')
    .toLowerCase()
    .split('_')
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
    .join(' ');

export default function Support() {
  const supportVersion = useRealtimeStore((s) => s.supportVersion);

  const [statusFilter, setStatusFilter] = useState('');
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState('');
  const [userRole, setUserRole] = useState('');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [page, setPage] = useState(1);

  const [summary, setSummary] = useState({ total: 0, open: 0, inProgress: 0, resolved: 0, closed: 0 });
  const [tickets, setTickets] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 20, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Detail & Status Update Modal
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [editStatus, setEditStatus] = useState('OPEN');
  const [resolutionNote, setResolutionNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [toast, setToast] = useState('');

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const loadTickets = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getSupportTickets({
        status: statusFilter || undefined,
        category: category || undefined,
        priority: priority || undefined,
        userRole: userRole || undefined,
        search: debouncedSearch.trim() || undefined,
        page,
        limit: 20,
      });
      setSummary(res.summary);
      setTickets(res.tickets);
      setPagination(res.pagination);
    } catch (err) {
      setError(err.message || 'Failed to load support tickets.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, category, priority, userRole, debouncedSearch, page, supportVersion]);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  const openTicketModal = async (ticket) => {
    setSelectedTicket(ticket);
    setEditStatus(ticket.rawStatus || 'OPEN');
    setResolutionNote(ticket.resolutionNote || '');
    setSaveError('');
    setDetailLoading(true);
    try {
      const full = await api.getSupportTicket(ticket.id);
      setSelectedTicket(full);
      setEditStatus(full.rawStatus || 'OPEN');
      setResolutionNote(full.resolutionNote || '');
    } catch {
      // Keep row data if detail call fails
    } finally {
      setDetailLoading(false);
    }
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    if (!selectedTicket || saving) return;
    setSaving(true);
    setSaveError('');
    try {
      const updated = await api.updateSupportTicketStatus(selectedTicket.id, {
        status: editStatus,
        resolutionNote,
      });
      if (updated && updated.id) {
        setSelectedTicket(updated);
      }
      setSelectedTicket(null);
      notify(`Ticket ${selectedTicket.ticketNumber} updated to ${formatEnum(editStatus)}`);
      await loadTickets();
    } catch (err) {
      setSaveError(err.message || 'Failed to update ticket status.');
    } finally {
      setSaving(false);
    }
  };

  const resetFilters = () => {
    setStatusFilter('');
    setCategory('');
    setPriority('');
    setUserRole('');
    setSearch('');
    setPage(1);
  };

  const columns = [
    {
      h: 'Ticket',
      r: (r) => (
        <div className="whitespace-nowrap">
          <b className="font-mono text-xs text-slate-900">{r.ticketNumber}</b>
          <p className="mt-0.5 text-[11px] text-slate-400">{r.date}</p>
        </div>
      ),
    },
    {
      h: 'Subject',
      r: (r) => (
        <div className="max-w-[260px]">
          <p className="truncate font-semibold text-slate-900" title={r.subject}>
            {r.subject}
          </p>
          <span className="mt-0.5 inline-block rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
            {formatEnum(r.category)}
          </span>
        </div>
      ),
    },
    {
      h: 'User',
      r: (r) => (
        <div className="flex items-center gap-2.5 whitespace-nowrap">
          <Avatar name={r.userName} src={r.userPhoto} size={34} />
          <div>
            <p className="font-semibold text-slate-800">{r.userName}</p>
            <span
              className={`inline-block rounded px-1.5 py-0.2 text-[10px] font-bold uppercase ${
                ROLE_TONE[r.userRole] || 'bg-slate-100 text-slate-600'
              }`}
            >
              {r.userRole}
            </span>
          </div>
        </div>
      ),
    },
    {
      h: 'Priority',
      r: (r) => <Badge tone={PRIORITY_TONE[r.rawPriority] || 'gray'}>{r.priority}</Badge>,
    },
    {
      h: 'Status',
      r: (r) => <Badge tone={STATUS_TONE[r.rawStatus] || 'gray'}>{r.status}</Badge>,
    },
    {
      h: 'Actions',
      r: (r) => (
        <button
          type="button"
          onClick={() => openTicketModal(r)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-brand-200 hover:bg-brand-50 hover:text-brand transition"
        >
          <Eye size={14} /> View
        </button>
      ),
    },
  ];

  const totalPages = pagination.totalPages || 1;

  return (
    <div className="space-y-6 pb-12">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800 shadow-lg">
          <CheckCircle2 size={16} />
          <span>{toast}</span>
        </div>
      )}

      <PageHeader title="Support" sub="Respond to customer, provider, and company support tickets." />

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard icon={Headphones} label="Total Tickets" value={String(summary.total)} tint="blue" />
        <StatCard icon={AlertCircle} label="Open" value={String(summary.open)} tint="red" />
        <StatCard icon={Clock} label="In Progress" value={String(summary.inProgress)} tint="amber" />
        <StatCard icon={CheckCircle2} label="Resolved" value={String(summary.resolved)} tint="green" />
        <StatCard icon={XCircle} label="Closed" value={String(summary.closed)} tint="purple" />
      </div>

      {/* Tabs + Filters */}
      <Card className="p-4 space-y-4">
        <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-3">
          {STATUS_TABS.map((t) => {
            const active = statusFilter === t.key;
            return (
              <button
                key={t.key || 'ALL'}
                type="button"
                onClick={() => {
                  setStatusFilter(t.key);
                  setPage(1);
                }}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                  active
                    ? 'bg-brand-grad text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search ticket number, subject, user name, email, phone..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-slate-800 outline-none focus:border-brand"
            />
          </div>

          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-brand"
          >
            <option value="">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {formatEnum(c)}
              </option>
            ))}
          </select>

          <select
            value={priority}
            onChange={(e) => {
              setPriority(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-brand"
          >
            <option value="">All Priorities</option>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {formatEnum(p)}
              </option>
            ))}
          </select>

          <select
            value={userRole}
            onChange={(e) => {
              setUserRole(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-brand"
          >
            <option value="">All Roles</option>
            {USER_ROLES.map((r) => (
              <option key={r} value={r}>
                {formatEnum(r)}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            <RotateCcw size={13} /> Reset
          </button>
        </div>

        {/* Table */}
        {loading ? (
          <div className="flex items-center justify-center py-16 text-slate-500">
            <Loader2 size={22} className="animate-spin text-brand mr-2" /> Loading tickets...
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-red-50/50 p-6 text-center text-sm text-red-600">
            {error}
          </div>
        ) : (
          <>
            <Table
              columns={columns}
              rows={tickets}
              empty={<p className="py-12 text-center text-sm text-slate-400">No support tickets found.</p>}
            />
            {totalPages > 1 && (
              <div className="flex items-center justify-between pt-2 text-xs text-slate-500">
                <span>
                  Showing page {page} of {totalPages} ({pagination.total} total)
                </span>
                <div className="flex gap-2">
                  <Button
                    variant="light"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="light"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </Card>

      {/* Ticket Detail & Update Status Modal */}
      {selectedTicket && (
        <Modal
          title={`Ticket ${selectedTicket.ticketNumber}`}
          onClose={() => setSelectedTicket(null)}
        >
          <div className="space-y-4">
            {detailLoading && (
              <p className="flex items-center gap-2 text-xs text-slate-500">
                <Loader2 size={13} className="animate-spin text-brand" /> Refreshing ticket details...
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={STATUS_TONE[selectedTicket.rawStatus] || 'gray'}>
                {selectedTicket.status}
              </Badge>
              <Badge tone={PRIORITY_TONE[selectedTicket.rawPriority] || 'gray'}>
                {selectedTicket.priority}
              </Badge>
              <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                {formatEnum(selectedTicket.category)}
              </span>
            </div>

            <div>
              <h4 className="text-sm font-bold text-slate-900">{selectedTicket.subject}</h4>
              <p className="mt-1.5 whitespace-pre-wrap text-xs leading-relaxed text-slate-600">
                {selectedTicket.description || 'No description provided.'}
              </p>
            </div>

            {/* Creator Details */}
            <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3 flex items-center gap-3">
              <Avatar name={selectedTicket.userName} src={selectedTicket.userPhoto} size={40} />
              <div className="min-w-0 flex-1 text-xs">
                <p className="font-bold text-slate-900">
                  {selectedTicket.userName}{' '}
                  <span className="ml-1 rounded bg-white border border-slate-200 px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-600">
                    {selectedTicket.userRole}
                  </span>
                </p>
                <div className="mt-1 flex flex-wrap gap-3 text-slate-500">
                  {selectedTicket.userEmail && (
                    <span className="inline-flex items-center gap-1">
                      <Mail size={11} /> {selectedTicket.userEmail}
                    </span>
                  )}
                  {selectedTicket.userPhone && (
                    <span className="inline-flex items-center gap-1">
                      <Phone size={11} /> {selectedTicket.userPhone}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Attachments */}
            {selectedTicket.attachments?.length > 0 && (
              <div>
                <p className="mb-1.5 flex items-center gap-1 text-xs font-bold text-slate-700">
                  <Paperclip size={13} /> Attachments ({selectedTicket.attachments.length})
                </p>
                <div className="flex flex-wrap gap-2">
                  {selectedTicket.attachments.map((url, idx) => (
                    <a
                      key={idx}
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-brand hover:bg-brand-50"
                    >
                      Attachment #{idx + 1} <ExternalLink size={11} />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Resolved metadata */}
            {selectedTicket.resolvedAt && (
              <p className="text-[11px] text-slate-500">
                Resolved {selectedTicket.resolvedAt}
                {selectedTicket.resolvedByName ? ` by ${selectedTicket.resolvedByName}` : ''}
              </p>
            )}

            {/* Update Status & Resolution Note Form */}
            <form onSubmit={handleUpdateStatus} className="space-y-3 border-t border-slate-100 pt-4">
              <label className="block text-xs font-bold text-slate-700">
                Update Status
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="field mt-1 font-normal"
                >
                  <option value="OPEN">Open</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="RESOLVED">Resolved</option>
                  <option value="CLOSED">Closed</option>
                </select>
              </label>

              <label className="block text-xs font-bold text-slate-700">
                Resolution Note (Optional)
                <textarea
                  rows={3}
                  value={resolutionNote}
                  onChange={(e) => setResolutionNote(e.target.value)}
                  placeholder="e.g. Issue checked and resolved for the user."
                  className="field mt-1 font-normal"
                />
              </label>

              {saveError && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                  {saveError}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-1">
                <Button
                  variant="light"
                  type="button"
                  onClick={() => setSelectedTicket(null)}
                  disabled={saving}
                >
                  Close
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? 'Updating...' : 'Update Ticket'}
                </Button>
              </div>
            </form>
          </div>
        </Modal>
      )}
    </div>
  );
}

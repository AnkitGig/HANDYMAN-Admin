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
  Wallet,
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
} from 'lucide-react';
import { Avatar } from '../../components/ui/Avatar';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { PageHeader } from '../../components/ui/PageHeader';
import { Table } from '../../components/ui/Table';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDate } from '../../utils/formatDate';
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
  const [activeTab, setActiveTab] = useState('bookings'); // 'bookings' | 'wallet' | 'addresses'

  // Wallet state
  const [wallet, setWallet] = useState({
    walletBalance: 0,
    totalCredited: 0,
    totalUsed: 0,
    currency: 'QAR',
    transactions: [],
    pagination: { page: 1, limit: 20, total: 0, totalPages: 1 },
  });
  const [walletLoading, setWalletLoading] = useState(false);
  const [txType, setTxType] = useState('');
  const [txPage, setTxPage] = useState(1);

  // Add Wallet Reward modal state
  const [rewardOpen, setRewardOpen] = useState(false);
  const [rewardAmount, setRewardAmount] = useState('50');
  const [rewardReason, setRewardReason] = useState('');
  const [rewardBusy, setRewardBusy] = useState(false);
  const [rewardError, setRewardError] = useState('');
  const [toast, setToast] = useState('');

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const loadWallet = useCallback(
    async (page = txPage, type = txType) => {
      setWalletLoading(true);
      try {
        const w = await api.getCustomerWallet(id, {
          page,
          limit: 20,
          type: type || undefined,
        });
        setWallet(w);
      } catch {
        // Keep existing wallet state if wallet endpoint returns empty/error
      } finally {
        setWalletLoading(false);
      }
    },
    [id, txPage, txType]
  );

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

  useEffect(() => {
    loadWallet(txPage, txType);
  }, [loadWallet, txPage, txType]);

  const handleCreditSubmit = async (e) => {
    e.preventDefault();
    const numAmount = Number(rewardAmount);
    if (!Number.isFinite(numAmount) || numAmount <= 0) {
      setRewardError('Please enter a valid positive amount.');
      return;
    }
    if (!rewardReason.trim()) {
      setRewardError('Please enter a reason for this wallet reward.');
      return;
    }
    setRewardBusy(true);
    setRewardError('');
    try {
      const res = await api.creditCustomerWallet({
        customerId: id,
        amount: numAmount,
        reason: rewardReason.trim(),
      });
      setRewardOpen(false);
      setRewardAmount('50');
      setRewardReason('');
      notify(
        `Credited ${formatCurrency(numAmount)} to ${customer?.name || 'customer'} (New balance: ${formatCurrency(res?.walletBalance ?? wallet.walletBalance + numAmount)})`
      );
      setTxPage(1);
      await loadWallet(1, txType);
    } catch (err) {
      setRewardError(err.message || 'Failed to credit wallet.');
    } finally {
      setRewardBusy(false);
    }
  };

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

  const txColumns = [
    {
      h: 'Type',
      r: (t) => {
        const typeStr = String(t.type || t.transactionType || '').toUpperCase();
        const isCredit = typeStr.includes('CREDIT') || typeStr.includes('REWARD') || typeStr.includes('REFERRAL') || Number(t.amount) > 0 && !typeStr.includes('DEBIT');
        return (
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
              isCredit ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
            }`}
          >
            {isCredit ? <ArrowDownLeft size={12} /> : <ArrowUpRight size={12} />}
            {t.source || t.category || t.type || 'Transaction'}
          </span>
        );
      },
    },
    {
      h: 'Reason / Description',
      r: (t) => (
        <span className="text-xs text-slate-700">
          {t.reason || t.description || t.note || '—'}
        </span>
      ),
    },
    {
      h: 'Amount',
      r: (t) => {
        const typeStr = String(t.type || t.transactionType || '').toUpperCase();
        const isDebit = typeStr.includes('DEBIT') || typeStr.includes('USED');
        return (
          <b className={isDebit ? 'text-red-600' : 'text-emerald-600'}>
            {isDebit ? '-' : '+'}
            {formatCurrency(Math.abs(Number(t.amount || 0)))}
          </b>
        );
      },
    },
    {
      h: 'Balance After',
      r: (t) => (
        <span className="text-xs font-semibold text-slate-700">
          {t.balanceAfter != null ? formatCurrency(t.balanceAfter) : '—'}
        </span>
      ),
    },
    {
      h: 'Date',
      r: (t) => (
        <span className="text-xs text-slate-500">
          {t.createdAt ? formatDate(t.createdAt, true) : '—'}
        </span>
      ),
    },
  ];

  const recentBookings = customer.recentBookings || [];
  const addresses = customer.addresses || [];
  const transactions = wallet.transactions || [];
  const totalPages = wallet.pagination?.totalPages || 1;

  return (
    <div className="space-y-6 pb-12">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800 shadow-lg">
          <CheckCircle2 size={16} />
          <span>{toast}</span>
        </div>
      )}

      <PageHeader
        title={`Customer: ${customer.name}`}
        sub={`Profile, wallet, saved addresses, and booking history for ${customer.name}`}
      >
        <Button onClick={() => { setRewardError(''); setRewardOpen(true); }}>
          <Plus size={16} /> Add Wallet Reward
        </Button>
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

      {/* 2. WALLET SUMMARY CARD */}
      <Card className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand">
              <Wallet size={18} />
            </span>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">Customer Wallet</h2>
              <p className="text-xs text-slate-500">Loyalty credits, referral rewards, and usage history</p>
            </div>
          </div>
          <Button onClick={() => { setRewardError(''); setRewardOpen(true); }}>
            <Plus size={15} /> Add Wallet Reward
          </Button>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-4">
            <p className="text-xs font-medium text-slate-500">Current Balance</p>
            <p className="mt-1 text-2xl font-extrabold text-slate-900">
              {formatCurrency(wallet.walletBalance)}
            </p>
          </div>
          <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-4">
            <p className="text-xs font-medium text-emerald-700">Total Credited</p>
            <p className="mt-1 text-2xl font-extrabold text-emerald-700">
              {formatCurrency(wallet.totalCredited)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-4">
            <p className="text-xs font-medium text-slate-500">Total Used</p>
            <p className="mt-1 text-2xl font-extrabold text-slate-800">
              {formatCurrency(wallet.totalUsed)}
            </p>
          </div>
        </div>
      </Card>

      {/* 3. RECENT BOOKINGS, WALLET TRANSACTIONS & SAVED ADDRESSES TABS */}
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 px-6 pt-4 bg-slate-50/40">
          <div className="flex flex-wrap items-center gap-6">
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
              onClick={() => setActiveTab('wallet')}
              className={`flex items-center gap-2 pb-3.5 text-sm font-bold border-b-2 transition ${
                activeTab === 'wallet'
                  ? 'border-brand text-brand'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Wallet size={16} /> Wallet Transactions ({wallet.pagination?.total ?? transactions.length})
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

          {activeTab === 'wallet' && (
            <div className="pb-2.5">
              <select
                value={txType}
                onChange={(e) => {
                  setTxType(e.target.value);
                  setTxPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 outline-none focus:border-brand"
              >
                <option value="">All Types</option>
                <option value="CREDIT">Credit</option>
                <option value="DEBIT">Debit</option>
              </select>
            </div>
          )}
        </div>

        <div className="p-2 sm:p-4">
          {activeTab === 'bookings' && (
            <Table
              columns={bookingColumns}
              rows={recentBookings}
              empty={<p className="py-10 text-center text-slate-400">No bookings found for this customer.</p>}
            />
          )}

          {activeTab === 'wallet' && (
            walletLoading ? (
              <div className="flex items-center justify-center py-12 text-slate-400">
                <Loader2 size={20} className="animate-spin text-brand mr-2" /> Loading transactions...
              </div>
            ) : (
              <>
                <Table
                  columns={txColumns}
                  rows={transactions}
                  empty={<p className="py-10 text-center text-slate-400">No wallet transactions yet.</p>}
                />
                {totalPages > 1 && (
                  <div className="mt-3 flex items-center justify-end gap-2 px-2">
                    <Button
                      variant="light"
                      disabled={txPage <= 1}
                      onClick={() => setTxPage((p) => Math.max(1, p - 1))}
                    >
                      Previous
                    </Button>
                    <span className="text-xs font-semibold text-slate-500">
                      Page {txPage} of {totalPages}
                    </span>
                    <Button
                      variant="light"
                      disabled={txPage >= totalPages}
                      onClick={() => setTxPage((p) => Math.min(totalPages, p + 1))}
                    >
                      Next
                    </Button>
                  </div>
                )}
              </>
            )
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

      {/* Add Wallet Reward Modal */}
      {rewardOpen && (
        <Modal title="Add Wallet Reward" onClose={() => setRewardOpen(false)}>
          <form onSubmit={handleCreditSubmit} className="space-y-4">
            <p className="text-xs text-slate-500">
              Credit loyalty reward directly to <b>{customer.name}</b>&apos;s wallet (in QAR). Customer will receive a push &amp; in-app notification.
            </p>

            <Input
              required
              label="Amount (QAR) *"
              type="number"
              min={1}
              step="0.01"
              placeholder="e.g. 50"
              value={rewardAmount}
              onChange={(e) => setRewardAmount(e.target.value)}
            />

            <label className="block text-[13px] font-semibold">
              Reason *
              <textarea
                required
                rows={3}
                className="field mt-1 font-normal"
                placeholder="e.g. Loyalty bonus for valued customer"
                value={rewardReason}
                onChange={(e) => setRewardReason(e.target.value)}
              />
            </label>

            {rewardError && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                {rewardError}
              </p>
            )}

            <div className="flex justify-end gap-2 pt-1">
              <Button variant="light" type="button" onClick={() => setRewardOpen(false)} disabled={rewardBusy}>
                Cancel
              </Button>
              <Button type="submit" disabled={rewardBusy}>
                {rewardBusy ? 'Crediting...' : 'Credit Wallet'}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

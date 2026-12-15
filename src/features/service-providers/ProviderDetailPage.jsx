import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  Phone,
  Mail,
  MapPin,
  Star,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  Award,
  Briefcase,
  FileText,
  FileImage,
  Eye,
  BadgeCheck,
  Loader2,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { Avatar } from '../../components/ui/Avatar';
import { Badge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';
import { PageHeader } from '../../components/ui/PageHeader';
import { Table } from '../../components/ui/Table';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { api } from '../../services/api';

const TAB_BASE = 'flex items-center gap-2 pb-3.5 text-sm font-bold border-b-2 transition';
const TAB_ON = 'border-brand text-brand';
const TAB_OFF = 'border-transparent text-slate-500 hover:text-slate-800';

export default function ProviderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [provider, setProvider] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [actionBusy, setActionBusy] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [viewDoc, setViewDoc] = useState(null);
  const [confirmApprove, setConfirmApprove] = useState(false);
  const [toast, setToast] = useState({ msg: '', tone: 'green' });
  const [activeTab, setActiveTab] = useState('documents'); // 'documents' | 'experience' | 'certificates'

  const notify = (msg, tone = 'green') => {
    setToast({ msg, tone });
    setTimeout(() => setToast({ msg: '', tone: 'green' }), 3000);
  };

  const loadProvider = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getAdminProvider(id);
      setProvider(data);
    } catch (err) {
      setError(err.message || 'Failed to load provider details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadProvider();
  }, [loadProvider]);

  const handleApprove = async () => {
    if (!provider || actionBusy) return;
    setActionBusy(true);
    try {
      const updated = await api.verifyProvider(provider.id, {
        verificationStatus: 'APPROVED',
      });
      if (updated && updated.id) {
        setProvider(updated);
      } else {
        await loadProvider();
      }
      setConfirmApprove(false);
      notify('Provider approved successfully', 'green');
    } catch (err) {
      notify(err.message || 'Failed to approve provider', 'red');
    } finally {
      setActionBusy(false);
    }
  };

  const handleReject = async (e) => {
    e.preventDefault();
    if (!provider || !rejectReason.trim() || actionBusy) return;
    setActionBusy(true);
    try {
      const updated = await api.verifyProvider(provider.id, {
        verificationStatus: 'REJECTED',
        rejectionReason: rejectReason.trim(),
      });
      if (updated && updated.id) {
        setProvider(updated);
      } else {
        await loadProvider();
      }
      setRejectOpen(false);
      setRejectReason('');
      notify('Provider rejected', 'red');
    } catch (err) {
      notify(err.message || 'Failed to reject provider', 'red');
    } finally {
      setActionBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-slate-500">
        <Loader2 size={28} className="animate-spin text-brand" />
        <p className="mt-3 text-sm font-medium">Loading provider details...</p>
      </div>
    );
  }

  if (error || !provider) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <AlertCircle size={32} className="text-red-400" />
        <h2 className="mt-3 text-xl font-bold text-slate-800">Provider Not Found</h2>
        <p className="mt-1.5 text-sm text-slate-500">{error || 'Unable to load this provider.'}</p>
        <Button className="mt-5" onClick={() => navigate('/providers')}>
          ← Back to Service Providers
        </Button>
      </div>
    );
  }

  const docs = provider.documents || [];
  const experience = provider.experience || [];
  const certificates = provider.certificates || [];
  const isApproved = provider.verificationStatus === 'APPROVED';
  const isRejected = provider.verificationStatus === 'REJECTED';
  const badgeTone = isApproved
    ? 'green'
    : provider.verificationStatus === 'PENDING_REVIEW'
    ? 'yellow'
    : isRejected
    ? 'red'
    : 'gray';

  const docColumns = [
    {
      h: 'Document',
      r: (d) => (
        <div className="flex min-w-[200px] items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
            {d.fileType === 'pdf' ? <FileText size={18} /> : <FileImage size={18} />}
          </span>
          <div className="min-w-0 leading-tight">
            <p className="font-bold text-slate-900">{d.type}</p>
            <p className="truncate text-xs text-slate-500">{d.name}</p>
          </div>
        </div>
      ),
    },
    { h: 'Category', r: (d) => <span className="text-xs font-semibold text-slate-600">{d.category}</span> },
    { h: 'Uploaded', r: (d) => <span className="text-xs text-slate-500">{d.uploadDate}</span> },
    { h: 'Valid Until', r: (d) => <span className="text-xs text-slate-500">{d.validUntil}</span> },
    {
      h: 'Status',
      r: (d) => (
        <Badge tone={d.status === 'Verified' ? 'green' : d.status === 'Rejected' ? 'red' : 'yellow'}>
          {d.status}
        </Badge>
      ),
    },
    {
      h: 'Action',
      r: (d) => (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setViewDoc(d)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            <Eye size={13} /> Preview
          </button>
          {d.url && (
            <a
              href={d.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-semibold text-brand hover:bg-brand-50 transition"
              title="Open file in new tab"
            >
              <ExternalLink size={13} />
            </a>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6 pb-12">
      {toast.msg && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold shadow-lg ${
            toast.tone === 'red'
              ? 'border-red-200 bg-red-50 text-red-700'
              : 'border-emerald-200 bg-emerald-50 text-emerald-800'
          }`}
        >
          {toast.tone === 'red' ? <XCircle size={16} /> : <CheckCircle2 size={16} />}
          <span>{toast.msg}</span>
        </div>
      )}

      <PageHeader
        title={provider.name}
        sub={`${provider.profession} • Verification Status: ${provider.verificationStatus}`}
      >
        <button
          onClick={() => navigate('/providers')}
          className="btn-light inline-flex items-center gap-2 text-sm font-semibold"
        >
          <ArrowLeft size={16} /> Back to Providers
        </button>
      </PageHeader>

      {/* 1. PROFILE & VERIFICATION ACTIONS */}
      <Card className="p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5 mb-5">
          <div className="flex items-center gap-4">
            <Avatar name={provider.name} size={64} />
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="text-xl font-extrabold text-slate-900">{provider.name}</h2>
                <Badge tone={badgeTone}>{provider.verificationStatus}</Badge>
                {provider.isOnline && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Online
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm font-medium text-slate-600">{provider.profession}</p>
              <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                Profile ID: {provider.recordId || provider.id}
                {provider.userId ? ` • User ID: ${provider.userId}` : ''}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {!isApproved && (
              <button
                type="button"
                disabled={actionBusy}
                onClick={() => setConfirmApprove(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition shadow-2xs disabled:opacity-50"
              >
                <BadgeCheck size={15} /> Approve Provider
              </button>
            )}
            {!isRejected && (
              <button
                type="button"
                disabled={actionBusy}
                onClick={() => setRejectOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-4 py-2 text-xs font-bold text-red-600 hover:bg-red-50 transition disabled:opacity-50"
              >
                <XCircle size={15} /> Reject Provider
              </button>
            )}
          </div>
        </div>

        {isRejected && provider.rejectionReason && (
          <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50/70 p-4 text-sm text-red-700">
            <AlertCircle size={18} className="shrink-0 mt-0.5 text-red-500" />
            <div>
              <p className="font-bold">Rejection Reason</p>
              <p className="mt-0.5 text-xs">{provider.rejectionReason}</p>
            </div>
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7 grid gap-3 sm:grid-cols-2 text-sm text-slate-600">
            <p className="flex items-center gap-2.5">
              <Phone size={16} className="text-slate-400 shrink-0" />
              <span>{provider.phone}</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Mail size={16} className="text-slate-400 shrink-0" />
              <span className="truncate">{provider.email}</span>
            </p>
            <p className="flex items-center gap-2.5">
              <MapPin size={16} className="text-slate-400 shrink-0" />
              <span>{provider.location}</span>
            </p>
            <p className="flex items-center gap-2.5">
              <CalendarDays size={16} className="text-slate-400 shrink-0" />
              <span>Joined {provider.joined}</span>
            </p>
          </div>

          <div className="lg:col-span-5 grid grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-3.5">
              <Star size={20} className="mx-auto text-amber-500" />
              <p className="mt-1.5 text-lg font-extrabold text-slate-900">{provider.rating || 0}</p>
              <p className="text-[11px] font-medium text-slate-500">{provider.reviews} Reviews</p>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-3.5">
              <ShieldCheck size={20} className="mx-auto text-brand" />
              <p className="mt-1.5 text-lg font-extrabold text-slate-900">{provider.completionPercent}%</p>
              <p className="text-[11px] font-medium text-slate-500">Profile Complete</p>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-3.5">
              <FileText size={20} className="mx-auto text-blue-600" />
              <p className="mt-1.5 text-lg font-extrabold text-slate-900">{docs.length}</p>
              <p className="text-[11px] font-medium text-slate-500">Documents</p>
            </div>
          </div>
        </div>

        {provider.bio && (
          <p className="mt-5 rounded-xl border border-slate-100 bg-slate-50/60 p-4 text-sm text-slate-700">
            {provider.bio}
          </p>
        )}
      </Card>

      {/* 2. DOCUMENTS / EXPERIENCE / CERTIFICATES TABS */}
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-6 border-b border-slate-100 px-6 pt-4 bg-slate-50/40">
          <button
            onClick={() => setActiveTab('documents')}
            className={`${TAB_BASE} ${activeTab === 'documents' ? TAB_ON : TAB_OFF}`}
          >
            <ShieldCheck size={16} /> Documents ({docs.length})
          </button>
          <button
            onClick={() => setActiveTab('experience')}
            className={`${TAB_BASE} ${activeTab === 'experience' ? TAB_ON : TAB_OFF}`}
          >
            <Briefcase size={16} /> Experience ({experience.length})
          </button>
          <button
            onClick={() => setActiveTab('certificates')}
            className={`${TAB_BASE} ${activeTab === 'certificates' ? TAB_ON : TAB_OFF}`}
          >
            <Award size={16} /> Certifications ({certificates.length})
          </button>
        </div>

        <div className="p-4 sm:p-6">
          {activeTab === 'documents' && (
            <Table
              columns={docColumns}
              rows={docs}
              empty={<p className="py-10 text-center text-sm text-slate-400">No documents uploaded yet.</p>}
            />
          )}

          {activeTab === 'experience' && (
            experience.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-400">No work experience added yet.</p>
            ) : (
              <div className="space-y-3">
                {experience.map((exp, i) => (
                  <div key={i} className="rounded-xl border border-slate-100 bg-slate-50/60 p-4">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <h4 className="font-bold text-slate-900">{exp.role}</h4>
                      <span className="rounded bg-white border border-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-600">
                        {exp.from} — {exp.to}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs font-semibold text-brand">{exp.company}</p>
                    {exp.description && <p className="mt-2 text-sm text-slate-600">{exp.description}</p>}
                  </div>
                ))}
              </div>
            )
          )}

          {activeTab === 'certificates' && (
            certificates.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-400">No certifications listed yet.</p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {certificates.map((cert, i) => (
                  <div key={i} className="rounded-xl border border-slate-100 bg-slate-50/60 p-4 flex items-start justify-between gap-3">
                    <div>
                      <h4 className="font-bold text-slate-900">{cert.title}</h4>
                      <p className="mt-0.5 text-xs text-slate-500">{cert.issuer} • {cert.year}</p>
                    </div>
                    <Badge tone={cert.verified ? 'green' : 'yellow'}>
                      {cert.verified ? 'Verified' : 'Pending'}
                    </Badge>
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      </Card>

      {/* Approve Confirm Dialog */}
      {confirmApprove && (
        <ConfirmDialog
          message={`Approve provider "${provider.name}" so they can receive booking assignments?`}
          busy={actionBusy}
          onCancel={() => setConfirmApprove(false)}
          onConfirm={handleApprove}
        />
      )}

      {/* Reject Reason Modal */}
      {rejectOpen && (
        <Modal title="Reject Provider Profile" onClose={() => setRejectOpen(false)}>
          <form onSubmit={handleReject} className="space-y-4">
            <p className="text-sm text-slate-600">
              Provide a clear reason for rejecting <b>{provider.name}</b>.
            </p>
            <textarea
              required
              rows={4}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g. Uploaded ID document is expired or blurry."
              className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand"
            />
            <div className="flex justify-end gap-2">
              <Button variant="light" type="button" onClick={() => setRejectOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={actionBusy || !rejectReason.trim()}>
                {actionBusy ? 'Rejecting...' : 'Confirm Reject'}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Document Preview Modal */}
      {viewDoc && (
        <Modal title={viewDoc.type} onClose={() => setViewDoc(null)}>
          <div className="space-y-3">
            {viewDoc.url ? (
              viewDoc.fileType === 'pdf' ? (
                <iframe
                  src={viewDoc.url}
                  title={viewDoc.type}
                  className="h-96 w-full rounded-xl border border-slate-200"
                />
              ) : (
                <img
                  src={viewDoc.url}
                  alt={viewDoc.type}
                  className="max-h-96 w-full rounded-xl object-contain border border-slate-200 bg-slate-50"
                />
              )
            ) : (
              <p className="py-10 text-center text-sm text-slate-400">Preview unavailable.</p>
            )}
            {viewDoc.url && (
              <div className="flex justify-end">
                <a
                  href={viewDoc.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline"
                >
                  Open original file <ExternalLink size={13} />
                </a>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}

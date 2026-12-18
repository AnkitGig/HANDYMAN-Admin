import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, CalendarDays, Phone, Mail, MapPin, Star, CheckCircle2, XCircle, FileText,
  FileImage, Eye, BadgeCheck, Loader2, AlertCircle, ExternalLink,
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

const STATUS_TONE = { APPROVED: 'green', PENDING_REVIEW: 'yellow', REJECTED: 'red' };
const Empty = ({ children }) => <p className="py-10 text-center text-sm text-slate-400">{children}</p>;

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
  const [activeTab, setActiveTab] = useState('documents');

  const notify = (msg, tone = 'green') => {
    setToast({ msg, tone });
    setTimeout(() => setToast({ msg: '', tone: 'green' }), 3000);
  };

  const loadProvider = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setProvider(await api.getAdminProvider(id));
    } catch (err) {
      setError(err.message || 'Failed to load provider details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadProvider();
  }, [loadProvider]);

  const verify = async (payload, onDone, failMsg) => {
    if (!provider || actionBusy) return;
    setActionBusy(true);
    try {
      const updated = await api.verifyProvider(provider.id, payload);
      if (updated && updated.id) setProvider(updated);
      else await loadProvider();
      onDone();
    } catch (err) {
      notify(err.message || failMsg, 'red');
    } finally {
      setActionBusy(false);
    }
  };

  const handleApprove = () =>
    verify(
      { verificationStatus: 'APPROVED' },
      () => {
        setConfirmApprove(false);
        notify('Provider approved successfully');
      },
      'Failed to approve provider'
    );

  const handleReject = (e) => {
    e.preventDefault();
    if (!rejectReason.trim()) return;
    verify(
      { verificationStatus: 'REJECTED', rejectionReason: rejectReason.trim() },
      () => {
        setRejectOpen(false);
        setRejectReason('');
        notify('Provider rejected', 'red');
      },
      'Failed to reject provider'
    );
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
  const status = provider.verificationStatus;

  const contact = [
    [Phone, provider.phone],
    [Mail, provider.email],
    [MapPin, provider.location],
    [CalendarDays, provider.joined && `Joined ${provider.joined}`],
  ];

  const tabs = [
    ['documents', 'Documents', docs.length],
    ['experience', 'Experience', experience.length],
    ['certificates', 'Certifications', certificates.length],
  ];

  const docColumns = [
    {
      h: 'Document',
      r: (d) => (
        <div className="flex items-center gap-3">
          {d.fileType === 'pdf' ? (
            <FileText size={20} className="shrink-0 text-slate-400" />
          ) : (
            <FileImage size={20} className="shrink-0 text-slate-400" />
          )}
          <div className="min-w-0">
            <p className="font-semibold text-slate-900">{d.type}</p>
            <p className="max-w-[200px] truncate text-xs text-slate-500" title={d.name}>{d.name}</p>
            <p className="text-xs text-slate-400">{d.category}</p>
          </div>
        </div>
      ),
    },
    {
      h: 'Dates',
      r: (d) => (
        <div className="whitespace-nowrap text-xs text-slate-500">
          <p>Uploaded: {d.uploadDate || '—'}</p>
          <p className="mt-1">Valid until: {d.validUntil || '—'}</p>
        </div>
      ),
    },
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
        <button
          type="button"
          onClick={() => setViewDoc(d)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <Eye size={13} /> Preview
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6 pb-12">
      {toast.msg && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold shadow-lg ${toast.tone === 'red'
              ? 'border-red-200 bg-red-50 text-red-700'
              : 'border-emerald-200 bg-emerald-50 text-emerald-800'
            }`}
        >
          {toast.tone === 'red' ? <XCircle size={16} /> : <CheckCircle2 size={16} />}
          <span>{toast.msg}</span>
        </div>
      )}

      <PageHeader title="Provider details" sub="Review the profile and documents before verifying.">
        <button
          onClick={() => navigate('/providers')}
          className="btn-light inline-flex items-center gap-2 text-sm font-semibold"
        >
          <ArrowLeft size={16} /> Back to Providers
        </button>
      </PageHeader>

      <div className="grid items-start gap-6 lg:grid-cols-3">
        {/* Left: profile summary */}
        <div className="space-y-6">
          <Card className="p-5">
            <div className="flex items-center gap-4">
              <Avatar name={provider.name} src={provider.profilePhoto} size={56} />
              <div className="min-w-0">
                <h2 className="text-lg font-bold text-slate-900">{provider.name}</h2>
                <p className="text-sm text-slate-500">{provider.profession}</p>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-3">
              <Badge tone={STATUS_TONE[status] || 'gray'}>{status}</Badge>
              {provider.isOnline && <span className="text-xs font-semibold text-emerald-600">● Online</span>}
            </div>

            {status === 'REJECTED' && provider.rejectionReason && (
              <p className="mt-3 rounded-lg bg-red-50 p-3 text-xs text-red-700">
                <b>Rejection reason:</b> {provider.rejectionReason}
              </p>
            )}

            <div className="mt-4 flex flex-col gap-2">
              {status !== 'APPROVED' && (
                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={() => setConfirmApprove(true)}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  <BadgeCheck size={16} /> Approve provider
                </button>
              )}
              {status !== 'REJECTED' && (
                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={() => setRejectOpen(true)}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50 disabled:opacity-50"
                >
                  <XCircle size={16} /> Reject provider
                </button>
              )}
            </div>

            <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
              <div>
                <dt className="text-xs text-slate-500">Rating ({provider.reviews || 0} reviews)</dt>
                <dd className="mt-1 flex items-center gap-1 text-lg font-bold text-slate-900">
                  <Star size={16} className="fill-amber-400 text-amber-400" /> {provider.rating || 0}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Profile complete</dt>
                <dd className="mt-1 text-lg font-bold text-slate-900">{provider.completionPercent || 0}%</dd>
              </div>
            </dl>
          </Card>

          <Card className="p-5">
            <h3 className="text-sm font-bold text-slate-900">Contact</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
              {contact.map(([Icon, text], i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <Icon size={16} className="mt-0.5 shrink-0 text-slate-400" />
                  <span className="min-w-0 break-words">{text || '—'}</span>
                </li>
              ))}
            </ul>
            {provider.bio && (
              <p className="mt-4 border-t border-slate-100 pt-4 text-sm leading-relaxed text-slate-600">
                {provider.bio}
              </p>
            )}
            <p className="mt-4 break-all text-[11px] text-slate-400">
              Profile ID: {provider.recordId || provider.id}
              {provider.userId && <><br />User ID: {provider.userId}</>}
            </p>
          </Card>
        </div>

        {/* Right: documents, experience, certificates */}
        <Card className="overflow-hidden lg:col-span-2">
          <div className="flex gap-6 overflow-x-auto border-b border-slate-100 px-6 pt-4">
            {tabs.map(([key, label, count]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={`whitespace-nowrap border-b-2 pb-3 text-sm font-bold ${activeTab === key
                    ? 'border-brand text-brand'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
              >
                {label} ({count})
              </button>
            ))}
          </div>

          <div className="p-4 sm:p-6">
            {activeTab === 'documents' && (
              <div className="overflow-x-auto">
                <Table columns={docColumns} rows={docs} empty={<Empty>No documents uploaded yet.</Empty>} />
              </div>
            )}

            {activeTab === 'experience' &&
              (experience.length === 0 ? (
                <Empty>No work experience added yet.</Empty>
              ) : (
                <div className="divide-y divide-slate-100">
                  {experience.map((exp, i) => (
                    <div key={i} className="py-4 first:pt-0 last:pb-0">
                      <h4 className="font-bold text-slate-900">{exp.role}</h4>
                      <p className="text-xs text-slate-500">{exp.company}, {exp.from} to {exp.to}</p>
                      {exp.description && <p className="mt-2 text-sm text-slate-600">{exp.description}</p>}
                    </div>
                  ))}
                </div>
              ))}

            {activeTab === 'certificates' &&
              (certificates.length === 0 ? (
                <Empty>No certifications listed yet.</Empty>
              ) : (
                <div className="divide-y divide-slate-100">
                  {certificates.map((cert, i) => (
                    <div key={i} className="flex items-center justify-between gap-3 py-4 first:pt-0 last:pb-0">
                      <div>
                        <h4 className="font-bold text-slate-900">{cert.title}</h4>
                        <p className="text-xs text-slate-500">{cert.issuer}, {cert.year}</p>
                      </div>
                      <Badge tone={cert.verified ? 'green' : 'yellow'}>
                        {cert.verified ? 'Verified' : 'Pending'}
                      </Badge>
                    </div>
                  ))}
                </div>
              ))}
          </div>
        </Card>
      </div>

      {confirmApprove && (
        <ConfirmDialog
          message={`Approve provider "${provider.name}" so they can receive booking assignments?`}
          busy={actionBusy}
          onCancel={() => setConfirmApprove(false)}
          onConfirm={handleApprove}
        />
      )}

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

      {viewDoc && (
        <Modal title={viewDoc.type} onClose={() => setViewDoc(null)}>
          {!viewDoc.url ? (
            <Empty>Preview unavailable.</Empty>
          ) : (
            <div className="space-y-3">
              {viewDoc.fileType === 'pdf' ? (
                <iframe src={viewDoc.url} title={viewDoc.type} className="h-96 w-full rounded-xl border border-slate-200" />
              ) : (
                <img src={viewDoc.url} alt={viewDoc.type} className="max-h-96 w-full rounded-xl object-contain bg-slate-50" />
              )}
              <a
                href={viewDoc.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-end gap-1.5 text-xs font-semibold text-brand hover:underline"
              >
                Open original file <ExternalLink size={13} />
              </a>
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}
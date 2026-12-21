import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  Phone,
  Mail,
  MapPin,
  Globe,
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
  UserCheck,
  Hash,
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
const TAB_BASE = 'flex items-center gap-2 pb-3.5 text-sm font-bold border-b-2 transition';
const TAB_ON = 'border-brand text-brand';
const TAB_OFF = 'border-transparent text-slate-500 hover:text-slate-800';

export default function CompanyDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [actionBusy, setActionBusy] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [viewDoc, setViewDoc] = useState(null);
  const [confirmApprove, setConfirmApprove] = useState(false);
  const [toast, setToast] = useState({ msg: '', tone: 'green' });
  const [activeTab, setActiveTab] = useState('documents'); // 'documents' | 'projects' | 'certificates'

  const notify = (msg, tone = 'green') => {
    setToast({ msg, tone });
    setTimeout(() => setToast({ msg: '', tone: 'green' }), 3000);
  };

  const loadCompany = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getAdminCompany(id);
      setCompany(data);
    } catch (err) {
      setError(err.message || 'Failed to load company details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadCompany();
  }, [loadCompany]);

  const handleApprove = async () => {
    if (!company || actionBusy) return;
    setActionBusy(true);
    try {
      const updated = await api.verifyCompany(company.id, {
        verificationStatus: 'APPROVED',
      });
      if (updated && updated.id) {
        setCompany(updated);
      } else {
        await loadCompany();
      }
      setConfirmApprove(false);
      notify('Company approved successfully', 'green');
    } catch (err) {
      notify(err.message || 'Failed to approve company', 'red');
    } finally {
      setActionBusy(false);
    }
  };

  const handleReject = async (e) => {
    e.preventDefault();
    if (!company || !rejectReason.trim() || actionBusy) return;
    setActionBusy(true);
    try {
      const updated = await api.verifyCompany(company.id, {
        verificationStatus: 'REJECTED',
        rejectionReason: rejectReason.trim(),
      });
      if (updated && updated.id) {
        setCompany(updated);
      } else {
        await loadCompany();
      }
      setRejectOpen(false);
      setRejectReason('');
      notify('Company rejected', 'red');
    } catch (err) {
      notify(err.message || 'Failed to reject company', 'red');
    } finally {
      setActionBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-slate-500">
        <Loader2 size={28} className="animate-spin text-brand" />
        <p className="mt-3 text-sm font-medium">Loading company details...</p>
      </div>
    );
  }

  if (error || !company) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <AlertCircle size={32} className="text-red-400" />
        <h2 className="mt-3 text-xl font-bold text-slate-800">Company Not Found</h2>
        <p className="mt-1.5 text-sm text-slate-500">{error || 'Unable to load this company.'}</p>
        <Button className="mt-5" onClick={() => navigate('/companies')}>
          ← Back to Companies
        </Button>
      </div>
    );
  }

  const docs = company.documents || [];
  const projects = company.projects || [];
  const certificates = company.certifications || [];
  const status = company.verificationStatus;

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

      <PageHeader title="Company details" sub="Review the company profile, licenses, and projects before verifying.">
        <button
          onClick={() => navigate('/companies')}
          className="btn-light inline-flex items-center gap-2 text-sm font-semibold"
        >
          <ArrowLeft size={16} /> Back to Companies
        </button>
      </PageHeader>

      <div className="grid items-start gap-6 lg:grid-cols-3">
        {/* Left: profile summary */}
        <div className="space-y-6">
          <Card className="p-5">
            <div className="flex items-center gap-4">
              <Avatar name={company.companyName} src={company.profilePhoto} size={56} />
              <div className="min-w-0">
                <h2 className="text-lg font-bold text-slate-900">{company.companyName}</h2>
                <p className="text-sm text-slate-500 flex items-center gap-1.5">
                  <UserCheck size={14} className="shrink-0 text-slate-400" />
                  <span className="truncate">{company.authorizedPersonName}</span>
                </p>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Badge tone={STATUS_TONE[status] || 'gray'}>{company.status}</Badge>
              {company.establishedYear && (
                <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                  Est. {company.establishedYear}
                </span>
              )}
            </div>

            {status === 'REJECTED' && company.rejectionReason && (
              <p className="mt-3 rounded-lg bg-red-50 p-3 text-xs text-red-700">
                <b>Rejection reason:</b> {company.rejectionReason}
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
                  <BadgeCheck size={16} /> Approve company
                </button>
              )}
              {status !== 'REJECTED' && (
                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={() => setRejectOpen(true)}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50 disabled:opacity-50"
                >
                  <XCircle size={16} /> Reject company
                </button>
              )}
            </div>

            <dl className="mt-5 space-y-3 border-t border-slate-100 pt-4 text-sm text-slate-600">
              {company.registrationNumber && (
                <div className="flex items-center gap-2.5">
                  <Hash size={15} className="shrink-0 text-slate-400" />
                  <span className="font-mono text-xs">CR: {company.registrationNumber}</span>
                </div>
              )}
              <div className="flex items-center gap-2.5">
                <Phone size={15} className="shrink-0 text-slate-400" />
                <span>{company.phone}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail size={15} className="shrink-0 text-slate-400" />
                <span className="truncate">{company.email}</span>
              </div>
              {company.website && (
                <div className="flex items-center gap-2.5">
                  <Globe size={15} className="shrink-0 text-slate-400" />
                  <a
                    href={company.website}
                    target="_blank"
                    rel="noreferrer"
                    className="truncate text-brand hover:underline"
                  >
                    {company.website}
                  </a>
                </div>
              )}
              <div className="flex items-start gap-2.5">
                <MapPin size={15} className="mt-0.5 shrink-0 text-slate-400" />
                <span>{company.location}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CalendarDays size={15} className="shrink-0 text-slate-400" />
                <span>Joined {company.joined}</span>
              </div>
            </dl>
          </Card>

          {company.bio && (
            <Card className="p-5">
              <h3 className="text-sm font-bold text-slate-900">About Company</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{company.bio}</p>
            </Card>
          )}

          {(company.categories?.length > 0 || company.specializations?.length > 0) && (
            <Card className="p-5 space-y-4">
              {company.categories?.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Categories
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {company.categories.map((cat) => (
                      <span
                        key={cat}
                        className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700"
                      >
                        {cat}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {company.specializations?.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Specializations
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {company.specializations.map((sp) => (
                      <span
                        key={sp}
                        className="rounded-md bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand"
                      >
                        {sp}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          )}
        </div>

        {/* Right: Documents / Projects / Certifications */}
        <div className="lg:col-span-2">
          <Card className="overflow-hidden">
            <div className="flex flex-wrap items-center gap-6 border-b border-slate-100 px-6 pt-4 bg-slate-50/40">
              <button
                onClick={() => setActiveTab('documents')}
                className={`${TAB_BASE} ${activeTab === 'documents' ? TAB_ON : TAB_OFF}`}
              >
                <ShieldCheck size={16} /> Documents ({docs.length})
              </button>
              <button
                onClick={() => setActiveTab('projects')}
                className={`${TAB_BASE} ${activeTab === 'projects' ? TAB_ON : TAB_OFF}`}
              >
                <Briefcase size={16} /> Projects ({projects.length})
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

              {activeTab === 'projects' &&
                (projects.length === 0 ? (
                  <p className="py-10 text-center text-sm text-slate-400">No projects listed yet.</p>
                ) : (
                  <div className="space-y-4">
                    {projects.map((proj, i) => (
                      <div key={i} className="rounded-xl border border-slate-100 bg-slate-50/60 p-4">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <h4 className="font-bold text-slate-900">{proj.title}</h4>
                          <span className="rounded bg-white border border-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-600">
                            {proj.completedYear}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs font-semibold text-brand">{proj.clientName}</p>
                        {proj.description && (
                          <p className="mt-2 text-sm text-slate-600">{proj.description}</p>
                        )}
                        {proj.proofOfWork?.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {proj.proofOfWork.map((url, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => setViewDoc({ type: `${proj.title} (Proof ${idx + 1})`, url, fileType: 'image' })}
                                className="h-16 w-16 overflow-hidden rounded-lg border border-slate-200 bg-white hover:border-brand transition"
                              >
                                <img src={url} alt="Proof of work" className="h-full w-full object-cover" />
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ))}

              {activeTab === 'certificates' &&
                (certificates.length === 0 ? (
                  <p className="py-10 text-center text-sm text-slate-400">No certifications listed yet.</p>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {certificates.map((cert, i) => (
                      <div
                        key={i}
                        className="rounded-xl border border-slate-100 bg-slate-50/60 p-4 flex items-start justify-between gap-3"
                      >
                        <div>
                          <h4 className="font-bold text-slate-900">{cert.title}</h4>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {cert.issuer} • {cert.year}
                          </p>
                          {cert.file && (
                            <button
                              type="button"
                              onClick={() => setViewDoc({ type: cert.title, url: cert.file, fileType: /\.pdf(\?|$)/i.test(cert.file) ? 'pdf' : 'image' })}
                              className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
                            >
                              <Eye size={12} /> View Certificate
                            </button>
                          )}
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
      </div>

      {confirmApprove && (
        <ConfirmDialog
          message={`Approve company "${company.companyName}" so they can receive booking assignments?`}
          busy={actionBusy}
          onCancel={() => setConfirmApprove(false)}
          onConfirm={handleApprove}
        />
      )}

      {rejectOpen && (
        <Modal title="Reject Company Profile" onClose={() => setRejectOpen(false)}>
          <form onSubmit={handleReject} className="space-y-4">
            <p className="text-sm text-slate-600">
              Provide a clear reason for rejecting <b>{company.companyName}</b>.
            </p>
            <textarea
              required
              rows={4}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g. Trade license document is expired or unclear."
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

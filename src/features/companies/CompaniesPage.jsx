import { Building2, CheckCircle2, Clock, Ban, Layers, MapPin, Tag, Phone, UserCheck } from 'lucide-react';
import { ListPage, RowActions } from '../../components/common/ListPage';
import { Avatar } from '../../components/ui/Avatar';
import { Badge } from '../../components/ui/Badge';
import { ROUTES } from '../../constants/routes';

const STATUS_TONE = { APPROVED: 'green', PENDING_REVIEW: 'yellow', REJECTED: 'red' };

const shortId = (label) => (label.length > 12 ? `${label.slice(0, 6)}…${label.slice(-4)}` : label);
const countBy = (rows, ...statuses) =>
  String(rows.filter((r) => statuses.includes(r.verificationStatus)).length);

export default function CompaniesPage() {
  return (
    <ListPage
      title="Companies"
      sub="Manage, verify, and monitor all registered service companies."
      noun="companies"
      file="companies"
      resource="companies"
      detailPath={ROUTES.COMPANY_DETAIL}
      searchPh="Search by company name, authorized person, registration no., phone, or location..."
      searchKeys={[
        'companyName',
        'authorizedPersonName',
        'registrationNumber',
        'service',
        'phone',
        'location',
        'id',
        'verificationStatus',
      ]}
      tabs={['Active', 'Pending', 'Draft', 'Rejected']}
      filters={[
        { key: 'service', label: 'All Categories', icon: Layers },
        { key: 'location', label: 'All Locations', icon: MapPin },
        { key: 'status', label: 'All Status', icon: Tag },
      ]}
      stats={(rows) => [
        { icon: Building2, label: 'Total Companies', value: String(rows.length), change: '', tint: 'blue' },
        { icon: CheckCircle2, label: 'Approved', value: countBy(rows, 'APPROVED'), change: '', tint: 'green' },
        { icon: Clock, label: 'Pending Review', value: countBy(rows, 'PENDING_REVIEW'), change: '', tint: 'purple' },
        { icon: Ban, label: 'Rejected / Draft', value: countBy(rows, 'REJECTED', 'DRAFT'), change: '', tint: 'red' },
      ]}
      columns={[
        {
          h: 'Company',
          r: (r) => {
            const id = String(r.id || '');
            return (
              <div className="flex items-center gap-3 whitespace-nowrap">
                <Avatar name={r.companyName} src={r.profilePhoto} size={40} />
                <div>
                  <p className="font-semibold text-slate-900">{r.companyName}</p>
                  <p className="font-mono text-xs text-slate-400" title={id}>
                    {shortId(id)}
                  </p>
                </div>
              </div>
            );
          },
        },
        {
          h: 'Authorized Person',
          r: (r) => (
            <div className="text-xs">
              <p className="flex items-center gap-1.5 font-semibold text-slate-800">
                <UserCheck size={13} className="shrink-0 text-slate-400" />
                {r.authorizedPersonName}
              </p>
              <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                {r.registrationNumber || '—'}
              </p>
            </div>
          ),
        },
        {
          h: 'Category',
          r: (r) => (
            <div>
              <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                {r.service}
              </span>
              {r.categories?.length > 1 && (
                <span className="ml-1.5 text-[11px] text-slate-400">
                  +{r.categories.length - 1} more
                </span>
              )}
            </div>
          ),
        },
        {
          h: 'Contact',
          r: (r) => (
            <div className="space-y-1 text-xs text-slate-600">
              <p className="flex items-center gap-1.5 whitespace-nowrap">
                <Phone size={13} className="shrink-0 text-slate-400" /> {r.phone || '—'}
              </p>
              <p className="flex items-center gap-1.5">
                <MapPin size={13} className="shrink-0 text-slate-400" />
                <span className="max-w-[180px] truncate" title={r.location}>
                  {r.location || '—'}
                </span>
              </p>
            </div>
          ),
        },
        {
          h: 'Status',
          r: (r) => <Badge tone={STATUS_TONE[r.verificationStatus] || 'gray'}>{r.status}</Badge>,
        },
        {
          h: 'Actions',
          r: (r, c) => <RowActions r={r} ctx={c} edit={false} del={false} />,
        },
      ]}
    />
  );
}

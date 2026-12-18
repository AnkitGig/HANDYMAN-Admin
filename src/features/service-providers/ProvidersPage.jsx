import { Users, CheckCircle2, Clock, Ban, Star, MapPin, Layers, Tag, Phone } from 'lucide-react';
import { ListPage, RowActions } from '../../components/common/ListPage';
import { Avatar } from '../../components/ui/Avatar';
import { Badge } from '../../components/ui/Badge';
import { ROUTES } from '../../constants/routes';

const STATUS_TONE = { APPROVED: 'green', PENDING_REVIEW: 'yellow', REJECTED: 'red' };

const shortId = (label) => (label.length > 12 ? `${label.slice(0, 6)}…${label.slice(-4)}` : label);
const countBy = (rows, ...statuses) =>
  String(rows.filter((r) => statuses.includes(r.verificationStatus)).length);

export default function Providers() {
  return (
    <ListPage
      title="Service Providers"
      sub="Manage, verify, and monitor all service providers and technicians."
      noun="providers"
      file="providers"
      resource="providers"
      detailPath={ROUTES.PROVIDER_DETAIL}
      searchPh="Search by provider name, profession, phone, or location..."
      searchKeys={['name', 'profession', 'service', 'phone', 'location', 'id', 'verificationStatus']}
      tabs={['Active', 'Pending', 'Draft', 'Rejected']}
      filters={[
        { key: 'service', label: 'All Categories', icon: Layers },
        { key: 'location', label: 'All Locations', icon: MapPin },
        { key: 'status', label: 'All Status', icon: Tag },
      ]}
      stats={(rows) => [
        { icon: Users, label: 'Total Providers', value: String(rows.length), change: '', tint: 'blue' },
        { icon: CheckCircle2, label: 'Approved', value: countBy(rows, 'APPROVED'), change: '', tint: 'green' },
        { icon: Clock, label: 'Pending Review', value: countBy(rows, 'PENDING_REVIEW'), change: '', tint: 'purple' },
        { icon: Ban, label: 'Rejected / Draft', value: countBy(rows, 'REJECTED', 'DRAFT'), change: '', tint: 'red' },
      ]}
      columns={[
        {
          h: 'Provider',
          r: (r) => {
            const id = String(r.id || '');
            return (
              <div className="flex items-center gap-3 whitespace-nowrap">
                <Avatar name={r.name} src={r.profilePhoto} size={40} />
                <div>
                  <p className="flex items-center gap-1.5 font-semibold text-slate-900">
                    {r.name}
                    {r.isOnline && <span title="Online" className="h-2 w-2 rounded-full bg-emerald-500" />}
                  </p>
                  <p className="font-mono text-xs text-slate-400" title={id}>{shortId(id)}</p>
                </div>
              </div>
            );
          },
        },
        {
          h: 'Profession',
          r: (r) => (
            <div>
              <p className="font-semibold text-slate-800">{r.profession || r.business || '—'}</p>
              <p className="mt-0.5 text-xs text-slate-500">{r.service}</p>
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
                <span className="max-w-[180px] truncate" title={r.location}>{r.location || '—'}</span>
              </p>
            </div>
          ),
        },
        {
          h: 'Rating',
          r: (r) =>
            Number(r.reviews) > 0 ? (
              <span className="flex items-center gap-1 whitespace-nowrap text-sm">
                <Star size={14} className="fill-amber-400 text-amber-400" />
                <b>{r.rating}</b>
                <span className="text-xs text-slate-500">({r.reviews})</span>
              </span>
            ) : (
              <span className="whitespace-nowrap text-xs text-slate-400">No reviews yet</span>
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
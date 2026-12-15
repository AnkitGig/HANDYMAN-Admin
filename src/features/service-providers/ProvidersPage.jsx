import { Users, CheckCircle2, Clock, Ban, Star, MapPin, Layers, Tag } from 'lucide-react';
import { ListPage, RowActions } from '../../components/common/ListPage';
import { Avatar } from '../../components/ui/Avatar';
import { Badge } from '../../components/ui/Badge';
import { ROUTES } from '../../constants/routes';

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
        { icon: CheckCircle2, label: 'Approved', value: String(rows.filter((r) => r.verificationStatus === 'APPROVED').length), change: '', tint: 'green' },
        { icon: Clock, label: 'Pending Review', value: String(rows.filter((r) => r.verificationStatus === 'PENDING_REVIEW').length), change: '', tint: 'purple' },
        { icon: Ban, label: 'Rejected / Draft', value: String(rows.filter((r) => r.verificationStatus === 'REJECTED' || r.verificationStatus === 'DRAFT').length), change: '', tint: 'red' },
      ]}
      columns={[
        {
          h: '#',
          r: (r) => {
            const label = String(r.id || '');
            const short = label.length > 12 ? `${label.slice(0, 6)}…${label.slice(-4)}` : label;
            return <b className="font-mono text-xs text-slate-800" title={label}>{short}</b>;
          },
        },
        {
          h: 'Technician',
          r: (r) => (
            <span className="flex items-center gap-3">
              <Avatar name={r.name} size={40} />
              <span className="leading-tight">
                <span className="flex items-center gap-1.5">
                  <b className="text-slate-900">{r.name}</b>
                  {r.isOnline && (
                    <span
                      title="Online"
                      className="h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-emerald-100"
                    />
                  )}
                </span>
                <span className="flex items-center gap-1 text-xs text-slate-500">
                  <Star size={12} className="fill-amber-400 text-amber-400" />
                  {r.rating} ({r.reviews} reviews)
                </span>
              </span>
            </span>
          ),
        },
        {
          h: 'Profession / Trade',
          r: (r) => <span className="font-semibold text-slate-800">{r.profession || r.business}</span>,
        },
        {
          h: 'Category',
          r: (r) => (
            <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
              {r.service}
            </span>
          ),
        },
        {
          h: 'Phone',
          r: (r) => <span className="text-xs font-medium text-slate-600">{r.phone}</span>,
        },
        {
          h: 'Location',
          r: (r) => (
            <span className="flex items-center gap-1.5 text-xs text-slate-600">
              <MapPin size={13} className="text-slate-400 shrink-0" />
              <span className="max-w-[140px] truncate" title={r.location}>{r.location}</span>
            </span>
          ),
        },
        {
          h: 'Status',
          r: (r) => (
            <Badge
              tone={
                r.verificationStatus === 'APPROVED'
                  ? 'green'
                  : r.verificationStatus === 'PENDING_REVIEW'
                  ? 'yellow'
                  : r.verificationStatus === 'REJECTED'
                  ? 'red'
                  : 'gray'
              }
            >
              {r.status}
            </Badge>
          ),
        },
        {
          h: 'Actions',
          r: (r, c) => <RowActions r={r} ctx={c} edit={false} del={false} />,
        },
      ]}
    />
  );
}

import { Users, UserCheck, ShieldCheck, Ban, MapPin, Tag, Phone, Mail, Briefcase } from 'lucide-react';
import { ListPage, RowActions } from '../../components/common/ListPage';
import { Avatar } from '../../components/ui/Avatar';
import { Badge } from '../../components/ui/Badge';
import { ROUTES } from '../../constants/routes';

const STATUS_TONE = {
  ACTIVE: 'green',
  PENDING: 'yellow',
  INACTIVE: 'gray',
  BLOCKED: 'red',
  SUSPENDED: 'red',
};

const shortId = (label) => (label.length > 12 ? `${label.slice(0, 6)}…${label.slice(-4)}` : label);
const countBy = (rows, ...statuses) =>
  String(rows.filter((r) => statuses.includes(r.rawStatus)).length);

export default function Customers() {
  return (
    <ListPage
      title="Customers"
      sub="Manage all registered customers on the platform."
      noun="customers"
      file="customers"
      resource="customers"
      detailPath={ROUTES.CUSTOMER_DETAIL}
      searchPh="Search by name, phone, email, or location..."
      searchKeys={['name', 'phone', 'email', 'location', 'id']}
      tabs={['Active', 'Inactive', 'Blocked']}
      filters={[
        { key: 'location', label: 'All Locations', icon: MapPin },
        { key: 'status', label: 'All Status', icon: Tag },
      ]}
      stats={(rows) => [
        { icon: Users, label: 'Total Customers', value: String(rows.length), change: '', tint: 'red' },
        { icon: UserCheck, label: 'Active Customers', value: countBy(rows, 'ACTIVE'), change: '', tint: 'green' },
        {
          icon: ShieldCheck,
          label: 'Email Verified',
          value: String(rows.filter((r) => r.isEmailVerified).length),
          change: '',
          tint: 'blue',
        },
        {
          icon: Ban,
          label: 'Blocked / Inactive',
          value: countBy(rows, 'BLOCKED', 'INACTIVE', 'SUSPENDED'),
          change: '',
          tint: 'purple',
        },
      ]}
      columns={[
        {
          h: 'Customer',
          r: (r) => {
            const id = String(r.id || '');
            return (
              <div className="flex items-center gap-3 whitespace-nowrap">
                <Avatar name={r.name} src={r.profilePhoto} size={40} />
                <div>
                  <p className="font-semibold text-slate-900">{r.name}</p>
                  <p className="font-mono text-xs text-slate-400" title={id}>
                    {shortId(id)}
                  </p>
                </div>
              </div>
            );
          },
        },
        {
          h: 'Contact',
          r: (r) => (
            <div className="space-y-1 text-xs text-slate-600">
              <p className="flex items-center gap-1.5 whitespace-nowrap">
                <Phone size={13} className="shrink-0 text-slate-400" /> {r.phone}
              </p>
              <p className="flex items-center gap-1.5">
                <Mail size={13} className="shrink-0 text-slate-400" />
                <span className="max-w-[190px] truncate" title={r.email}>
                  {r.email}
                </span>
              </p>
            </div>
          ),
        },
        {
          h: 'Location',
          r: (r) => (
            <span className="flex items-center gap-1.5 text-xs text-slate-600">
              <MapPin size={13} className="shrink-0 text-slate-400" />
              <span className="max-w-[160px] truncate" title={r.location}>
                {r.location}
              </span>
            </span>
          ),
        },
        {
          h: 'Bookings',
          r: (r) => (
            <div className="whitespace-nowrap text-xs">
              <p className="flex items-center gap-1 font-semibold text-slate-800">
                <Briefcase size={13} className="text-slate-400" /> {r.totalBookings} Total
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                N: {r.normalCount} • E: {r.emergencyCount} • C: {r.customCount}
              </p>
            </div>
          ),
        },
        { h: 'Joined On', r: (r) => <span className="whitespace-nowrap text-xs text-slate-600">{r.joined}</span> },
        {
          h: 'Status',
          r: (r) => <Badge tone={STATUS_TONE[r.rawStatus] || 'gray'}>{r.status}</Badge>,
        },
        {
          h: 'Actions',
          r: (r, c) => <RowActions r={r} ctx={c} edit={false} del={false} />,
        },
      ]}
    />
  );
}

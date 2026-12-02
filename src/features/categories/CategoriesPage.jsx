import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutGrid, CheckCircle2, Ban, Layers, Tag, Home, Plus } from 'lucide-react';
import { ROUTES } from '../../constants/routes';
import { api } from '../../services/api';
import { ListPage, RowActions } from '../../components/common/ListPage';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';

const isImageUrl = (v) => typeof v === 'string' && /^(https?:\/\/|\/|data:image\/)/i.test(v);

function Ico({ k, alt = '' }) {
  const [imgErr, setImgErr] = useState(false);
  if (isImageUrl(k) && !imgErr) {
    return (
      <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-100">
        <img src={k} alt={alt} className="h-full w-full object-cover" onError={() => setImgErr(true)} />
      </span>
    );
  }
  return (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand">
      <Home size={20} />
    </span>
  );
}

export default function Categories() {
  const navigate = useNavigate();

  return (
    <ListPage
      title="Service Categories"
      sub="Create and manage service categories and their details."
      noun="categories"
      file="categories"
      resource="categories"
      detailPath={ROUTES.CATEGORY_DETAIL}
      editPath={ROUTES.CATEGORY_EDIT}
      onRemove={(id) => api.deleteCategory(id)}
      searchPh="Search by category name..."
      searchKeys={['name', 'slug']}
      tabs={['Active', 'Inactive']}
      headerExtra={<Button onClick={() => navigate(ROUTES.CATEGORY_NEW)}><Plus size={16} />Add Category</Button>}
      filters={[{ key: 'status', label: 'All Status', icon: Tag, options: ['Active', 'Inactive'] }]}
      stats={(rows) => {
        const total = rows.length;
        const active = rows.filter((r) => r.status === 'Active').length;
        const inactive = rows.filter((r) => r.status === 'Inactive').length;
        const totalServices = rows.reduce((sum, r) => sum + (Number(r.services) || 0), 0);
        return [
          { icon: LayoutGrid, label: 'Total Categories', value: String(total), change: '+12.0%', tint: 'red' },
          { icon: CheckCircle2, label: 'Active', value: String(active), change: '+13.0%', tint: 'green' },
          { icon: Ban, label: 'Inactive', value: String(inactive), change: '-33.3%', tint: 'purple' },
          { icon: Layers, label: 'Total Services', value: String(totalServices), change: '+18.3%', tint: 'blue' },
        ];
      }}
      columns={[
        { h: '#', r: (r) => <b>{r.order ?? r.id}</b> },
        {
          h: 'Category',
          r: (r) => (
            <span className="flex items-center gap-3">
              <Ico k={r.icon} alt={r.name} />
              <span className="font-semibold text-slate-900">{r.name}</span>
              {r.isPopular && (
                <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                  Popular
                </span>
              )}
            </span>
          ),
        },
        { h: 'Total Services', r: (r) => r.services },
        { h: 'Status', r: (r) => <Badge>{r.status}</Badge> },
        { h: 'Created On', r: (r) => r.created },
        { h: 'Actions', r: (r, c) => <RowActions r={r} ctx={c} /> },
      ]}
    />
  );
}

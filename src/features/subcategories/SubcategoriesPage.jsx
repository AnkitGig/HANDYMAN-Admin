import { useNavigate } from 'react-router-dom';
import { Layers, CheckCircle2, Ban, Star, Tag, Plus } from 'lucide-react';
import { ROUTES } from '../../constants/routes';
import { api } from '../../services/api';
import { ListPage, RowActions } from '../../components/common/ListPage';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { ImageThumb } from '../../components/ui/ImageThumb';
import { formatCurrency } from '../../utils/formatCurrency';

export default function SubcategoriesPage() {
  const navigate = useNavigate();

  return (
    <ListPage
      title="Subcategories"
      sub="Create and manage service subcategories under each category."
      noun="subcategories"
      file="subcategories"
      resource="subcategories"
      detailPath={ROUTES.SUBCATEGORY_DETAIL}
      editPath={ROUTES.SUBCATEGORY_EDIT}
      onRemove={(id) => api.deleteSubcategory(id)}
      searchPh="Search by subcategory, slug, or category..."
      searchKeys={['name', 'slug', 'categoryName']}
      tabs={['Active', 'Inactive']}
      headerExtra={<Button onClick={() => navigate(ROUTES.SUBCATEGORY_NEW)}><Plus size={16} />Add Subcategory</Button>}
      filters={[
        { key: 'categoryName', label: 'All Categories', icon: Layers },
        { key: 'status', label: 'All Status', icon: Tag, options: ['Active', 'Inactive'] },
      ]}
      stats={(rows) => {
        const total = rows.length;
        const active = rows.filter((r) => r.status === 'Active').length;
        const inactive = rows.filter((r) => r.status === 'Inactive').length;
        const popular = rows.filter((r) => r.isPopular).length;
        return [
          { icon: Layers, label: 'Total Subcategories', value: String(total), change: '+10.0%', tint: 'red' },
          { icon: CheckCircle2, label: 'Active', value: String(active), change: '+12.0%', tint: 'green' },
          { icon: Ban, label: 'Inactive', value: String(inactive), change: '0.0%', tint: 'purple' },
          { icon: Star, label: 'Popular', value: String(popular), change: '+8.0%', tint: 'blue' },
        ];
      }}
      columns={[
        { h: '#', r: (r) => <b>{r.order ?? r.id}</b> },
        {
          h: 'Subcategory',
          r: (r) => (
            <span className="flex items-center gap-3">
              <ImageThumb src={r.image} alt={r.name} fallback={Layers} />
              <span className="font-semibold text-slate-900">{r.name}</span>
              {r.isPopular && <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">Popular</span>}
            </span>
          ),
        },
        { h: 'Category', r: (r) => <span className="font-medium text-slate-700">{r.categoryName}</span> },
        { h: 'Slug', r: (r) => <span className="text-xs text-slate-500">{r.slug}</span> },
        { h: 'Price', r: (r) => <b className="whitespace-nowrap text-slate-800">{formatCurrency(r.price ?? 0)}</b> },
        { h: 'Status', r: (r) => <Badge>{r.status}</Badge> },
        { h: 'Created On', r: (r) => r.created },
        { h: 'Actions', r: (r, c) => <RowActions r={r} ctx={c} /> },
      ]}
    />
  );
}

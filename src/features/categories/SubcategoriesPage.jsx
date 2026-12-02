import { useState } from 'react';
import { Layers, CheckCircle2, Ban, Star, Tag, Plus, Save, Trash2 } from 'lucide-react';
import { ListPage, RowActions } from '../../components/common/ListPage';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import AddSubcategoryModal from './AddSubcategoryModal';

function Panel({ row, ctx }) {
  const [f, setF] = useState(row);
  const set = (p) => setF({ ...f, ...p });
  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
        <p><span className="font-semibold text-slate-800">Category:</span> {f.categoryName}</p>
        <p className="mt-1"><span className="font-semibold text-slate-800">Slug:</span> {f.slug}</p>
        <p className="mt-1"><span className="font-semibold text-slate-800">Order:</span> {f.order ?? '—'}</p>
      </div>
      <label className="block text-sm font-bold">Subcategory Name *<input className="field mt-1.5 font-normal" value={f.name} onChange={(e) => set({ name: e.target.value })} /></label>
      <label className="block text-sm font-bold">Description<textarea rows={3} className="field mt-1.5 font-normal" value={f.description || ''} onChange={(e) => set({ description: e.target.value })} /></label>
      <div><p className="mb-2 text-sm font-bold">Status</p>
        <button onClick={() => set({ status: f.status === 'Active' ? 'Inactive' : 'Active' })} className="flex items-center gap-3 text-sm font-medium">
          <span className={`relative h-6 w-11 rounded-full transition ${f.status === 'Active' ? 'bg-green-500' : 'bg-slate-300'}`}>
            <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${f.status === 'Active' ? 'left-[22px]' : 'left-0.5'}`} /></span>{f.status}</button></div>
      <button className="btn-primary w-full" onClick={() => ctx.update(row.id, f)}><Save size={16} />Update Subcategory</button>
      <button className="btn-danger w-full" onClick={() => ctx.confirm('Delete this subcategory?', () => ctx.remove(row.id))}><Trash2 size={16} />Delete Subcategory</button>
    </div>
  );
}

export default function SubcategoriesPage() {
  const [addOpen, setAddOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <>
      <ListPage
        title="Subcategories"
        sub="Create and manage service subcategories under each category."
        noun="subcategories"
        file="subcategories"
        panelTitle="Subcategory Details"
        resource="subcategories"
        refreshKey={refreshKey}
        searchPh="Search by subcategory, slug, or category..."
        searchKeys={['name', 'slug', 'categoryName']}
        tabs={['Active', 'Inactive']}
        panel={Panel}
        headerExtra={<Button onClick={() => setAddOpen(true)}><Plus size={16} />Add Subcategory</Button>}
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
              <span className="flex items-center gap-2">
                <span className="font-semibold text-slate-900">{r.name}</span>
                {r.isPopular && <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">Popular</span>}
              </span>
            ),
          },
          { h: 'Category', r: (r) => <span className="font-medium text-slate-700">{r.categoryName}</span> },
          { h: 'Slug', r: (r) => <span className="text-xs text-slate-500">{r.slug}</span> },
          { h: 'Status', r: (r) => <Badge>{r.status}</Badge> },
          { h: 'Created On', r: (r) => r.created },
          { h: 'Actions', r: (r, c) => <RowActions r={r} ctx={c} /> },
        ]}
      />
      <AddSubcategoryModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onCreated={() => setRefreshKey((k) => k + 1)}
      />
    </>
  );
}

import { useEffect, useRef, useState } from 'react';
import { Layers, CheckCircle2, Ban, Star, Tag, Plus, Save, Trash2 } from 'lucide-react';
import { ROUTES } from '../../constants/routes';
import { api } from '../../services/api';
import { ListPage, RowActions } from '../../components/common/ListPage';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import AddSubcategoryModal from './AddSubcategoryModal';

function Panel({ row, ctx }) {
  const [f, setF] = useState(row);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(Boolean(row._id));
  const [fetchError, setFetchError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const dirtyRef = useRef(false);

  useEffect(() => {
    let active = true;
    api.getCategories()
      .then((list) => { if (active) setCategories(list); })
      .catch(() => {});
    if (!row._id) return () => { active = false; };
    setLoading(true);
    setFetchError('');
    api.getSubcategory(row._id)
      .then((fresh) => {
        if (active && !dirtyRef.current) setF(fresh);
      })
      .catch((err) => {
        if (active) setFetchError(err.message || 'Failed to load subcategory details');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [row._id]);

  const set = (p) => {
    dirtyRef.current = true;
    setF((prev) => ({ ...prev, ...p }));
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveError('');
    try {
      const updated = await ctx.update(row.id, f);
      if (updated) setF(updated);
    } catch (err) {
      setSaveError(err.message || 'Failed to update subcategory');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      {loading && <p className="text-center text-xs font-medium text-slate-400">Refreshing subcategory details…</p>}
      {fetchError && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600">{fetchError}</p>}
      <label className="block text-sm font-bold">
        Category *
        <select className="field mt-1.5 font-normal" value={f.categoryId || ''} onChange={(e) => set({ categoryId: e.target.value })}>
          <option value="">Select category</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </label>
      <label className="block text-sm font-bold">Subcategory Name *<input className="field mt-1.5 font-normal" value={f.name} onChange={(e) => set({ name: e.target.value })} /></label>
      <label className="block text-sm font-bold">Slug *<input className="field mt-1.5 font-normal" value={f.slug || ''} onChange={(e) => set({ slug: e.target.value })} /></label>
      <label className="block text-sm font-bold">Description<textarea rows={3} className="field mt-1.5 font-normal" value={f.description || ''} onChange={(e) => set({ description: e.target.value })} /></label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-sm font-bold">
          Order
          <input type="number" min={0} className="field mt-1.5 font-normal" value={f.order ?? 1} onChange={(e) => set({ order: e.target.value })} />
        </label>
        <div className="flex items-end pb-2">
          <label className="flex cursor-pointer items-center gap-2 text-sm font-bold text-slate-700">
            <input
              type="checkbox"
              checked={Boolean(f.isPopular)}
              onChange={(e) => set({ isPopular: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-brand focus:ring-brand"
            />
            Popular
          </label>
        </div>
      </div>
      <div><p className="mb-2 text-sm font-bold">Status</p>
        <button type="button" onClick={() => set({ status: f.status === 'Active' ? 'Inactive' : 'Active' })} className="flex items-center gap-3 text-sm font-medium">
          <span className={`relative h-6 w-11 rounded-full transition ${f.status === 'Active' ? 'bg-green-500' : 'bg-slate-300'}`}>
            <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${f.status === 'Active' ? 'left-[22px]' : 'left-0.5'}`} /></span>{f.status}</button></div>
      {saveError && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600">{saveError}</p>}
      <button className="btn-primary w-full" onClick={handleSave} disabled={saving}><Save size={16} />{saving ? 'Updating…' : 'Update Subcategory'}</button>
      <button className="btn-danger w-full" onClick={() => ctx.confirm('Delete this subcategory?', () => ctx.remove(row.id))} disabled={saving}><Trash2 size={16} />Delete Subcategory</button>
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
        panelTitle="Edit Subcategory"
        resource="subcategories"
        detailPath={ROUTES.SUBCATEGORY_DETAIL}
        refreshKey={refreshKey}
        onUpdate={(id, data) => api.updateSubcategory(id, data)}
        onRemove={(id) => api.deleteSubcategory(id)}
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

import { useEffect, useRef, useState } from 'react';
import { LayoutGrid, CheckCircle2, Ban, Layers, Tag, Home, Snowflake, Wrench, Zap, Tv, Hammer, PaintRoller, Car, Save, Trash2, Plus } from 'lucide-react';
import { formatDate } from '../../utils/formatDate';
import { ROUTES } from '../../constants/routes';
import { api } from '../../services/api';
import { ListPage, RowActions } from '../../components/common/ListPage';
import { Badge } from '../../components/ui/Badge';
import AddSubcategoryModal from './AddSubcategoryModal';


const ICONS = { home: Home, ac: Snowflake, plumb: Wrench, elec: Zap, appl: Tv, carp: Hammer, paint: PaintRoller, car: Car };
const COLORS = { home: 'bg-brand-50 text-brand', ac: 'bg-blue-50 text-blue-500', plumb: 'bg-purple-50 text-purple-500', elec: 'bg-amber-50 text-amber-500', appl: 'bg-sky-50 text-sky-600', carp: 'bg-brand-50 text-brand-500', paint: 'bg-violet-50 text-violet-500', car: 'bg-green-50 text-green-600' };
const isImageUrl = (v) => typeof v === 'string' && /^(https?:\/\/|\/|data:image\/)/i.test(v);

function Ico({ k, alt = '', size = 20, boxClass = 'h-9 w-9 rounded-lg' }) {
  const [imgErr, setImgErr] = useState(false);
  if (isImageUrl(k) && !imgErr) {
    return (
      <span className={`flex shrink-0 items-center justify-center overflow-hidden bg-slate-100 ${boxClass}`}>
        <img src={k} alt={alt} className="h-full w-full object-cover" onError={() => setImgErr(true)} />
      </span>
    );
  }
  const I = ICONS[k] || Home;
  return (
    <span className={`flex shrink-0 items-center justify-center ${boxClass} ${COLORS[k] || 'bg-brand-50 text-brand'}`}>
      <I size={size} />
    </span>
  );
}

function Panel({ row, ctx }) {
  const [f, setF] = useState(row);
  const [loading, setLoading] = useState(Boolean(row._id));
  const [fetchError, setFetchError] = useState('');
  const [subcategories, setSubcategories] = useState([]);
  const [addSubOpen, setAddSubOpen] = useState(false);
  const dirtyRef = useRef(false);

  useEffect(() => {
    if (!row._id) return;
    let active = true;
    setLoading(true);
    setFetchError('');
    Promise.all([api.getCategory(row._id), api.getSubcategories(row._id).catch(() => [])])
      .then(([fresh, subs]) => {
        if (!active) return;
        if (!dirtyRef.current) setF(fresh);
        setSubcategories(subs);
      })
      .catch((err) => {
        if (active) setFetchError(err.message || 'Failed to load category details');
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

  return (
    <div className="space-y-4">
      <div className="mx-auto flex justify-center">
        <Ico k={f.icon || f.image} alt={f.name} size={46} boxClass="h-24 w-24 rounded-2xl" />
      </div>
      {loading && <p className="text-center text-xs font-medium text-slate-400">Refreshing category details…</p>}
      {fetchError && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600">{fetchError}</p>}
      <label className="block text-sm font-bold">Category Name *<input className="field mt-1.5 font-normal" value={f.name} onChange={(e) => set({ name: e.target.value })} /></label>
      <label className="block text-sm font-bold">Description<textarea rows={3} className="field mt-1.5 font-normal" value={f.description || ''} onChange={(e) => set({ description: e.target.value })} /></label>
      {Array.isArray(f.skills) && f.skills.length > 0 && (
        <div>
          <p className="mb-2 text-sm font-bold">Skills ({f.skills.length})</p>
          <div className="flex flex-wrap gap-1.5">
            {f.skills.map((skill) => (
              <span key={skill} className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">{skill}</span>
            ))}
          </div>
        </div>
      )}
      {row._id && (
        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-bold">Subcategories ({subcategories.length})</p>
            <button
              type="button"
              onClick={() => setAddSubOpen(true)}
              className="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand hover:bg-brand-100 transition"
            >
              <Plus size={13} />Add
            </button>
          </div>
          {subcategories.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {subcategories.map((sub) => (
                <span key={sub.id} className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700">
                  {sub.name}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400">No subcategories yet.</p>
          )}
        </div>
      )}
      {!isImageUrl(f.icon) && (
        <div><p className="mb-2 text-sm font-bold">Icon</p>
          <div className="flex flex-wrap gap-2">{Object.keys(ICONS).slice(0, 6).map((k) => (
            <button key={k} onClick={() => set({ icon: k })} className={`rounded-xl border p-1.5 ${f.icon === k ? 'border-brand' : 'border-slate-200'}`}><Ico k={k} /></button>))}</div></div>
      )}
      <div><p className="mb-2 text-sm font-bold">Status</p>
        <button onClick={() => set({ status: f.status === 'Active' ? 'Inactive' : 'Active' })} className="flex items-center gap-3 text-sm font-medium">
          <span className={`relative h-6 w-11 rounded-full transition ${f.status === 'Active' ? 'bg-green-500' : 'bg-slate-300'}`}>
            <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${f.status === 'Active' ? 'left-[22px]' : 'left-0.5'}`} /></span>{f.status}</button></div>
      <button className="btn-primary w-full" onClick={() => ctx.update(row.id, f)}><Save size={16} />Update Category</button>
      <button className="btn-danger w-full" onClick={() => ctx.confirm('Delete this category?', () => ctx.remove(row.id))}><Trash2 size={16} />Delete Category</button>
      <AddSubcategoryModal
        open={addSubOpen}
        onClose={() => setAddSubOpen(false)}
        initialCategoryId={row._id}
        onCreated={(created) => setSubcategories((prev) => [...prev, created])}
      />
    </div>
  );
}

export default function Categories() {
  return (
    <ListPage
      title="Service Categories" sub="Create and manage service categories and their details." noun="categories" file="categories" panelTitle="Edit Category"
      resource="categories" detailPath={ROUTES.CATEGORY_DETAIL} searchPh="Search by category name..." searchKeys={['name', 'slug']} tabs={['Active', 'Inactive']} panel={Panel}
      filters={[{ key: 'status', label: 'All Status', icon: Tag, options: ['Active', 'Inactive'] }]}
      add={{
        label: 'Add Category', fields: [['name', 'Category name'], ['description', 'Description']],
        make: (v, n) => ({ ...v, id: 'CAT-' + String(n + 1).padStart(3, '0'), order: n + 1, icon: 'home', services: 0, skills: [], status: 'Active', created: formatDate(new Date(), false) }),
      }}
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
        { h: 'Category', r: (r) => <span className="flex items-center gap-3"><Ico k={r.icon} alt={r.name} /><span className="font-semibold text-slate-900">{r.name}</span>{r.isPopular && <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">Popular</span>}</span> },
        { h: 'Total Services', r: (r) => r.services },
        { h: 'Status', r: (r) => <Badge>{r.status}</Badge> },
        { h: 'Created On', r: (r) => r.created },
        { h: 'Actions', r: (r, c) => <RowActions r={r} ctx={c} /> },
      ]}
    />
  );
}

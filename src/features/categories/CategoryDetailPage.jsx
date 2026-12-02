import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, Eye, Hash, Layers, ListChecks, Pencil, Plus, Star, Tag, Trash2, Wrench } from 'lucide-react';
import { ROUTES } from '../../constants/routes';
import { api } from '../../services/api';
import { formatDate } from '../../utils/formatDate';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { Loader } from '../../components/common/Loader';
import { EmptyState } from '../../components/common/EmptyState';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { PageHeader } from '../../components/ui/PageHeader';
import { Table } from '../../components/ui/Table';
import AddCategoryModal from './AddCategoryModal';
import AddSubcategoryModal from './AddSubcategoryModal';

export default function CategoryDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [category, setCategory] = useState(null);
  const [subcategories, setSubcategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [imgErr, setImgErr] = useState(false);
  const [activeTab, setActiveTab] = useState('subcategories');
  const [editOpen, setEditOpen] = useState(false);
  const [addSubOpen, setAddSubOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    setImgErr(false);
    try {
      const [cat, subs] = await Promise.all([
        api.getCategory(id),
        api.getSubcategories(id).catch(() => []),
      ]);
      setCategory(cat);
      setSubcategories(subs);
    } catch (err) {
      setError(err.message || 'Failed to load category');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const subcategoryColumns = [
    { h: '#', r: (r) => <b>{r.order ?? '—'}</b> },
    {
      h: 'Subcategory',
      r: (r) => (
        <span className="flex items-center gap-2">
          <span className="font-semibold text-slate-900">{r.name}</span>
          {r.isPopular && (
            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
              Popular
            </span>
          )}
        </span>
      ),
    },
    { h: 'Slug', r: (r) => <span className="text-xs text-slate-500">{r.slug}</span> },
    { h: 'Description', r: (r) => <span className="block max-w-md truncate text-slate-600">{r.description}</span> },
    { h: 'Status', r: (r) => <Badge>{r.status}</Badge> },
    { h: 'Created On', r: (r) => r.created },
    {
      h: 'Action',
      r: (r) => (
        <button
          onClick={() => navigate(ROUTES.SUBCATEGORY_DETAIL.replace(':id', r.id))}
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold text-brand hover:bg-brand-50 transition"
        >
          <Eye size={14} /> View
        </button>
      ),
    },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Category Details" sub="Loading category information...">
          <button
            onClick={() => navigate(ROUTES.CATEGORIES)}
            className="btn-light inline-flex items-center gap-2 text-sm font-semibold"
          >
            <ArrowLeft size={16} /> Back to Categories
          </button>
        </PageHeader>
        <Card className="p-8"><Loader /></Card>
      </div>
    );
  }

  if (error || !category) {
    return (
      <div className="space-y-6">
        <PageHeader title="Category Details" sub="Unable to load category">
          <button
            onClick={() => navigate(ROUTES.CATEGORIES)}
            className="btn-light inline-flex items-center gap-2 text-sm font-semibold"
          >
            <ArrowLeft size={16} /> Back to Categories
          </button>
        </PageHeader>
        <Card className="p-8 text-center">
          <p className="text-sm font-semibold text-red-600">{error || 'Category not found'}</p>
          <Button className="mt-4" onClick={loadData}>Retry</Button>
        </Card>
      </div>
    );
  }

  const imageUrl = category.image || category.icon;
  const skills = Array.isArray(category.skills) ? category.skills : [];

  return (
    <div className="space-y-6 pb-12">
      <PageHeader
        title={`Category: ${category.name}`}
        sub={category.description || `Details, skills, and subcategories for ${category.name}`}
      >
        <button
          onClick={() => navigate(ROUTES.CATEGORIES)}
          className="btn-light inline-flex items-center gap-2 text-sm font-semibold"
        >
          <ArrowLeft size={16} /> Back to Categories
        </button>
        <Button onClick={() => setAddSubOpen(true)}>
          <Plus size={16} /> Add Subcategory
        </Button>
        <button
          type="button"
          onClick={() => setEditOpen(true)}
          className="btn-light inline-flex items-center gap-2 text-sm font-semibold"
        >
          <Pencil size={15} /> Edit
        </button>
        <button
          type="button"
          onClick={() => { setDeleteError(''); setConfirmDelete(true); }}
          className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-3.5 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 transition"
        >
          <Trash2 size={15} /> Delete
        </button>
      </PageHeader>

      <Card className="p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-extrabold text-slate-900">Category Details</h2>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
              {category.slug}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {category.isPopular && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                <Star size={12} fill="currentColor" /> Popular
              </span>
            )}
            <Badge>{category.status}</Badge>
          </div>
        </div>

        <div className="grid items-center gap-6 md:grid-cols-2 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div className="flex items-center gap-4">
              {imageUrl && !imgErr ? (
                <span className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-slate-100 border border-slate-200">
                  <img
                    src={imageUrl}
                    alt={category.name}
                    className="h-full w-full object-cover"
                    onError={() => setImgErr(true)}
                  />
                </span>
              ) : (
                <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand">
                  <Wrench size={28} />
                </span>
              )}
              <div>
                <h3 className="text-xl font-bold text-slate-900">{category.name}</h3>
                <p className="mt-1 text-sm text-slate-600">{category.description}</p>
              </div>
            </div>

            <div className="grid gap-3 pt-2 text-sm text-slate-600 sm:grid-cols-2">
              <p className="flex items-center gap-2.5">
                <Tag size={16} className="shrink-0 text-slate-400" />
                <span>Slug: <b className="text-slate-800">{category.slug}</b></span>
              </p>
              <p className="flex items-center gap-2.5">
                <Hash size={16} className="shrink-0 text-slate-400" />
                <span>ID: <b className="text-slate-800">{category.id}</b></span>
              </p>
              <p className="flex items-center gap-2.5">
                <CalendarDays size={16} className="shrink-0 text-slate-400" />
                <span>Created: {category.createdAt ? formatDate(category.createdAt) : category.created}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <CalendarDays size={16} className="shrink-0 text-slate-400" />
                <span>Updated: {category.updatedAt ? formatDate(category.updatedAt) : '—'}</span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center lg:col-span-5">
            <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
              <Layers size={22} className="mx-auto text-brand" />
              <p className="mt-2 text-lg font-extrabold text-slate-900">{subcategories.length}</p>
              <p className="text-xs font-medium text-slate-500">Subcategories</p>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
              <ListChecks size={22} className="mx-auto text-green-600" />
              <p className="mt-2 text-lg font-extrabold text-slate-900">{skills.length}</p>
              <p className="text-xs font-medium text-slate-500">Total Skills</p>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
              <Hash size={22} className="mx-auto text-amber-500" />
              <p className="mt-2 text-lg font-extrabold text-slate-900">{category.order ?? '—'}</p>
              <p className="text-xs font-medium text-slate-500">Display Order</p>
            </div>
          </div>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-4 border-b border-slate-100 bg-slate-50/40 px-6 pt-4">
          <button
            onClick={() => setActiveTab('subcategories')}
            className={`flex items-center gap-2 border-b-2 pb-3.5 text-sm font-bold transition ${
              activeTab === 'subcategories'
                ? 'border-brand text-brand'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Layers size={16} /> Subcategories ({subcategories.length})
          </button>

          <button
            onClick={() => setActiveTab('skills')}
            className={`flex items-center gap-2 border-b-2 pb-3.5 text-sm font-bold transition ${
              activeTab === 'skills'
                ? 'border-brand text-brand'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <ListChecks size={16} /> Skills ({skills.length})
          </button>
        </div>

        <div className="p-2 sm:p-4">
          {activeTab === 'subcategories' && (
            <Table
              columns={subcategoryColumns}
              rows={subcategories}
              empty={<EmptyState noun="subcategories" />}
            />
          )}

          {activeTab === 'skills' && (
            skills.length > 0 ? (
              <div className="grid gap-3 p-2 sm:grid-cols-2 lg:grid-cols-3">
                {skills.map((skill, idx) => (
                  <div
                    key={skill}
                    className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/60 p-3.5"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-xs font-bold text-brand">
                      {idx + 1}
                    </span>
                    <span className="text-sm font-semibold text-slate-800">{skill}</span>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState noun="skills" />
            )
          )}
        </div>
      </Card>

      <AddCategoryModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        category={category}
        onSaved={(updated) => {
          setImgErr(false);
          setCategory(updated);
        }}
      />

      <AddSubcategoryModal
        open={addSubOpen}
        onClose={() => setAddSubOpen(false)}
        initialCategoryId={category.id}
        categories={[category]}
        onCreated={(created) =>
          setSubcategories((prev) =>
            [...prev, created].sort((a, b) => (a.order ?? Number.MAX_SAFE_INTEGER) - (b.order ?? Number.MAX_SAFE_INTEGER))
          )
        }
      />

      {confirmDelete && (
        <ConfirmDialog
          title="Delete Category"
          message={`Are you sure you want to delete "${category.name}"?`}
          busy={deleteBusy}
          error={deleteError}
          onCancel={() => setConfirmDelete(false)}
          onConfirm={async () => {
            setDeleteBusy(true);
            setDeleteError('');
            try {
              await api.deleteCategory(category.id);
              navigate(ROUTES.CATEGORIES);
            } catch (err) {
              setDeleteError(err.message || 'Failed to delete category');
              setDeleteBusy(false);
            }
          }}
        />
      )}
    </div>
  );
}

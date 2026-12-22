import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, FolderTree, Hash, Layers, Pencil, Star, Tag, Trash2 } from 'lucide-react';
import { ROUTES } from '../../constants/routes';
import { api } from '../../services/api';
import { formatDate } from '../../utils/formatDate';
import { formatCurrency } from '../../utils/formatCurrency';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { Loader } from '../../components/common/Loader';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { PageHeader } from '../../components/ui/PageHeader';

export default function SubcategoryDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [subcategory, setSubcategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [imgErr, setImgErr] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    setImgErr(false);
    try {
      const data = await api.getSubcategory(id);
      setSubcategory(data);
    } catch (err) {
      setError(err.message || 'Failed to load subcategory');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Subcategory Details" sub="Loading subcategory information...">
          <button
            onClick={() => navigate(ROUTES.SUBCATEGORIES)}
            className="btn-light inline-flex items-center gap-2 text-sm font-semibold"
          >
            <ArrowLeft size={16} /> Back to Subcategories
          </button>
        </PageHeader>
        <Card className="p-8"><Loader /></Card>
      </div>
    );
  }

  if (error || !subcategory) {
    return (
      <div className="space-y-6">
        <PageHeader title="Subcategory Details" sub="Unable to load subcategory">
          <button
            onClick={() => navigate(ROUTES.SUBCATEGORIES)}
            className="btn-light inline-flex items-center gap-2 text-sm font-semibold"
          >
            <ArrowLeft size={16} /> Back to Subcategories
          </button>
        </PageHeader>
        <Card className="p-8 text-center">
          <p className="text-sm font-semibold text-red-600">{error || 'Subcategory not found'}</p>
          <Button className="mt-4" onClick={loadData}>Retry</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      <PageHeader
        title={`Subcategory: ${subcategory.name}`}
        sub={subcategory.description || `Details for ${subcategory.name}`}
      >
        <button
          onClick={() => navigate(ROUTES.SUBCATEGORIES)}
          className="btn-light inline-flex items-center gap-2 text-sm font-semibold"
        >
          <ArrowLeft size={16} /> Back to Subcategories
        </button>
        {subcategory.categoryId && (
          <Button
            onClick={() => navigate(ROUTES.CATEGORY_DETAIL.replace(':id', subcategory.categoryId))}
          >
            <FolderTree size={16} /> View Category
          </Button>
        )}
        <button
          type="button"
          onClick={() =>
            navigate(ROUTES.SUBCATEGORY_EDIT.replace(':id', subcategory.id), {
              state: { returnTo: ROUTES.SUBCATEGORY_DETAIL.replace(':id', subcategory.id) },
            })
          }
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
            <h2 className="text-lg font-extrabold text-slate-900">Subcategory Details</h2>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
              {subcategory.slug}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {subcategory.isPopular && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                <Star size={12} fill="currentColor" /> Popular
              </span>
            )}
            <Badge>{subcategory.status}</Badge>
          </div>
        </div>

        <div className="grid items-center gap-6 md:grid-cols-2 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div className="flex items-center gap-4">
              {subcategory.image && !imgErr ? (
                <span className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                  <img
                    src={subcategory.image}
                    alt={subcategory.name}
                    className="h-full w-full object-cover"
                    onError={() => setImgErr(true)}
                  />
                </span>
              ) : (
                <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand">
                  <Layers size={28} />
                </span>
              )}
              <div>
                <h3 className="text-xl font-bold text-slate-900">{subcategory.name}</h3>
                <p className="mt-1 text-sm text-slate-600">{subcategory.description}</p>
              </div>
            </div>

            <div className="grid gap-3 pt-2 text-sm text-slate-600 sm:grid-cols-2">
              <p className="flex items-center gap-2.5">
                <FolderTree size={16} className="shrink-0 text-slate-400" />
                <span>
                  Category:{' '}
                  {subcategory.categoryId ? (
                    <button
                      type="button"
                      onClick={() => navigate(ROUTES.CATEGORY_DETAIL.replace(':id', subcategory.categoryId))}
                      className="font-bold text-brand hover:underline"
                    >
                      {subcategory.categoryName}
                    </button>
                  ) : (
                    <b className="text-slate-800">{subcategory.categoryName}</b>
                  )}
                </span>
              </p>
              <p className="flex items-center gap-2.5">
                <Tag size={16} className="shrink-0 text-slate-400" />
                <span>Slug: <b className="text-slate-800">{subcategory.slug}</b></span>
              </p>
              <p className="flex items-center gap-2.5">
                <Hash size={16} className="shrink-0 text-slate-400" />
                <span>ID: <b className="text-slate-800">{subcategory.id}</b></span>
              </p>
              <p className="flex items-center gap-2.5">
                <CalendarDays size={16} className="shrink-0 text-slate-400" />
                <span>Created: {subcategory.createdAt ? formatDate(subcategory.createdAt) : subcategory.created}</span>
              </p>
              <p className="flex items-center gap-2.5 sm:col-span-2">
                <CalendarDays size={16} className="shrink-0 text-slate-400" />
                <span>Updated: {subcategory.updatedAt ? formatDate(subcategory.updatedAt) : '—'}</span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center lg:col-span-5">
            <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
              <Tag size={22} className="mx-auto text-brand" />
              <p className="mt-2 truncate text-lg font-extrabold text-slate-900">
                {formatCurrency(subcategory.price ?? 0)}
              </p>
              <p className="text-xs font-medium text-slate-500">Price</p>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
              <Hash size={22} className="mx-auto text-green-600" />
              <p className="mt-2 text-lg font-extrabold text-slate-900">{subcategory.order ?? '—'}</p>
              <p className="text-xs font-medium text-slate-500">Display Order</p>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
              <Star size={22} className="mx-auto text-amber-500" />
              <p className="mt-2 text-lg font-extrabold text-slate-900">{subcategory.isPopular ? 'Yes' : 'No'}</p>
              <p className="text-xs font-medium text-slate-500">Popular</p>
            </div>
          </div>
        </div>
      </Card>

      {confirmDelete && (
        <ConfirmDialog
          title="Delete Subcategory"
          message={`Are you sure you want to delete "${subcategory.name}"?`}
          busy={deleteBusy}
          error={deleteError}
          onCancel={() => setConfirmDelete(false)}
          onConfirm={async () => {
            setDeleteBusy(true);
            setDeleteError('');
            try {
              await api.deleteSubcategory(subcategory.id);
              navigate(ROUTES.SUBCATEGORIES);
            } catch (err) {
              setDeleteError(err.message || 'Failed to delete subcategory');
              setDeleteBusy(false);
            }
          }}
        />
      )}
    </div>
  );
}

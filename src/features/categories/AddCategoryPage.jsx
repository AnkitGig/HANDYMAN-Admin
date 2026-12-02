import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { ROUTES } from '../../constants/routes';
import { api } from '../../services/api';
import { Loader } from '../../components/common/Loader';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { PageHeader } from '../../components/ui/PageHeader';
import CategoryForm from './CategoryForm';

export default function AddCategoryPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const location = useLocation();
  const returnTo = location.state?.returnTo || ROUTES.CATEGORIES;

  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(isEdit);
  const [error, setError] = useState('');

  const loadCategory = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError('');
    try {
      const data = await api.getCategory(id);
      setCategory(data);
    } catch (err) {
      setError(err.message || 'Failed to load category');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (isEdit) loadCategory();
  }, [isEdit, loadCategory]);

  const backLabel = location.state?.returnTo ? 'Back to Category' : 'Back to Categories';

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Edit Service Category" sub="Loading category details...">
          <button
            type="button"
            onClick={() => navigate(returnTo)}
            className="btn-light inline-flex items-center gap-2 text-sm font-semibold"
          >
            <ArrowLeft size={16} /> {backLabel}
          </button>
        </PageHeader>
        <Card className="p-8"><Loader /></Card>
      </div>
    );
  }

  if (isEdit && (error || !category)) {
    return (
      <div className="space-y-6">
        <PageHeader title="Edit Service Category" sub="Unable to load category">
          <button
            type="button"
            onClick={() => navigate(returnTo)}
            className="btn-light inline-flex items-center gap-2 text-sm font-semibold"
          >
            <ArrowLeft size={16} /> {backLabel}
          </button>
        </PageHeader>
        <Card className="p-8 text-center">
          <p className="text-sm font-semibold text-red-600">{error || 'Category not found'}</p>
          <Button className="mt-4" onClick={loadCategory}>Retry</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      <PageHeader
        title={isEdit ? `Edit Category: ${category.name}` : 'Add Service Category'}
        sub={
          isEdit
            ? `Update details, skills, icon, and visibility for ${category.name}.`
            : 'Create a new service category with skills, icon, and visibility settings.'
        }
      >
        <button
          type="button"
          onClick={() => navigate(returnTo)}
          className="btn-light inline-flex items-center gap-2 text-sm font-semibold"
        >
          <ArrowLeft size={16} /> {backLabel}
        </button>
      </PageHeader>

      <CategoryForm
        layout="page"
        category={category}
        onCancel={() => navigate(returnTo)}
        onSuccess={() => navigate(returnTo)}
      />
    </div>
  );
}

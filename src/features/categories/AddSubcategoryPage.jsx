import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { ROUTES } from '../../constants/routes';
import { api } from '../../services/api';
import { Loader } from '../../components/common/Loader';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { PageHeader } from '../../components/ui/PageHeader';
import SubcategoryForm from './SubcategoryForm';

export default function AddSubcategoryPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const location = useLocation();
  const returnTo = location.state?.returnTo || ROUTES.SUBCATEGORIES;

  const [subcategory, setSubcategory] = useState(null);
  const [loading, setLoading] = useState(isEdit);
  const [error, setError] = useState('');

  const loadSubcategory = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError('');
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
    if (isEdit) loadSubcategory();
  }, [isEdit, loadSubcategory]);

  const backLabel = location.state?.returnTo ? 'Back to Subcategory' : 'Back to Subcategories';

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Edit Subcategory" sub="Loading subcategory details...">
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

  if (isEdit && (error || !subcategory)) {
    return (
      <div className="space-y-6">
        <PageHeader title="Edit Subcategory" sub="Unable to load subcategory">
          <button
            type="button"
            onClick={() => navigate(returnTo)}
            className="btn-light inline-flex items-center gap-2 text-sm font-semibold"
          >
            <ArrowLeft size={16} /> {backLabel}
          </button>
        </PageHeader>
        <Card className="p-8 text-center">
          <p className="text-sm font-semibold text-red-600">{error || 'Subcategory not found'}</p>
          <Button className="mt-4" onClick={loadSubcategory}>Retry</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      <PageHeader
        title={isEdit ? `Edit Subcategory: ${subcategory.name}` : 'Add Subcategory'}
        sub={
          isEdit
            ? `Update parent category, slug, description, and visibility for ${subcategory.name}.`
            : 'Create a new service subcategory under a parent category.'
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

      <SubcategoryForm
        layout="page"
        subcategory={subcategory}
        onCancel={() => navigate(returnTo)}
        onSuccess={() => navigate(returnTo)}
      />
    </div>
  );
}

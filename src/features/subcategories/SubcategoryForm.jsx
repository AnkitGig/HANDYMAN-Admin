import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { api } from '../../services/api';
import { toSlug } from '../../utils/slug';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ImageFileField } from '../../components/ui/ImageFileField';

export default function SubcategoryForm({
  subcategory = null,
  initialCategoryId = '',
  categories: initialCategories,
  layout = 'modal',
  onCancel,
  onSuccess,
}) {
  const isEdit = Boolean(subcategory?.id);
  const [categories, setCategories] = useState(initialCategories || []);
  const [categoryId, setCategoryId] = useState(subcategory?.categoryId || initialCategoryId || '');
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugEdited, setSlugEdited] = useState(false);
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [order, setOrder] = useState('1');
  const [status, setStatus] = useState('ACTIVE');
  const [isPopular, setIsPopular] = useState(true);
  const [imageFile, setImageFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (subcategory) {
      setCategoryId(subcategory.categoryId || initialCategoryId || '');
      setName(subcategory.name || '');
      setSlug(subcategory.slug || '');
      setSlugEdited(true);
      setDescription(subcategory.description || '');
      setPrice(subcategory.price != null ? String(subcategory.price) : '');
      setOrder(String(subcategory.order ?? 1));
      setStatus(
        String(subcategory.status || '').toUpperCase() === 'INACTIVE' || subcategory.status === 'Inactive'
          ? 'INACTIVE'
          : 'ACTIVE'
      );
      setIsPopular(Boolean(subcategory.isPopular));
    } else {
      setName('');
      setSlug('');
      setSlugEdited(false);
      setDescription('');
      setPrice('');
      setOrder('1');
      setStatus('ACTIVE');
      setIsPopular(true);
      setCategoryId(initialCategoryId || initialCategories?.[0]?.id || '');
    }
    setImageFile(null);
    setError('');

    if (!initialCategories?.length) {
      let active = true;
      api.getCategories()
        .then((list) => {
          if (!active) return;
          setCategories(list);
          setCategoryId((prev) => prev || subcategory?.categoryId || initialCategoryId || list[0]?.id || '');
        })
        .catch((err) => {
          if (active) setError(err.message || 'Failed to load categories');
        });
      return () => { active = false; };
    }
    setCategories(initialCategories);
  }, [subcategory, initialCategoryId, initialCategories]);

  const handleNameChange = (val) => {
    setName(val);
    if (!slugEdited) setSlug(toSlug(val));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!categoryId) {
      setError('Please select a parent category.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const payload = {
        categoryId,
        name,
        slug: slug || toSlug(name),
        description,
        price: price !== '' ? Number(price) : undefined,
        status,
        order: Number(order) || 1,
        isPopular,
        image: imageFile,
      };
      const saved = isEdit
        ? await api.updateSubcategory(subcategory.id, payload)
        : await api.createSubcategory(payload);
      onSuccess?.(saved);
    } catch (err) {
      setError(err.message || (isEdit ? 'Failed to update subcategory' : 'Failed to add subcategory'));
    } finally {
      setBusy(false);
    }
  };

  const basicFields = (
    <div className="space-y-4">
      <label className="block text-[13px] font-semibold">
        Category *
        <select
          required
          className="field mt-1 font-normal"
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
        >
          <option value="">Select category</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </label>

      <div className="grid gap-3.5 sm:grid-cols-2">
        <Input
          required
          label="Subcategory Name *"
          placeholder="e.g. Deep Cleaning"
          value={name}
          onChange={(e) => handleNameChange(e.target.value)}
        />
        <Input
          required
          label="Slug *"
          placeholder="e.g. deep-cleaning"
          value={slug}
          onChange={(e) => {
            setSlugEdited(true);
            setSlug(e.target.value);
          }}
        />
      </div>

      <label className="block text-[13px] font-semibold">
        Description *
        <textarea
          required
          rows={layout === 'page' ? 4 : 3}
          className="field mt-1 font-normal"
          placeholder="Comprehensive full-home and room deep sanitization"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </label>
    </div>
  );

  const settingsFields = (
    <div className="space-y-4">
      <Input
        required={!isEdit}
        label={isEdit ? 'Price (QAR)' : 'Price (QAR) *'}
        type="number"
        min={0}
        step="0.01"
        placeholder="e.g. 150"
        value={price}
        onChange={(e) => setPrice(e.target.value)}
      />

      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Display Order"
          type="number"
          min={0}
          value={order}
          onChange={(e) => setOrder(e.target.value)}
        />
        <label className="block text-[13px] font-semibold">
          Status
          <select
            className="field mt-1 font-normal"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </label>
      </div>

      <ImageFileField label="Subcategory Image" file={imageFile} existingUrl={subcategory?.image} onChange={setImageFile} />

      <label className="flex cursor-pointer items-center gap-2.5 text-[13px] font-semibold text-slate-700">
        <input
          type="checkbox"
          checked={isPopular}
          onChange={(e) => setIsPopular(e.target.checked)}
          className="h-4 w-4 rounded border-slate-300 text-brand focus:ring-brand"
        />
        Mark as Popular subcategory
      </label>
    </div>
  );

  if (layout === 'page') {
    return (
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid gap-5 lg:grid-cols-12">
          <Card className="p-6 lg:col-span-8">
            <h2 className="mb-4 border-b border-slate-100 pb-3 text-base font-extrabold text-slate-900">
              Basic Information
            </h2>
            {basicFields}
          </Card>

          <Card className="p-6 lg:col-span-4">
            <h2 className="mb-4 border-b border-slate-100 pb-3 text-base font-extrabold text-slate-900">
              Visibility &amp; Order
            </h2>
            {settingsFields}
          </Card>
        </div>

        {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600">{error}</p>}

        <div className="flex justify-end gap-3">
          {onCancel && (
            <Button type="button" variant="light" onClick={onCancel} disabled={busy}>
              Cancel
            </Button>
          )}
          <Button disabled={busy}>
            <Save size={16} />
            {busy ? 'Saving…' : isEdit ? 'Update Subcategory' : 'Save Subcategory'}
          </Button>
        </div>
      </form>
    );
  }

  return (
    <form className="space-y-3.5" onSubmit={handleSubmit}>
      {basicFields}
      {settingsFields}
      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600">{error}</p>}
      <div className="flex justify-end gap-3 pt-2">
        {onCancel && (
          <Button type="button" variant="light" onClick={onCancel} disabled={busy}>
            Cancel
          </Button>
        )}
        <Button disabled={busy}>{busy ? 'Saving…' : isEdit ? 'Update Subcategory' : 'Save Subcategory'}</Button>
      </div>
    </form>
  );
}

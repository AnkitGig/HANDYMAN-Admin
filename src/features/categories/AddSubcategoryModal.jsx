import { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { toSlug } from '../../utils/slug';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';

export default function AddSubcategoryModal({
  open,
  onClose,
  subcategory = null,
  initialCategoryId = '',
  categories: initialCategories,
  onCreated,
  onSaved,
}) {
  const isEdit = Boolean(subcategory?.id);
  const [categories, setCategories] = useState(initialCategories || []);
  const [categoryId, setCategoryId] = useState(initialCategoryId);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugEdited, setSlugEdited] = useState(false);
  const [description, setDescription] = useState('');
  const [order, setOrder] = useState('1');
  const [status, setStatus] = useState('ACTIVE');
  const [isPopular, setIsPopular] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (subcategory) {
      setCategoryId(subcategory.categoryId || initialCategoryId || '');
      setName(subcategory.name || '');
      setSlug(subcategory.slug || '');
      setSlugEdited(true);
      setDescription(subcategory.description || '');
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
      setOrder('1');
      setStatus('ACTIVE');
      setIsPopular(true);
      setCategoryId(initialCategoryId || initialCategories?.[0]?.id || '');
    }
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
  }, [open, subcategory, initialCategoryId, initialCategories]);

  if (!open) return null;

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
        status,
        order: Number(order) || 0,
        isPopular,
      };
      const saved = isEdit
        ? await api.updateSubcategory(subcategory.id, payload)
        : await api.createSubcategory(payload);
      if (isEdit) onSaved?.(saved);
      else onCreated?.(saved);
      onClose();
    } catch (err) {
      setError(err.message || (isEdit ? 'Failed to update subcategory' : 'Failed to add subcategory'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title={isEdit ? 'Edit Subcategory' : 'Add Subcategory'} onClose={onClose}>
      <form className="space-y-3.5" onSubmit={handleSubmit}>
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

        <label className="block text-[13px] font-semibold">
          Description *
          <textarea
            required
            rows={3}
            className="field mt-1 font-normal"
            placeholder="Comprehensive full-home and room deep sanitization"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </label>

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

        <label className="flex cursor-pointer items-center gap-2.5 text-[13px] font-semibold text-slate-700">
          <input
            type="checkbox"
            checked={isPopular}
            onChange={(e) => setIsPopular(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-brand focus:ring-brand"
          />
          Mark as Popular subcategory
        </label>

        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600">{error}</p>}

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="light" onClick={onClose} disabled={busy}>Cancel</Button>
          <Button disabled={busy}>{busy ? 'Saving…' : isEdit ? 'Update Subcategory' : 'Save Subcategory'}</Button>
        </div>
      </form>
    </Modal>
  );
}

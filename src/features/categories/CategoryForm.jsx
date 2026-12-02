import { useEffect, useState } from 'react';
import { Save, Upload, X } from 'lucide-react';
import { api } from '../../services/api';
import { toSlug } from '../../utils/slug';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';

function FileField({ label, file, existingUrl = '', onChange }) {
  const [preview, setPreview] = useState('');

  useEffect(() => {
    if (!file) {
      setPreview(existingUrl || '');
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file, existingUrl]);

  return (
    <div>
      <p className="mb-1 text-[13px] font-semibold">{label}</p>
      <div className="flex items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-2.5">
        {preview ? (
          <img
            src={preview}
            alt={label}
            className="h-12 w-12 shrink-0 rounded-lg border border-slate-200 bg-white object-cover"
          />
        ) : (
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-400">
            <Upload size={18} />
          </span>
        )}
        <label className="min-w-0 flex-1 cursor-pointer text-xs text-slate-600">
          <span className="block truncate font-semibold text-slate-800">
            {file ? file.name : existingUrl ? 'Replace current image' : 'Choose image file (PNG, JPG, WebP)'}
          </span>
          <span className="text-[11px] text-slate-400">
            {file ? `${Math.round(file.size / 1024)} KB` : 'Click to browse'}
          </span>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => onChange(e.target.files?.[0] || null)}
          />
        </label>
        {file && (
          <button
            type="button"
            onClick={() => onChange(null)}
            aria-label={`Remove ${label}`}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
          >
            <X size={15} />
          </button>
        )}
      </div>
    </div>
  );
}

export default function CategoryForm({ category = null, layout = 'modal', onCancel, onSuccess }) {
  const isEdit = Boolean(category?.id);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugEdited, setSlugEdited] = useState(false);
  const [description, setDescription] = useState('');
  const [skills, setSkills] = useState('');
  const [order, setOrder] = useState('1');
  const [status, setStatus] = useState('ACTIVE');
  const [isPopular, setIsPopular] = useState(true);
  const [iconFile, setIconFile] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (category) {
      setName(category.name || '');
      setSlug(category.slug || '');
      setSlugEdited(true);
      setDescription(category.description || '');
      setSkills(Array.isArray(category.skills) ? category.skills.join(', ') : (category.skills || ''));
      setOrder(String(category.order ?? 1));
      setStatus(
        String(category.status || '').toUpperCase() === 'INACTIVE' || category.status === 'Inactive'
          ? 'INACTIVE'
          : 'ACTIVE'
      );
      setIsPopular(Boolean(category.isPopular));
    } else {
      setName('');
      setSlug('');
      setSlugEdited(false);
      setDescription('');
      setSkills('');
      setOrder('1');
      setStatus('ACTIVE');
      setIsPopular(true);
    }
    setIconFile(null);
    setImageFile(null);
    setError('');
  }, [category]);

  const handleNameChange = (val) => {
    setName(val);
    if (!slugEdited) setSlug(toSlug(val));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const payload = {
        name,
        slug: slug || toSlug(name),
        description,
        skills,
        order: Number(order) || 1,
        isPopular,
        status,
        icon: iconFile,
        image: imageFile,
      };
      const saved = isEdit
        ? await api.updateCategory(category.id, payload)
        : await api.createCategory(payload);
      onSuccess?.(saved);
    } catch (err) {
      setError(err.message || (isEdit ? 'Failed to update category' : 'Failed to create category'));
    } finally {
      setBusy(false);
    }
  };

  const basicFields = (
    <div className="space-y-4">
      <div className="grid gap-3.5 sm:grid-cols-2">
        <Input
          required
          label="Category Name *"
          placeholder="e.g. Plumbing"
          value={name}
          onChange={(e) => handleNameChange(e.target.value)}
        />
        <Input
          required
          label="Slug *"
          placeholder="e.g. plumbing"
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
          placeholder="Professional plumbing repairs, leak detection, and installations."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </label>

      <Input
        label="Skills (comma-separated)"
        placeholder="Pipe Leak Repair, Drain Cleaning, Tap Installation"
        value={skills}
        onChange={(e) => setSkills(e.target.value)}
      />
    </div>
  );

  const settingsFields = (
    <div className="space-y-4">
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

      <div className={`grid gap-3 ${layout === 'page' ? 'grid-cols-1' : 'sm:grid-cols-2'}`}>
        <FileField label="Category Icon" file={iconFile} existingUrl={category?.icon} onChange={setIconFile} />
        <FileField label="Cover Image (optional)" file={imageFile} existingUrl={category?.image} onChange={setImageFile} />
      </div>

      <label className="flex cursor-pointer items-center gap-2.5 text-[13px] font-semibold text-slate-700">
        <input
          type="checkbox"
          checked={isPopular}
          onChange={(e) => setIsPopular(e.target.checked)}
          className="h-4 w-4 rounded border-slate-300 text-brand focus:ring-brand"
        />
        Mark as Popular category
      </label>
    </div>
  );

  if (layout === 'page') {
    return (
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid gap-5 lg:grid-cols-12">
          <Card className="p-6 lg:col-span-7">
            <h2 className="mb-4 border-b border-slate-100 pb-3 text-base font-extrabold text-slate-900">
              Basic Information
            </h2>
            {basicFields}
          </Card>

          <Card className="p-6 lg:col-span-5">
            <h2 className="mb-4 border-b border-slate-100 pb-3 text-base font-extrabold text-slate-900">
              Media &amp; Visibility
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
            {busy ? 'Saving…' : isEdit ? 'Update Category' : 'Save Category'}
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
        <Button disabled={busy}>{busy ? 'Saving…' : isEdit ? 'Update Category' : 'Save Category'}</Button>
      </div>
    </form>
  );
}

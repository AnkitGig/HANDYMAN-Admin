import { useEffect, useState } from 'react';
import { Upload, X } from 'lucide-react';

/** Image file input with live local preview and optional existing URL preview. */
export function ImageFileField({ label, file, existingUrl = '', onChange }) {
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

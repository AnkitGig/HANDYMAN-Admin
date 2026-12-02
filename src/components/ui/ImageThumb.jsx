import { useEffect, useState } from 'react';

const isImageUrl = (v) => typeof v === 'string' && /^(https?:\/\/|\/|data:image\/)/i.test(v);

/** Square image thumbnail with automatic fallback icon when URL is missing or fails to load. */
export function ImageThumb({ src, alt = '', fallback: Fallback, iconSize = 18, boxClass = 'h-9 w-9 rounded-lg' }) {
  const [imgErr, setImgErr] = useState(false);

  useEffect(() => {
    setImgErr(false);
  }, [src]);

  if (isImageUrl(src) && !imgErr) {
    return (
      <span className={`flex shrink-0 items-center justify-center overflow-hidden bg-slate-100 ${boxClass}`}>
        <img src={src} alt={alt} className="h-full w-full object-cover" onError={() => setImgErr(true)} />
      </span>
    );
  }

  return (
    <span className={`flex shrink-0 items-center justify-center bg-brand-50 text-brand ${boxClass}`}>
      {Fallback && <Fallback size={iconSize} />}
    </span>
  );
}

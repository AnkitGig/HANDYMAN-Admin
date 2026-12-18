import { useState, useEffect } from 'react';

const HUES = ['#f97316', '#0ea5e9', '#8b5cf6', '#10b981', '#ec4899', '#eab308', '#6366f1', '#14b8a6'];

export const Avatar = ({ name = '', src = '', size = 36 }) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [src]);

  const safeName = String(name || 'User').trim() || 'User';

  if (src && !imgFailed) {
    return (
      <img
        src={src}
        alt={safeName}
        onError={() => setImgFailed(true)}
        style={{ width: size, height: size }}
        className="inline-block shrink-0 rounded-full object-cover border border-slate-200 bg-slate-100"
      />
    );
  }

  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-full font-bold text-white uppercase"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.38,
        background: HUES[(safeName.charCodeAt(0) + safeName.length) % 8],
      }}
    >
      {safeName
        .split(/\s+/)
        .map((w) => w[0])
        .slice(0, 2)
        .join('')}
    </span>
  );
};

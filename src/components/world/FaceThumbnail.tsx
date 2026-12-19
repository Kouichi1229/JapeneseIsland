'use client';

import { useEffect, useState } from 'react';
import type { CharacterAppearance } from '../../types';
import { faceTextureKey, getFaceThumbnail } from '../../utils/faceTexture';

/** 以 3D 臉部同一份 PNG 合成結果裁切出的五官縮圖。 */
export default function FaceThumbnail({
  appearance,
  className,
}: {
  appearance: CharacterAppearance;
  className?: string;
}) {
  const key = `${faceTextureKey(appearance)}|${appearance.skinTone}`;
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setSrc(null);
    getFaceThumbnail(appearance).then((url) => {
      if (!cancelled) setSrc(url);
    });
    return () => {
      cancelled = true;
    };
    // key 已涵蓋所有會影響縮圖的欄位。
  }, [key]);

  return <span className={className ?? 'block h-full w-full'}>
    {src
      ? <img src={src} alt="" aria-hidden="true" draggable={false} className="h-full w-full rounded-xl object-cover" />
      : <span className="block h-full w-full animate-pulse rounded-xl bg-amber-100/60" />}
  </span>;
}

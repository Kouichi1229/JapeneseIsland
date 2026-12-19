'use client';

import { useEffect, useState } from 'react';
import type { CharacterAppearance } from '../../types';
import { avatarKey, getAvatarThumbnail, type AvatarThumbFocus } from '../../utils/avatarSpriteComposer';

/** 以真實 2.5D 合成貼圖裁切出的選單縮圖，與場景中的角色完全一致。 */
export default function AvatarThumbnail({
  appearance,
  focus,
  className,
}: {
  appearance: CharacterAppearance;
  focus: AvatarThumbFocus;
  className?: string;
}) {
  const key = avatarKey(appearance);
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setSrc(null);
    getAvatarThumbnail(appearance, focus).then((url) => {
      if (!cancelled) setSrc(url);
    });
    return () => {
      cancelled = true;
    };
    // avatarKey 已涵蓋所有會影響縮圖的外觀欄位。
  }, [key, focus]);

  return <span className={className ?? 'block h-full w-full'}>
    {src
      ? <img src={src} alt="" aria-hidden="true" draggable={false} className="h-full w-full object-contain" />
      : <span className="block h-full w-full animate-pulse rounded-xl bg-amber-100/60" />}
  </span>;
}

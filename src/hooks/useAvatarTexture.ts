'use client';

import { useEffect, useState } from 'react';
import type { CanvasTexture } from 'three';
import type { CharacterAppearance } from '../types';
import { avatarKey, getAvatarTexture } from '../utils/avatarSpriteComposer';

/** 依角色外觀取得共用的 2.5D 紙娃娃 CanvasTexture；相同參數會命中快取。 */
export function useAvatarTexture(appearance: CharacterAppearance): CanvasTexture | null {
  const key = avatarKey(appearance);
  const [texture, setTexture] = useState<CanvasTexture | null>(null);

  useEffect(() => {
    let cancelled = false;
    setTexture(null);
    getAvatarTexture(appearance).then((next) => {
      if (!cancelled) setTexture(next);
    });
    return () => {
      cancelled = true;
    };
    // avatarKey 已涵蓋所有會影響貼圖的外觀欄位。
  }, [key]);

  return texture;
}

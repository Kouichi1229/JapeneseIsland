'use client';

import { useEffect, useState } from 'react';
import type { CanvasTexture } from 'three';
import type { CharacterAppearance } from '../types';
import { faceTextureKey, getFaceTexture } from '../utils/faceTexture';

/** 依五官組合取得共用的 2D 臉部貼圖；相同參數會命中快取。 */
export function useFaceTexture(appearance: CharacterAppearance): CanvasTexture | null {
  const key = faceTextureKey(appearance);
  const [texture, setTexture] = useState<CanvasTexture | null>(null);

  useEffect(() => {
    let cancelled = false;
    setTexture(null);
    getFaceTexture(appearance).then((next) => {
      if (!cancelled) setTexture(next);
    });
    return () => {
      cancelled = true;
    };
    // faceTextureKey 已涵蓋所有會影響貼圖的欄位。
  }, [key]);

  return texture;
}

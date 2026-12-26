'use client';

/**
 * 結緣神社白木繪馬的 UI 狀態：讀取／新增願望並同步 3D 繪馬架數量。
 * 所有 localStorage 讀寫都經 `persistence/loveEmaStorage`，元件不直接碰瀏覽器 API。
 */
import { useCallback, useState } from 'react';
import { LOVE_EMA_KOTOHA_WISHES } from '../../../data/love/ema';
import {
  addLoveEmaWish,
  readLoveEmaWishes,
  type LoveEmaWish,
} from '../persistence/loveEmaStorage';

export type LoveEmaStore = {
  wishes: LoveEmaWish[];
  kotohaWishes: typeof LOVE_EMA_KOTOHA_WISHES;
  addWish: (text: string) => boolean;
};

export function useLoveEmaWishes(): LoveEmaStore {
  const [wishes, setWishes] = useState<LoveEmaWish[]>(() => readLoveEmaWishes());

  const addWish = useCallback((text: string) => {
    const next = addLoveEmaWish(text);
    if (next.length === wishes.length) return false;
    setWishes(next);
    return true;
  }, [wishes.length]);

  return { wishes, kotohaWishes: LOVE_EMA_KOTOHA_WISHES, addWish };
}

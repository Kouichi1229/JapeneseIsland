'use client';

/**
 * 戀愛心動島存檔中「已解鎖定情信物」的唯讀 Hook。
 *
 * 衣櫃與獎勵彈窗只需要讀取，寫入一律由 `useLoveIslandState` 的
 * `unlockKeepsake` 負責；本 Hook 監聽 `jli-love-updated` 與 storage 事件，
 * 讓衣櫃在告白事件結束後立刻看到新信物。
 */
import { useCallback, useEffect, useState } from 'react';
import { LOVE_UPDATED_EVENT, readLoveState } from '../persistence/loveStorage';
import type { LoveNpcId } from '../types';

export type LoveKeepsakeStore = {
  unlockedKeepsakes: LoveNpcId[];
  reload: () => void;
};

export function useLoveKeepsakes(): LoveKeepsakeStore {
  const [unlockedKeepsakes, setUnlockedKeepsakes] = useState<LoveNpcId[]>([]);

  const reload = useCallback(() => {
    setUnlockedKeepsakes(readLoveState().unlockedKeepsakes);
  }, []);

  useEffect(() => {
    reload();
    const onUpdated = () => reload();
    window.addEventListener(LOVE_UPDATED_EVENT, onUpdated);
    window.addEventListener('storage', onUpdated);
    return () => {
      window.removeEventListener(LOVE_UPDATED_EVENT, onUpdated);
      window.removeEventListener('storage', onUpdated);
    };
  }, [reload]);

  return { unlockedKeepsakes, reload };
}

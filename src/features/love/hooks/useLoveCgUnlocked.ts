'use client';

/**
 * 心動相簿的 CG 解鎖狀態 Hook：讀取、解鎖與徽章計數。
 *
 * 讀取時會帶入目前戀愛島存檔，讓舊玩家已達 Lv.2 的角色自動補上 `heart2` CG。
 * 存檔碼匯入（`jli-love-cg-updated`）或跨分頁變動（`storage`）時自動重新整理。
 */

import { useCallback, useEffect, useState } from 'react';
import {
  LOVE_CG_UPDATED_EVENT,
  getUnlockedLoveCgs,
  unlockLoveCg,
} from '../persistence/loveCgStorage';
import { LOVE_UPDATED_EVENT } from '../persistence/loveStorage';
import type { LoveSaveState } from '../types';

export type LoveCgUnlockedStore = {
  unlockedIds: string[];
  count: number;
  isUnlocked: (cgId: string) => boolean;
  /** 回傳是否為首次解鎖。 */
  unlock: (cgId: string) => boolean;
  refresh: () => void;
};

function sameIds(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((id, index) => id === b[index]);
}

export function useLoveCgUnlocked(loveState: LoveSaveState | null): LoveCgUnlockedStore {
  const [unlockedIds, setUnlockedIds] = useState<string[]>([]);

  const apply = useCallback((next: string[]) => {
    setUnlockedIds((previous) => (sameIds(previous, next) ? previous : next));
  }, []);

  const refresh = useCallback(() => {
    apply(getUnlockedLoveCgs(undefined, loveState));
  }, [apply, loveState]);

  useEffect(() => {
    refresh();
    const onUpdated = () => refresh();
    window.addEventListener(LOVE_CG_UPDATED_EVENT, onUpdated);
    window.addEventListener(LOVE_UPDATED_EVENT, onUpdated);
    window.addEventListener('storage', onUpdated);
    return () => {
      window.removeEventListener(LOVE_CG_UPDATED_EVENT, onUpdated);
      window.removeEventListener(LOVE_UPDATED_EVENT, onUpdated);
      window.removeEventListener('storage', onUpdated);
    };
  }, [refresh]);

  const isUnlocked = useCallback((cgId: string) => unlockedIds.includes(cgId), [unlockedIds]);

  const unlock = useCallback((cgId: string) => {
    const added = unlockLoveCg(cgId, undefined, loveState);
    if (added) refresh();
    return added;
  }, [loveState, refresh]);

  return { unlockedIds, count: unlockedIds.length, isUnlocked, unlock, refresh };
}

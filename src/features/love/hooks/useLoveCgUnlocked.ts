'use client';

/**
 * 心動相簿的 CG 解鎖狀態 Hook：讀取、解鎖與徽章計數。
 *
 * 讀取時一律以 `jli-love-island` 存檔為準，讓舊玩家已達 Lv.2～Lv.5 的角色
 * 自動補上對應 CG；除錯工具把好感度歸零後也不會被舊狀態補回來。
 * 存檔碼匯入（`jli-love-cg-updated`）或跨分頁變動（`storage`）時自動重新整理。
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  LOVE_CG_UPDATED_EVENT,
  getUnlockedLoveCgs,
  unlockLoveCg,
} from '../persistence/loveCgStorage';
import { LOVE_UPDATED_EVENT, readLoveState } from '../persistence/loveStorage';
import { loveCgRechallengeIds } from '../selectors/loveCgGate';
import type { LoveSaveState } from '../types';

export type LoveCgUnlockedStore = {
  unlockedIds: string[];
  count: number;
  isUnlocked: (cgId: string) => boolean;
  /** 回傳是否為首次解鎖。 */
  unlock: (cgId: string) => boolean;
  /** 尚未解鎖、但已達成事件等級而能重新挑戰的 CG ID（防永久錯過）。 */
  rechallengeIds: string[];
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
    // 好感度可能被除錯工具直接下修：事件發生時 React 狀態還沒更新，
    // 一律以存檔為準，才不會用舊等級把剛清掉的心動 CG 補回來。
    apply(getUnlockedLoveCgs(undefined, readLoveState()));
  }, [apply]);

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

  const rechallengeIds = useMemo(
    () => loveCgRechallengeIds(loveState, unlockedIds),
    [loveState, unlockedIds],
  );

  return { unlockedIds, count: unlockedIds.length, isUnlocked, unlock, rechallengeIds, refresh };
}

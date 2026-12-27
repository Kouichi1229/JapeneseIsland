'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  OKINAWA_EASTER_EGG_UPDATED_EVENT,
  createDefaultOkinawaEasterEggState,
  readOkinawaEasterEggState,
  unlockOkinawaEasterEgg,
  type OkinawaEasterEggId,
  type OkinawaEasterEggState,
} from '../persistence/okinawaEasterEggStorage';

/**
 * 《ポカポカGO》隱藏成就的唯一 UI 入口。
 * 元件不碰 localStorage；寫入一律經 `okinawaEasterEggStorage`。
 */
export function useOkinawaEasterEggs() {
  const [state, setState] = useState<OkinawaEasterEggState>(createDefaultOkinawaEasterEggState);
  const [ready, setReady] = useState(false);
  const stateRef = useRef(state);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    const sync = () => {
      const stored = readOkinawaEasterEggState();
      stateRef.current = stored;
      setState(stored);
    };
    sync();
    setReady(true);
    window.addEventListener('storage', sync);
    window.addEventListener(OKINAWA_EASTER_EGG_UPDATED_EVENT, sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener(OKINAWA_EASTER_EGG_UPDATED_EVENT, sync);
    };
  }, []);

  /** 回傳本次是否為「第一次解鎖」，讓頁面決定要不要彈出金色橫幅。 */
  const unlock = useCallback((id: OkinawaEasterEggId): boolean => {
    const result = unlockOkinawaEasterEgg(id);
    stateRef.current = result.state;
    setState(result.state);
    if (result.newlyUnlocked) window.dispatchEvent(new Event(OKINAWA_EASTER_EGG_UPDATED_EVENT));
    return result.newlyUnlocked;
  }, []);

  const isUnlocked = useCallback((id: OkinawaEasterEggId) => state.unlockedIds.includes(id), [state.unlockedIds]);

  return { state, ready, unlock, isUnlocked };
}

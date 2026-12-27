'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { OkinawaHandPropId, OkinawaLevelId, OkinawaSouvenirId } from '../../../data/okinawa';
import type { OkinawaShavedIceFlavorId } from '../../../data/okinawa/shavedIce';
import { OKINAWA_ADMIN_CODE, OKINAWA_UPDATED_EVENT } from '../constants';
import { applyHandPropEquip, applyHeldShavedIce, applyLevelClear } from '../progress';
import {
  createDefaultOkinawaState,
  normalizeOkinawaState,
  readOkinawaState,
  writeOkinawaState,
} from '../persistence/okinawaStorage';
import type { OkinawaSaveState } from '../types';

/**
 * 沖繩旅行島狀態的唯一入口。
 *
 * 狀態存在獨立 key `jli-okinawa`；同分頁用自訂事件同步，跨分頁用 storage 事件。
 * 所有寫入都先正規化，未知 ID 不會污染存檔。
 */
export function useOkinawaProgress() {
  const [state, setState] = useState<OkinawaSaveState>(createDefaultOkinawaState);
  const [ready, setReady] = useState(false);
  const stateRef = useRef(state);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    const sync = () => {
      const stored = readOkinawaState();
      stateRef.current = stored;
      setState(stored);
    };
    sync();
    setReady(true);
    window.addEventListener('storage', sync);
    window.addEventListener(OKINAWA_UPDATED_EVENT, sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener(OKINAWA_UPDATED_EVENT, sync);
    };
  }, []);

  const save = useCallback((update: (value: OkinawaSaveState) => OkinawaSaveState) => {
    const next = normalizeOkinawaState(update(stateRef.current));
    stateRef.current = next;
    writeOkinawaState(next);
    setState(next);
    window.dispatchEvent(new Event(OKINAWA_UPDATED_EVENT));
  }, []);

  /** 站長檢查碼；成功才開放施工中的島嶼。 */
  const unlockAdmin = useCallback((code: string): boolean => {
    if (code.trim().toUpperCase() !== OKINAWA_ADMIN_CODE.toUpperCase()) return false;
    save((value) => ({ ...value, adminUnlocked: true }));
    return true;
  }, [save]);

  /** 完成關卡並解鎖對應紀念品；回傳本次新解鎖的紀念品 ID。 */
  const completeLevel = useCallback((levelId: OkinawaLevelId): OkinawaSouvenirId | null => {
    const result = applyLevelClear(stateRef.current, levelId);
    save(() => result.state);
    return result.newlyUnlocked;
  }, [save]);

  /** 只收進圖鑑、不裝備（獎勵彈窗的「收進背包」）。 */
  const grantSouvenir = useCallback((souvenirId: OkinawaSouvenirId) => {
    save((value) => ({
      ...value,
      unlockedSouvenirIds: [...new Set([...value.unlockedSouvenirIds, souvenirId])],
    }));
  }, [save]);

  /** 裝備 3D 手持物；空字串代表空手。未解鎖的道具不會被寫入。 */
  const equipHandProp = useCallback((handProp: OkinawaHandPropId | '') => {
    save((value) => applyHandPropEquip(value, handProp));
  }, [save]);

  /** 拿起／收起刨冰（購買成功或「享用完畢」）。 */
  const setHeldShavedIce = useCallback((flavorId: OkinawaShavedIceFlavorId | null) => {
    save((value) => applyHeldShavedIce(value, flavorId));
  }, [save]);

  const reset = useCallback(() => {
    save(() => createDefaultOkinawaState());
  }, [save]);

  return {
    state,
    ready,
    unlockAdmin,
    completeLevel,
    grantSouvenir,
    equipHandProp,
    setHeldShavedIce,
    reset,
  };
}

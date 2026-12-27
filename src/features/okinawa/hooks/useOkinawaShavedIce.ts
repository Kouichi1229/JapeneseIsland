/**
 * 瀬長島刨冰攤位購買流程的 UI 狀態（不碰 localStorage）。
 *
 * 購買決策交給 `features/okinawa/engine/shavedIcePurchase.ts` 的純函式；
 * 成功扣款後才把口味寫進沖繩存檔（拿在手上），並在首次購買限定特調時
 * 解鎖「沖繩味覺冒險家」。金幣不足時只顯示親切提示，不做任何扣款。
 */
'use client';

import { useCallback, useState } from 'react';
import {
  OKINAWA_GOYA_ACHIEVEMENT_ID,
  type OkinawaShavedIceFlavorId,
} from '../../../data/okinawa/shavedIce';
import { purchaseShavedIce } from '../engine/shavedIcePurchase';
import type { OkinawaSaveState } from '../types';

export type ShavedIceNoticeKind = 'insufficient' | 'purchased';

export interface ShavedIceNotice {
  kind: ShavedIceNoticeKind;
  flavorId: OkinawaShavedIceFlavorId;
}

export interface UseOkinawaShavedIceOptions {
  state: OkinawaSaveState;
  coins: number;
  /** 由 `useProgress` 提供的嚴格扣款；不足或金額無效回傳 false。 */
  spendCoins: (amount: number) => boolean;
  /** 寫回 `jli-okinawa` 的手持刨冰欄位。 */
  onHold: (flavorId: OkinawaShavedIceFlavorId | null) => void;
  /** 目前解鎖的沖繩隱藏成就 ID。 */
  unlockedAchievementIds: readonly string[];
  /** 首次解鎖「沖繩味覺冒險家」時呼叫（頁面負責彈出慶祝橫幅）。 */
  onUnlockAchievement: () => void;
}

export function useOkinawaShavedIce({
  state,
  coins,
  spendCoins,
  onHold,
  unlockedAchievementIds,
  onUnlockAchievement,
}: UseOkinawaShavedIceOptions) {
  const [open, setOpen] = useState(false);
  const [near, setNear] = useState(false);
  const [notice, setNotice] = useState<ShavedIceNotice | null>(null);

  const openStand = useCallback(() => {
    setNotice(null);
    setOpen(true);
  }, []);

  const closeStand = useCallback(() => setOpen(false), []);

  const updateNear = useCallback((value: boolean) => setNear(value), []);

  /** 嘗試購買：嚴格檢查餘額，成功才扣款、掛上手持刨冰並解鎖成就。 */
  const buy = useCallback((flavorId: OkinawaShavedIceFlavorId): boolean => {
    const outcome = purchaseShavedIce(state, coins, flavorId, unlockedAchievementIds);
    if (!outcome.ok || !outcome.flavor) {
      setNotice({ kind: 'insufficient', flavorId });
      return false;
    }
    // 以最新的進度狀態實際扣款；競態或不足時一律中止，絕不掛上免費刨冰。
    if (!spendCoins(outcome.charged)) {
      setNotice({ kind: 'insufficient', flavorId });
      return false;
    }
    onHold(outcome.state.heldShavedIceId);
    if (outcome.unlockedAchievement) onUnlockAchievement();
    setNotice({ kind: 'purchased', flavorId });
    return true;
  }, [coins, onHold, onUnlockAchievement, spendCoins, state, unlockedAchievementIds]);

  /** 享用完畢（收起手持刨冰）。 */
  const finish = useCallback(() => {
    onHold(null);
    setNotice(null);
  }, [onHold]);

  /** 更換口味：直接打開菜單重新挑選（仍會嚴格扣款）。 */
  const change = useCallback(() => openStand(), [openStand]);

  return {
    open,
    near,
    notice,
    achievementId: OKINAWA_GOYA_ACHIEVEMENT_ID,
    openStand,
    closeStand,
    updateNear,
    buy,
    finish,
    change,
  };
}

export type OkinawaShavedIceController = ReturnType<typeof useOkinawaShavedIce>;

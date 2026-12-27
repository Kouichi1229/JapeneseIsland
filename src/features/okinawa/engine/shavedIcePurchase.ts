/**
 * 瀬長島刨冰攤位的購買規則（純計算）。
 *
 * 嚴格扣款：金幣不足時直接拒絕、不扣款、也不掛上手持刨冰；
 * 沒有錢的玩家會被引導回其他學習島嶼賺金幣。購買限定特調
 * 「ゴーヤーパインスペシャル」時回報首次解鎖隱藏成就。
 * 禁止引入 three／React／瀏覽器 API。
 */
import {
  OKINAWA_GOYA_ACHIEVEMENT_ID,
  findOkinawaShavedIceFlavor,
  type OkinawaShavedIceFlavor,
  type OkinawaShavedIceFlavorId,
} from '../../../data/okinawa/shavedIce';
import type { OkinawaSaveState } from '../types';

export type ShavedIcePurchaseReason = 'unknown-flavor' | 'insufficient-coins';

export interface ShavedIcePurchaseOutcome {
  ok: boolean;
  reason: ShavedIcePurchaseReason | null;
  /** 成功時為購買的口味；口味 ID 無效時為 null。 */
  flavor: OkinawaShavedIceFlavor | null;
  /** 本次實際扣除的金幣（失敗一律為 0）。 */
  charged: number;
  /** 扣款後的餘額（失敗時維持原餘額）。 */
  coinsLeft: number;
  /** 扣款成功後的新存檔狀態（失敗時原封不動回傳）。 */
  state: OkinawaSaveState;
  /** 這次購買是否第一次解鎖「沖繩味覺冒險家」。 */
  unlockedAchievement: boolean;
}

function sanitizeCoins(coins: number): number {
  if (!Number.isFinite(coins) || coins <= 0) return 0;
  return Math.floor(coins);
}

/**
 * 嘗試購買一杯刨冰。
 *
 * @param state 目前沖繩存檔（會帶回 `heldShavedIceId`）
 * @param coins 目前旅行金幣
 * @param flavorId 口味 ID
 * @param unlockedAchievementIds 已解鎖的沖繩隱藏成就 ID（預設空陣列）
 */
export function purchaseShavedIce(
  state: OkinawaSaveState,
  coins: number,
  flavorId: string | null | undefined,
  unlockedAchievementIds: readonly string[] = [],
): ShavedIcePurchaseOutcome {
  const flavor = findOkinawaShavedIceFlavor(flavorId);
  const balance = sanitizeCoins(coins);
  if (!flavor) {
    return {
      ok: false,
      reason: 'unknown-flavor',
      flavor: null,
      charged: 0,
      coinsLeft: balance,
      state,
      unlockedAchievement: false,
    };
  }
  if (balance < flavor.price) {
    return {
      ok: false,
      reason: 'insufficient-coins',
      flavor,
      charged: 0,
      coinsLeft: balance,
      state,
      unlockedAchievement: false,
    };
  }
  const achievementFirstTime = Boolean(flavor.unlockAchievement)
    && !unlockedAchievementIds.includes(OKINAWA_GOYA_ACHIEVEMENT_ID);
  return {
    ok: true,
    reason: null,
    flavor,
    charged: flavor.price,
    coinsLeft: balance - flavor.price,
    state: { ...state, heldShavedIceId: flavor.id },
    unlockedAchievement: achievementFirstTime,
  };
}

/** 吃完／收起手持刨冰。 */
export function finishShavedIce(state: OkinawaSaveState): OkinawaSaveState {
  if (state.heldShavedIceId === null) return state;
  return { ...state, heldShavedIceId: null };
}

/** 直接更換手上的口味（已購買過的口味才可切換；由呼叫端驗證）。 */
export function holdShavedIce(
  state: OkinawaSaveState,
  flavorId: OkinawaShavedIceFlavorId | null,
): OkinawaSaveState {
  if (!flavorId) return finishShavedIce(state);
  if (!findOkinawaShavedIceFlavor(flavorId)) return state;
  return { ...state, heldShavedIceId: flavorId };
}

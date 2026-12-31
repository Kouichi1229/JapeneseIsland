/**
 * 金澤茶街・進店狀態機的純邏輯。
 *
 * 街上 →（進門動畫＋短暫遮幕）→ 店內 →（出店動畫）→ 街上。
 * 遮幕峰值與動畫長度集中在這裡，3D 元件只把 elapsed 換成位移與黑幕透明度。
 */
import type { ShopInteriorId } from './teaStreetShopInteriors';

export type ShopVisitStage = 'street' | 'entering' | 'inside' | 'exiting';

export interface ShopVisitState {
  stage: ShopVisitStage;
  station: ShopInteriorId | null;
  /** 目前階段已經過的時間（秒）。 */
  elapsed: number;
}

export const SHOP_VISIT_TIMING = {
  /** 走進店裡：門口到落點 2m，約一秒走完。 */
  enterSeconds: 1.1,
  exitSeconds: 0.8,
  /** 進門最後 0.42 秒才開始壓黑幕，避免玩家看不到自己走進門。 */
  enterVeilSeconds: 0.42,
  /** 出店時黑幕在前 30% 時間內壓滿，鏡頭穿過立面時已經看不到牆。 */
  exitVeilRatio: 0.3,
  /** 換場後黑幕淡出的時間。 */
  veilFadeSeconds: 0.34,
  veilPeak: 0.92,
} as const;

export const INITIAL_SHOP_VISIT: ShopVisitState = { stage: 'street', station: null, elapsed: 0 };

export function beginShopEnter(state: ShopVisitState, station: ShopInteriorId): ShopVisitState {
  if (state.stage === 'entering' || state.stage === 'inside') return state;
  return { stage: 'entering', station, elapsed: 0 };
}

export function beginShopExit(state: ShopVisitState): ShopVisitState {
  if (state.stage !== 'inside') return state;
  return { stage: 'exiting', station: state.station, elapsed: 0 };
}

function durationOf(stage: ShopVisitStage): number {
  const { enterSeconds, exitSeconds, veilFadeSeconds } = SHOP_VISIT_TIMING;
  if (stage === 'entering') return enterSeconds;
  if (stage === 'exiting') return exitSeconds;
  return veilFadeSeconds;
}

/** 推進一個時間步：動畫跑完就切到下一階段，店內與街上只留在原地淡出黑幕。 */
export function stepShopVisit(state: ShopVisitState, delta: number): ShopVisitState {
  if (state.stage === 'street' || !state.station) return state;
  const elapsed = Math.min(durationOf(state.stage), state.elapsed + Math.max(0, delta));
  if (elapsed === state.elapsed) return state;
  if (elapsed < durationOf(state.stage)) return { ...state, elapsed };
  if (state.stage === 'entering') return { stage: 'inside', station: state.station, elapsed: 0 };
  if (state.stage === 'exiting') return { stage: 'street', station: null, elapsed: 0 };
  return { ...state, elapsed };
}

/** 進店／出店動畫進度：0 在街上、1 在店內落點。 */
export function shopVisitProgress(state: ShopVisitState): number {
  const { enterSeconds, exitSeconds } = SHOP_VISIT_TIMING;
  if (state.stage === 'entering') return Math.min(1, state.elapsed / enterSeconds);
  if (state.stage === 'inside') return 1;
  if (state.stage === 'exiting') return Math.max(0, 1 - state.elapsed / exitSeconds);
  return 0;
}

/** 黑幕透明度：進門最後一刻壓滿、換場後淡出，玩家看不到穿牆的一瞬。 */
export function shopVisitVeil(state: ShopVisitState): number {
  const { enterSeconds, enterVeilSeconds, exitSeconds, exitVeilRatio, veilFadeSeconds, veilPeak } = SHOP_VISIT_TIMING;
  const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
  if (state.stage === 'entering') {
    const start = enterSeconds - enterVeilSeconds;
    return veilPeak * clamp01((state.elapsed - start) / enterVeilSeconds);
  }
  if (state.stage === 'exiting') {
    return veilPeak * clamp01(state.elapsed / (exitSeconds * exitVeilRatio));
  }
  if (!state.station) return 0;
  return veilPeak * (1 - clamp01(state.elapsed / veilFadeSeconds));
}

/** 只有店內（含進出動畫）才需要顯示室內場景。 */
export function shopVisitInteriorId(state: ShopVisitState): ShopInteriorId | null {
  return state.stage === 'street' ? null : state.station;
}

/** 動畫與黑幕都跑完了：沙盒可以停掉逐幀推進，不必每一幀重繪。 */
export function shopVisitSettled(state: ShopVisitState): boolean {
  if (state.stage === 'entering' || state.stage === 'exiting') return false;
  return state.elapsed >= SHOP_VISIT_TIMING.veilFadeSeconds;
}

export function shopVisitDialogueBlocked(state: ShopVisitState): boolean {
  return state.stage === 'entering' || state.stage === 'exiting';
}

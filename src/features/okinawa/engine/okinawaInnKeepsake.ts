/**
 * 住宿劇情第三幕「三線書籤」紀念品演出的時間軸（純計算）。
 *
 * 演出三段：書籤從老闆娘手上飛向玩家、在眼前放大停留、最後收進右下角背包。
 * UI 只依相位切換 CSS 過場，時間長度全部由此檔決定。
 * 本檔禁止引入 React／three／瀏覽器 API。
 */

export type OkinawaInnKeepsakePhase = 'hidden' | 'spawn' | 'flying' | 'holding' | 'stowing' | 'done';

export const OKINAWA_INN_KEEPSAKE_TIMELINE = {
  /** 書籤離開老闆娘、飛到玩家眼前的時間。 */
  flyMs: 900,
  /** 在玩家眼前放大停留，讓人看清三線造型。 */
  holdMs: 1200,
  /** 縮小收進右下角背包。 */
  stowMs: 700,
} as const;

export const OKINAWA_INN_KEEPSAKE_TOTAL_MS =
  OKINAWA_INN_KEEPSAKE_TIMELINE.flyMs + OKINAWA_INN_KEEPSAKE_TIMELINE.holdMs + OKINAWA_INN_KEEPSAKE_TIMELINE.stowMs;

/** 依演出經過毫秒數回傳相位；負值代表掛載後還沒起飛的第一幀。 */
export function okinawaInnKeepsakePhaseAt(elapsedMs: number): OkinawaInnKeepsakePhase {
  if (!Number.isFinite(elapsedMs)) return 'done';
  if (elapsedMs < 0) return 'spawn';
  if (elapsedMs < OKINAWA_INN_KEEPSAKE_TIMELINE.flyMs) return 'flying';
  if (elapsedMs < OKINAWA_INN_KEEPSAKE_TIMELINE.flyMs + OKINAWA_INN_KEEPSAKE_TIMELINE.holdMs) return 'holding';
  if (elapsedMs < OKINAWA_INN_KEEPSAKE_TOTAL_MS) return 'stowing';
  return 'done';
}

/** 書籤與「獲得紀念品」字卡在起飛後才出現，收進背包的瞬間淡出。 */
export function isOkinawaInnKeepsakeCaptionVisible(phase: OkinawaInnKeepsakePhase): boolean {
  return phase === 'flying' || phase === 'holding' || phase === 'stowing';
}

/** 背包在停留階段先淡淡亮起當作目的地提示，收納瞬間放大接住書籤。 */
export function isOkinawaInnKeepsakeBagVisible(phase: OkinawaInnKeepsakePhase): boolean {
  return phase === 'holding' || phase === 'stowing';
}

/**
 * 住宿劇情第三幕「三線書籤」獲得演出的時間軸（純計算）。
 *
 * 動森式三段演出：書籤在玩家頭頂升起放大 → 置中停留 1.5 秒 → 縮小收進口袋。
 * UI 與 3D 書籤都只依相位／縮放比例切換，時間長度全部由此檔決定。
 * 本檔禁止引入 React／three／瀏覽器 API。
 */

export type OkinawaInnKeepsakePhase = 'hidden' | 'rising' | 'holding' | 'stowing' | 'done';

export const OKINAWA_INN_KEEPSAKE_TIMELINE = {
  /** 書籤從玩家胸前升到頭頂、同時放大到全尺寸。 */
  riseMs: 360,
  /** 在玩家頭頂置中放大展示 1.5 秒，讓人看清三線造型。 */
  holdMs: 1500,
  /** 縮小收進口袋。 */
  stowMs: 620,
} as const;

export const OKINAWA_INN_KEEPSAKE_TOTAL_MS =
  OKINAWA_INN_KEEPSAKE_TIMELINE.riseMs
  + OKINAWA_INN_KEEPSAKE_TIMELINE.holdMs
  + OKINAWA_INN_KEEPSAKE_TIMELINE.stowMs;

/** 展示時的最大放大倍率與收進口袋時的最小倍率。 */
export const OKINAWA_INN_KEEPSAKE_PEAK_SCALE = 2.4;
export const OKINAWA_INN_KEEPSAKE_STOW_SCALE = 0.12;

/** 依演出經過毫秒數回傳相位；負值或非有限值代表尚未開始。 */
export function okinawaInnKeepsakePhaseAt(elapsedMs: number): OkinawaInnKeepsakePhase {
  if (!Number.isFinite(elapsedMs) || elapsedMs < 0) return 'hidden';
  if (elapsedMs < OKINAWA_INN_KEEPSAKE_TIMELINE.riseMs) return 'rising';
  if (elapsedMs < OKINAWA_INN_KEEPSAKE_TIMELINE.riseMs + OKINAWA_INN_KEEPSAKE_TIMELINE.holdMs) return 'holding';
  if (elapsedMs < OKINAWA_INN_KEEPSAKE_TOTAL_MS) return 'stowing';
  return 'done';
}

function easeOutCubic(t: number): number {
  const clamped = Math.min(1, Math.max(0, t));
  return 1 - (1 - clamped) ** 3;
}

function easeInCubic(t: number): number {
  const clamped = Math.min(1, Math.max(0, t));
  return clamped ** 3;
}

/** 書籤縮放倍率：升起放大、停留保持峰值、最後縮小收進口袋。 */
export function okinawaInnKeepsakeScaleAt(elapsedMs: number): number {
  const { riseMs, holdMs, stowMs } = OKINAWA_INN_KEEPSAKE_TIMELINE;
  if (!Number.isFinite(elapsedMs) || elapsedMs < 0) return 0;
  if (elapsedMs < riseMs) {
    return 0.35 + (OKINAWA_INN_KEEPSAKE_PEAK_SCALE - 0.35) * easeOutCubic(elapsedMs / riseMs);
  }
  if (elapsedMs < riseMs + holdMs) return OKINAWA_INN_KEEPSAKE_PEAK_SCALE;
  if (elapsedMs < OKINAWA_INN_KEEPSAKE_TOTAL_MS) {
    const t = (elapsedMs - riseMs - holdMs) / stowMs;
    return OKINAWA_INN_KEEPSAKE_PEAK_SCALE
      + (OKINAWA_INN_KEEPSAKE_STOW_SCALE - OKINAWA_INN_KEEPSAKE_PEAK_SCALE) * easeInCubic(t);
  }
  return 0;
}

/** 書籤相對玩家頭頂的額外上浮量（0 → 0.35m），收納時回到胸口。 */
export function okinawaInnKeepsakeLiftAt(elapsedMs: number): number {
  const { riseMs, holdMs } = OKINAWA_INN_KEEPSAKE_TIMELINE;
  if (!Number.isFinite(elapsedMs) || elapsedMs < 0) return 0;
  if (elapsedMs < riseMs) return 0.35 * easeOutCubic(elapsedMs / riseMs);
  if (elapsedMs < riseMs + holdMs) return 0.35;
  return 0.35 * (1 - Math.min(1, (elapsedMs - riseMs - holdMs) / OKINAWA_INN_KEEPSAKE_TIMELINE.stowMs));
}

/** 字卡從書籤升起到收進口袋都保持可見。 */
export function isOkinawaInnKeepsakeCaptionVisible(phase: OkinawaInnKeepsakePhase): boolean {
  return phase === 'rising' || phase === 'holding' || phase === 'stowing';
}

/** 演出結束後書籤就變成右手手提物。 */
export function isOkinawaInnKeepsakeHeldAt(elapsedMs: number): boolean {
  return Number.isFinite(elapsedMs) && elapsedMs >= OKINAWA_INN_KEEPSAKE_TOTAL_MS;
}

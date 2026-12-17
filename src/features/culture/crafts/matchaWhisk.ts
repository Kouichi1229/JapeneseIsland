/**
 * 抹茶點茶（茶筅）小遊戲的純邏輯。
 *
 * 力道條必須維持在綠色區間累計 5 秒；上下刷動與節奏點擊共用同一組狀態，
 * 因此桌機滑鼠與手機觸控的判定結果一致，驗證腳本也能直接驅動。
 */

export const MATCHA_WHISK_TARGET_MS = 5000;
export const MATCHA_WHISK_ZONE = { min: 0.45, max: 0.78 } as const;
/**
 * 力道不是「加起來只會愈來愈大」：沒有刷動時會指數回落到基線 0.35（低於綠色區間），
 * 因此穩定落在綠色區間的唯一方法是維持節奏（約每 0.4–1.0 秒一次刷動）。
 */
export const MATCHA_FORCE_BASELINE = 0.35;
export const MATCHA_FORCE_DECAY_PER_SEC = 1.25;
export const MATCHA_STROKE_FORCE = 0.26;
export const MATCHA_RHYTHM_FORCE = 0.26;

export interface WhiskState {
  /** 0（沒力）～1（用力過猛）。 */
  force: number;
  /** 力道維持在綠色區間的累計毫秒。 */
  inZoneMs: number;
}

export function createWhiskState(): WhiskState {
  return { force: 0, inZoneMs: 0 };
}

export function isInWhiskZone(force: number): boolean {
  return force >= MATCHA_WHISK_ZONE.min && force <= MATCHA_WHISK_ZONE.max;
}

function clampForce(force: number): number {
  if (!Number.isFinite(force)) return 0;
  return Math.min(1, Math.max(0, force));
}

/** 一次刷動／一次節奏點擊：把力道往上推。 */
export function strokeWhisk(state: WhiskState, amount: number = MATCHA_STROKE_FORCE): WhiskState {
  return { ...state, force: clampForce(state.force + amount) };
}

/** 推進一幀：先依當下力道累計綠色區間時間，再讓力道指數回落到基線。 */
export function tickWhisk(state: WhiskState, deltaMs: number): WhiskState {
  const delta = Math.min(120, Math.max(0, deltaMs));
  const inZoneMs = isInWhiskZone(state.force) ? state.inZoneMs + delta : state.inZoneMs;
  const decayed = MATCHA_FORCE_BASELINE
    + (state.force - MATCHA_FORCE_BASELINE) * Math.exp(-(MATCHA_FORCE_DECAY_PER_SEC * delta) / 1000);
  return { force: clampForce(decayed), inZoneMs };
}

export function whiskProgress(state: WhiskState): number {
  return Math.min(1, state.inZoneMs / MATCHA_WHISK_TARGET_MS);
}

export function whiskRemainingMs(state: WhiskState): number {
  return Math.max(0, MATCHA_WHISK_TARGET_MS - state.inZoneMs);
}

export function isWhiskComplete(state: WhiskState): boolean {
  return state.inZoneMs >= MATCHA_WHISK_TARGET_MS;
}

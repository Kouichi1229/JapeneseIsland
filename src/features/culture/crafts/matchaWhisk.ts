/**
 * 抹茶點茶（茶筅）小遊戲的純邏輯。
 *
 * 判定不看計時，而是看「指標移動速度」與「方向折返次數」：
 * 每次在 X 或 Y 軸上以足夠速度反向刷動，才算一次有效刷茶（模擬 M／W 字形手腕）。
 * 桌機滑鼠與手機觸控共用同一組數學，驗證腳本可直接餵入取樣點驅動。
 */

export const MATCHA_BOWL_SIZE = 200;
/** 完成一碗茶需要的有效方向折返次數。 */
export const MATCHA_WHISK_TARGET_STROKES = 24;
/** 低於此速度（畫布單位／毫秒）的移動不算有效刷動。 */
export const MATCHA_WHISK_MIN_SPEED = 0.16;
/** 單一取樣至少要移動這麼多畫布單位，才更新方向，避免手指抖動誤判。 */
export const MATCHA_WHISK_MIN_AXIS_DELTA = 1.5;
/** 兩次有效折返的最短間隔，避免同一甩動被重複計數。 */
export const MATCHA_WHISK_MIN_REVERSAL_MS = 70;
/** 兩次取樣的最大時間差；分頁切換等長停頓不應產生巨大瞬時速度。 */
export const MATCHA_WHISK_MAX_SAMPLE_MS = 120;

export type WhiskAxis = "x" | "y";

export interface WhiskSample {
  /** 畫布座標（0–200）。 */
  x: number;
  y: number;
  /** performance.now() 毫秒。 */
  t: number;
}

export interface WhiskMotionState {
  lastX: number | null;
  lastY: number | null;
  lastT: number | null;
  velocityX: number;
  velocityY: number;
  speed: number;
  axis: WhiskAxis | null;
  direction: -1 | 0 | 1;
  /** 有效方向折返次數。 */
  strokes: number;
  reversals: number;
  lastReversalAt: number | null;
  active: boolean;
}

export function createWhiskMotion(): WhiskMotionState {
  return {
    lastX: null,
    lastY: null,
    lastT: null,
    velocityX: 0,
    velocityY: 0,
    speed: 0,
    axis: null,
    direction: 0,
    strokes: 0,
    reversals: 0,
    lastReversalAt: null,
    active: false,
  };
}

export function resetWhiskMotion(state: WhiskMotionState = createWhiskMotion()): WhiskMotionState {
  return { ...createWhiskMotion(), strokes: state.strokes };
}

/**
 * 餵入一個指標取樣點。第一次取樣只建立基準，之後才開始判定速度與折返。
 */
export function sampleWhiskMotion(state: WhiskMotionState, sample: WhiskSample): WhiskMotionState {
  const { x, y, t } = sample;
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(t)) return state;
  if (state.lastX === null || state.lastY === null || state.lastT === null) {
    return { ...state, lastX: x, lastY: y, lastT: t, active: true };
  }

  const dt = Math.min(MATCHA_WHISK_MAX_SAMPLE_MS, Math.max(1, t - state.lastT));
  const dx = x - state.lastX;
  const dy = y - state.lastY;
  const rawVx = dx / dt;
  const rawVy = dy / dt;
  const velocityX = state.velocityX * 0.4 + rawVx * 0.6;
  const velocityY = state.velocityY * 0.4 + rawVy * 0.6;
  const speed = Math.hypot(velocityX, velocityY);
  const rawSpeed = Math.hypot(rawVx, rawVy);

  const useX = Math.abs(dx) >= Math.abs(dy);
  const delta = useX ? dx : dy;
  let axis = state.axis;
  let direction = state.direction;
  if (Math.abs(delta) >= MATCHA_WHISK_MIN_AXIS_DELTA) {
    axis = useX ? "x" : "y";
    direction = delta > 0 ? 1 : -1;
  }

  let strokes = state.strokes;
  let reversals = state.reversals;
  let lastReversalAt = state.lastReversalAt;
  const sameAxis = axis !== null && state.axis === axis;
  const flipped = sameAxis && state.direction !== 0 && direction !== state.direction;
  const spaced = lastReversalAt === null || t - lastReversalAt >= MATCHA_WHISK_MIN_REVERSAL_MS;
  if (flipped && spaced && rawSpeed >= MATCHA_WHISK_MIN_SPEED) {
    strokes += 1;
    reversals += 1;
    lastReversalAt = t;
  }

  return {
    lastX: x,
    lastY: y,
    lastT: t,
    velocityX,
    velocityY,
    speed,
    axis,
    direction,
    strokes,
    reversals,
    lastReversalAt,
    active: true,
  };
}

/** 0–1 刷茶進度（用於泡沫層與進度條）。 */
export function whiskMotionProgress(state: WhiskMotionState): number {
  return Math.min(1, state.strokes / MATCHA_WHISK_TARGET_STROKES);
}

export function isWhiskMotionComplete(state: WhiskMotionState): boolean {
  return state.strokes >= MATCHA_WHISK_TARGET_STROKES;
}

/** 0–1 瞬時刷動強度，供茶筅傾斜與泡沫光澤使用。 */
export function whiskMotionIntensity(state: WhiskMotionState): number {
  const normalized = state.speed / (MATCHA_WHISK_MIN_SPEED * 4);
  return Math.min(1, Math.max(0, normalized));
}

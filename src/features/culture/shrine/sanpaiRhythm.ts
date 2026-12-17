/**
 * 賽錢箱節奏投幣的純邏輯（不碰 DOM，方便 verify:culture 驗證）。
 *
 * 判定條是一條垂直軌道：五円硬幣游標以三角波在 0（底部）與 1（頂部）之間往返，
 * 綠色成功區間固定在軌道中央。連續失誤 2 次就把區間加寬，避免玩家卡在投幣步驟。
 */

/** 游標一趟來回（底→頂→底）的毫秒數。 */
export const SANPAI_RHYTHM_PERIOD_MS = 2000;
/** 綠色成功區間的初始半高（整條軌道為 1）。 */
export const SANPAI_RHYTHM_BASE_HALF = 0.1;
/** 連續失誤 2 次後加寬的幅度。 */
export const SANPAI_RHYTHM_WIDEN_STEP = 0.055;
/** 加寬上限，避免整條軌道都變成成功區。 */
export const SANPAI_RHYTHM_MAX_HALF = 0.3;
export const SANPAI_RHYTHM_MISS_STREAK_TO_WIDEN = 2;
/** 綠色成功區間的中心位置。 */
export const SANPAI_RHYTHM_ZONE_CENTER = 0.5;

export interface SanpaiRhythmState {
  /** 目前綠色成功區間半高。 */
  half: number;
  /** 目前連續失誤次數（命中或加寬後歸零）。 */
  missStreak: number;
  hits: number;
  misses: number;
  /** 已放寬次數，供 UI 提示。 */
  widenCount: number;
}

export interface SanpaiRhythmResolution {
  state: SanpaiRhythmState;
  hit: boolean;
  /** 這一次失誤是否觸發了區間放寬。 */
  widened: boolean;
}

export interface SanpaiRhythmZone {
  /** 區間下緣（0 底部）。 */
  from: number;
  /** 區間上緣（1 頂部）。 */
  to: number;
}

export function createSanpaiRhythmState(): SanpaiRhythmState {
  return {
    half: SANPAI_RHYTHM_BASE_HALF,
    missStreak: 0,
    hits: 0,
    misses: 0,
    widenCount: 0,
  };
}

/** 三角波：elapsed=0 → 0（底部）、半週期 → 1（頂部）、整週期 → 0。 */
export function rhythmCursorAt(elapsedMs: number, period = SANPAI_RHYTHM_PERIOD_MS): number {
  const safePeriod = period > 0 ? period : SANPAI_RHYTHM_PERIOD_MS;
  const phase = (((elapsedMs % safePeriod) + safePeriod) % safePeriod) / safePeriod;
  return phase <= 0.5 ? phase * 2 : 2 - phase * 2;
}

export function rhythmZoneBounds(
  half: number,
  center = SANPAI_RHYTHM_ZONE_CENTER,
): SanpaiRhythmZone {
  const safeHalf = Math.min(SANPAI_RHYTHM_MAX_HALF, Math.max(0, half));
  return {
    from: Math.max(0, center - safeHalf),
    to: Math.min(1, center + safeHalf),
  };
}

export function isRhythmHit(
  cursor: number,
  half: number,
  center = SANPAI_RHYTHM_ZONE_CENTER,
): boolean {
  const zone = rhythmZoneBounds(half, center);
  return cursor >= zone.from && cursor <= zone.to;
}

export function resolveRhythmAttempt(
  state: SanpaiRhythmState,
  cursor: number,
): SanpaiRhythmResolution {
  if (isRhythmHit(cursor, state.half)) {
    return {
      state: { ...state, hits: state.hits + 1, missStreak: 0 },
      hit: true,
      widened: false,
    };
  }

  const missStreak = state.missStreak + 1;
  if (missStreak >= SANPAI_RHYTHM_MISS_STREAK_TO_WIDEN) {
    const half = Math.min(
      SANPAI_RHYTHM_MAX_HALF,
      Number((state.half + SANPAI_RHYTHM_WIDEN_STEP).toFixed(3)),
    );
    return {
      state: {
        ...state,
        half,
        missStreak: 0,
        misses: state.misses + 1,
        widenCount: half > state.half ? state.widenCount + 1 : state.widenCount,
      },
      hit: false,
      widened: half > state.half,
    };
  }

  return {
    state: { ...state, misses: state.misses + 1, missStreak },
    hit: false,
    widened: false,
  };
}

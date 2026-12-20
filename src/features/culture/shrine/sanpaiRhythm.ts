/**
 * 賽錢箱節奏投幣的純邏輯（不碰 DOM，方便 verify:culture 驗證）。
 *
 * 判定條是一條垂直軌道：五円硬幣游標以三角波在 0（底部）與 1（頂部）之間往返，
 * 綠色成功區間固定在軌道中央。連續失誤 2 次就把區間加寬，避免玩家卡在投幣步驟。
 *
 * 同一支檔案也提供拜殿拍手的節奏計畫：一般神社為「二拜二拍手一拜」，
 * 出雲大社切換為「二拜四拍手一拜」的古禮（4 次拍手判定）。
 */

import { getSanpaiVariant, isSanpaiVariantException, IZUMO_ANCIENT_RITE } from "@/data/culture/shrineRituals";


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

// ---------------------------------------------------------------- 拍手節奏計畫

/** 一般神社兩拍手的最短間隔（毫秒），避免連點造成節奏判定失真。 */
export const SANPAI_CLAP_MIN_GAP_MS = 240;
/** 出雲古禮四拍手的節奏較緊湊，間隔略短。 */
export const SANPAI_ANCIENT_CLAP_MIN_GAP_MS = 210;

export interface SanpaiClapPlan {
  shrineId?: string;
  /** 需要完成的拍手次數（一般 2、出雲 4）。 */
  clapCount: number;
  /** 是否為出雲大社的「二拜四拍手一拜」古禮。 */
  isAncientRite: boolean;
  summaryZh: string;
  chantJa: string;
  /** 兩次拍手之間的最短間隔。 */
  minGapMs: number;
  guideZh: string;
  ancientNoteJa?: string;
  ancientNoteZh?: string;
}

/**
 * 依 shrineId 產生拍手計畫。出雲大社自動切換為 4 次拍手並附古禮提示，
 * 其餘 7 座神社維持「二拜二拍手一拜」。
 */
export function getSanpaiClapPlan(shrineId?: string): SanpaiClapPlan {
  const variant = getSanpaiVariant(shrineId);
  const ancient = isSanpaiVariantException(shrineId);
  return {
    shrineId,
    clapCount: variant.clapCount,
    isAncientRite: ancient,
    summaryZh: variant.summaryZh,
    chantJa: ancient ? IZUMO_ANCIENT_RITE.chantJa : "二拝・二拍手・一拝",
    minGapMs: ancient ? SANPAI_ANCIENT_CLAP_MIN_GAP_MS : SANPAI_CLAP_MIN_GAP_MS,
    guideZh: ancient
      ? "出雲古禮要拍四次手：二拜之後，穩定地拍手四次，再一次深拜。"
      : "二拜之後，雙手合十拍手兩次，聲音清脆即可。",
    ancientNoteJa: ancient ? IZUMO_ANCIENT_RITE.bodyJa : undefined,
    ancientNoteZh: ancient ? IZUMO_ANCIENT_RITE.bodyZh : undefined,
  };
}

/** 拍手次數是否已達計畫目標。 */
export function isClapCountComplete(claps: number, plan: SanpaiClapPlan): boolean {
  return claps >= plan.clapCount;
}

/** 依兩次拍手的間隔判定節奏，太快會提示放慢。 */
export function clapPaceVerdict(gapMs: number, plan: SanpaiClapPlan): "ok" | "too-fast" {
  return gapMs < plan.minGapMs ? "too-fast" : "ok";
}

/**
 * 白川鄉接駁巴士的乘車狀態機（純計算）。
 *
 * 轉場固定 3.4 秒：關門 0.6 秒 → 雪夜巡航 → 進站 0.7 秒停穩。
 * 本單暫不串接語音，車內廣播字幕直接讀 `data/shirakawa/busRoute.ts`。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import type { ShirakawaZoneId } from '../../../data/shirakawa/zones';

export const SHIRAKAWA_BUS_RIDE_SECONDS = 3.4;
export const SHIRAKAWA_BUS_BOARDING_SECONDS = 0.6;
export const SHIRAKAWA_BUS_ARRIVAL_SECONDS = 0.7;

export type ShirakawaBusPhase = 'idle' | 'boarding' | 'riding' | 'arriving' | 'arrived';

export interface ShirakawaBusRideState {
  phase: ShirakawaBusPhase;
  from: ShirakawaZoneId | null;
  to: ShirakawaZoneId | null;
  elapsed: number;
}

export function createShirakawaBusIdle(): ShirakawaBusRideState {
  return { phase: 'idle', from: null, to: null, elapsed: 0 };
}

/** 同站不發車：回傳 idle，面板才不會演出空轉的過場。 */
export function beginShirakawaBusRide(
  from: ShirakawaZoneId,
  to: ShirakawaZoneId,
): ShirakawaBusRideState {
  if (from === to) return createShirakawaBusIdle();
  return { phase: 'boarding', from, to, elapsed: 0 };
}

function phaseForElapsed(elapsed: number): ShirakawaBusPhase {
  if (elapsed < SHIRAKAWA_BUS_BOARDING_SECONDS) return 'boarding';
  if (elapsed < SHIRAKAWA_BUS_RIDE_SECONDS - SHIRAKAWA_BUS_ARRIVAL_SECONDS) return 'riding';
  if (elapsed < SHIRAKAWA_BUS_RIDE_SECONDS) return 'arriving';
  return 'arrived';
}

export function advanceShirakawaBusRide(
  state: ShirakawaBusRideState,
  delta: number,
): ShirakawaBusRideState {
  if (state.phase === 'idle' || state.phase === 'arrived') return state;
  const elapsed = Math.min(SHIRAKAWA_BUS_RIDE_SECONDS, state.elapsed + Math.max(0, delta));
  return { ...state, elapsed, phase: phaseForElapsed(elapsed) };
}

/** 0 → 1 的行進比例：關門與進站各自停住，只有巡航段真的前進。 */
export function shirakawaBusProgress(state: ShirakawaBusRideState): number {
  const travel = SHIRAKAWA_BUS_RIDE_SECONDS - SHIRAKAWA_BUS_BOARDING_SECONDS;
  const ratio = (state.elapsed - SHIRAKAWA_BUS_BOARDING_SECONDS) / travel;
  const clamped = Math.min(1, Math.max(0, ratio));
  return clamped * clamped * (3 - 2 * clamped);
}

export function isShirakawaBusArrived(state: ShirakawaBusRideState): boolean {
  return state.phase === 'arrived';
}

/**
 * ゆいレール 乘車演出時間軸（純計算）。
 *
 * 11.5 秒完整節奏：發車關門 1.5 秒 → 高架巡航賞景 8.2 秒 → 減速進站停穩 1.8 秒。
 * 拉長後的巡航段足以讓 AivisSpeech 站員廣播整句播完，列車才平穩進站切圖。
 * 列車位置、車內廣播、LED 跑馬燈與字幕都讀同一條時間軸，因此三者永遠同步。
 * 本檔只放秒數與階段判斷，禁止引入 three／React／瀏覽器 API。
 */

/** 關門發車（列車尚未移動）的秒數。 */
export const OKINAWA_RAIL_BOARDING_SECONDS = 1.5;
/** 高架巡航賞景的秒數。 */
export const OKINAWA_RAIL_CRUISE_SECONDS = 8.2;
/** 減速進站停穩的秒數。 */
export const OKINAWA_RAIL_ARRIVAL_SECONDS = 1.8;
/** 整段乘車演出長度。 */
export const OKINAWA_RAIL_RIDE_TOTAL_SECONDS = OKINAWA_RAIL_BOARDING_SECONDS
  + OKINAWA_RAIL_CRUISE_SECONDS
  + OKINAWA_RAIL_ARRIVAL_SECONDS;

export type OkinawaRailRideStage = 'boarding' | 'cruise' | 'arriving';

export interface OkinawaRailStageWindow {
  stage: OkinawaRailRideStage;
  start: number;
  end: number;
  seconds: number;
}

/** 三階段時間窗；進站階段的終點就是整段演出的終點。 */
export const OKINAWA_RAIL_STAGE_WINDOWS: readonly OkinawaRailStageWindow[] = [
  { stage: 'boarding', start: 0, end: OKINAWA_RAIL_BOARDING_SECONDS, seconds: OKINAWA_RAIL_BOARDING_SECONDS },
  {
    stage: 'cruise',
    start: OKINAWA_RAIL_BOARDING_SECONDS,
    end: OKINAWA_RAIL_BOARDING_SECONDS + OKINAWA_RAIL_CRUISE_SECONDS,
    seconds: OKINAWA_RAIL_CRUISE_SECONDS,
  },
  {
    stage: 'arriving',
    start: OKINAWA_RAIL_BOARDING_SECONDS + OKINAWA_RAIL_CRUISE_SECONDS,
    end: OKINAWA_RAIL_RIDE_TOTAL_SECONDS,
    seconds: OKINAWA_RAIL_ARRIVAL_SECONDS,
  },
];

/** 進站減速開始的秒數：1.5 + 8.2 = 9.7 秒。 */
export const OKINAWA_RAIL_ARRIVING_START_SECONDS = OKINAWA_RAIL_BOARDING_SECONDS + OKINAWA_RAIL_CRUISE_SECONDS;

/** 依演出秒數取得目前階段；超出範圍時夾在頭尾。 */
export function okinawaRailRideStageAt(elapsed: number): OkinawaRailRideStage {
  if (!Number.isFinite(elapsed) || elapsed < OKINAWA_RAIL_BOARDING_SECONDS) return 'boarding';
  if (elapsed >= OKINAWA_RAIL_ARRIVING_START_SECONDS) return 'arriving';
  return 'cruise';
}

/** 目前階段內的 0→1 進度；用來點亮 LED 與切換字幕節奏。 */
export function okinawaRailStageProgress(elapsed: number): number {
  const stage = okinawaRailRideStageAt(elapsed);
  const window = OKINAWA_RAIL_STAGE_WINDOWS.find((entry) => entry.stage === stage);
  if (!window || window.seconds <= 0) return 1;
  if (!Number.isFinite(elapsed)) return 0;
  if (elapsed >= window.end) return 1;
  const clamped = Math.max(window.start, elapsed);
  return (clamped - window.start) / window.seconds;
}

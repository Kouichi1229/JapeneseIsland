/**
 * ゆいレール 乘車演出時間軸（純計算）。
 *
 * 時間軸不再固定 11.5 秒，而是**由目的地站員廣播的實測長度反推**：
 * 關門發車 1.5 秒 → 高架巡航 → 進站減速 1.8 秒停穩，
 * 整段長度＝廣播長度＋0.4 秒收尾，因此廣播一定講完才到站。
 * 沒有音檔時（缺檔／被瀏覽器擋下／玩家關閉音效）改用字幕字數估算，
 * 演出照樣跑完，字幕、LED 跑馬燈與列車位置永遠同步。
 *
 * 本檔只放秒數計畫與階段判斷，禁止引入 three／React／瀏覽器 API。
 */
import {
  OKINAWA_RAIL_BROADCAST_AUDIO_SECONDS,
  okinawaRailBroadcast,
  type OkinawaRailBroadcastId,
} from './okinawaRailBroadcast';
import {
  broadcastRideProgressAt,
  planBroadcastRide,
  type OkinawaBroadcastRidePlan,
} from './okinawaBroadcastTiming';

/** 關門發車（列車尚未移動）的秒數。 */
export const OKINAWA_RAIL_BOARDING_SECONDS = 1.5;
/** 進站減速到停穩的秒數；永遠是整段演出的最後 1.8 秒。 */
export const OKINAWA_RAIL_ARRIVAL_SECONDS = 1.8;
/** 巡航段最短秒數（廣播太短時的保底賞景時間）。 */
export const OKINAWA_RAIL_MIN_CRUISE_SECONDS = 4;

export interface OkinawaRailTimingPlan extends OkinawaBroadcastRidePlan {
  broadcastId: OkinawaRailBroadcastId;
}

export interface OkinawaRailTimingOptions {
  /** `false` 代表這段車沒有音檔可用，改用字幕估算長度。 */
  audio?: boolean;
}

/** 目的地對應的三段時間軸；同一站永遠得到同一份計畫。 */
export function okinawaRailTimingPlan(
  id: OkinawaRailBroadcastId,
  options: OkinawaRailTimingOptions = {},
): OkinawaRailTimingPlan {
  const broadcast = okinawaRailBroadcast(id);
  return {
    broadcastId: id,
    ...planBroadcastRide({
      audioSeconds: options.audio === false ? null : OKINAWA_RAIL_BROADCAST_AUDIO_SECONDS[id],
      subtitle: broadcast.lineJa,
      boardingSeconds: OKINAWA_RAIL_BOARDING_SECONDS,
      arrivalSeconds: OKINAWA_RAIL_ARRIVAL_SECONDS,
      minCruiseSeconds: OKINAWA_RAIL_MIN_CRUISE_SECONDS,
    }),
  };
}

export type OkinawaRailRideStage = 'boarding' | 'cruise' | 'arriving';

export interface OkinawaRailStageWindow {
  stage: OkinawaRailRideStage;
  start: number;
  end: number;
  seconds: number;
}

/** 三階段時間窗；進站階段的終點就是列車停穩的時間點。 */
export function okinawaRailStageWindows(plan: OkinawaRailTimingPlan): readonly OkinawaRailStageWindow[] {
  const arrivingStart = plan.arrivingStartSeconds;
  return [
    { stage: 'boarding', start: 0, end: plan.boardingSeconds, seconds: plan.boardingSeconds },
    {
      stage: 'cruise',
      start: plan.boardingSeconds,
      end: arrivingStart,
      seconds: Math.max(0, arrivingStart - plan.boardingSeconds),
    },
    { stage: 'arriving', start: arrivingStart, end: plan.totalSeconds, seconds: plan.arrivalSeconds },
  ];
}

/** 依演出秒數取得目前階段；超出範圍時夾在頭尾。 */
export function okinawaRailRideStageAt(elapsed: number, plan: OkinawaRailTimingPlan): OkinawaRailRideStage {
  if (!Number.isFinite(elapsed) || elapsed <= plan.boardingSeconds) return 'boarding';
  if (elapsed >= plan.arrivingStartSeconds) return 'arriving';
  return 'cruise';
}

/** 目前階段內的 0→1 進度；用來點亮 LED 與切換字幕節奏。 */
export function okinawaRailStageProgress(elapsed: number, plan: OkinawaRailTimingPlan): number {
  const stage = okinawaRailRideStageAt(elapsed, plan);
  const window = okinawaRailStageWindows(plan).find((entry) => entry.stage === stage);
  if (!window || window.seconds <= 0) return 1;
  if (!Number.isFinite(elapsed)) return 0;
  if (elapsed >= window.end) return 1;
  const clamped = Math.max(window.start, elapsed);
  return (clamped - window.start) / window.seconds;
}

/** 列車沿軌道行進的比例（0 = 出發站、1 = 目標站）；起步加速、進站減速。 */
export function okinawaRailRideProgressAt(elapsed: number, plan: OkinawaRailTimingPlan): number {
  return broadcastRideProgressAt(elapsed, plan);
}

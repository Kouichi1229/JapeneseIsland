/**
 * ゆいレール 乘車狀態機（純計算）。
 *
 * 購票上車後播出整段行駛演出：關門 → 沿高架軌道加速、巡航、減速進站 → 到站。
 * 演出長度由目的地站員廣播反推（`okinawaRailTimingPlan`），因此列車停穩的
 * 那一刻正好是廣播收尾的時間點。狀態機只吐「列車世界座標／朝向／行進比例」，
 * 3D 場景與 UI 都讀同一份結果，字幕與列車位置永遠同步。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import type { OkinawaRailStationId } from '../../../data/okinawa/railStations';
import { OKINAWA_RAIL_STATION_PROGRESS, angleDelta, railBeamHeightAt, railPathPointAt } from './okinawaYuiRailPath';
import { OKINAWA_RAIL_BEAM_THICKNESS, OKINAWA_RAIL_TRAIN_LIFT } from './okinawaYuiRailLayout';
import {
  okinawaRailRideProgressAt,
  okinawaRailTimingPlan,
  type OkinawaRailTimingPlan,
} from './okinawaRailTimeline';

export { OKINAWA_RAIL_BOARDING_SECONDS } from './okinawaRailTimeline';

export type OkinawaRailRidePhase = 'boarding' | 'riding' | 'arrived';

export interface OkinawaRailRideState {
  from: OkinawaRailStationId;
  to: OkinawaRailStationId;
  phase: OkinawaRailRidePhase;
  elapsed: number;
  /** 列車沿軌道行進的比例（0 = 出發站、1 = 目標站）。 */
  progress: number;
  /** 本次演出的三段時間軸（含廣播長度）。 */
  plan: OkinawaRailTimingPlan;
}

export interface OkinawaRailTrainTransform {
  x: number;
  y: number;
  z: number;
  /** 列車底盤中心高度（軌道樑頂＋車身離地高度）。 */
  heading: number;
  progress: number;
  /** 全線弧長比例（3D 軌道曲線用同一數值定位列車）。 */
  pathProgress: number;
  phase: OkinawaRailRidePhase;
}

export function createRailRide(
  from: OkinawaRailStationId,
  to: OkinawaRailStationId,
  plan: OkinawaRailTimingPlan = okinawaRailTimingPlan(to),
): OkinawaRailRideState {
  return { from, to, phase: 'boarding', elapsed: 0, progress: 0, plan };
}

/** 推進狀態機：回傳新狀態，不修改傳入物件。 */
export function advanceRailRide(state: OkinawaRailRideState, delta: number): OkinawaRailRideState {
  const plan = state.plan ?? okinawaRailTimingPlan(state.to);
  const step = Number.isFinite(delta) ? Math.max(0, delta) : 0;
  const elapsed = Math.min(plan.totalSeconds, state.elapsed + step);
  const progress = okinawaRailRideProgressAt(elapsed, plan);
  const phase: OkinawaRailRidePhase = elapsed <= plan.boardingSeconds
    ? 'boarding'
    : elapsed >= plan.totalSeconds ? 'arrived' : 'riding';
  return { ...state, plan, elapsed, progress, phase };
}

/** 目前列車所在的軌道弧長比例（含出發站與目標站的實際位置）。 */
export function railRidePathProgress(state: OkinawaRailRideState): number {
  const from = OKINAWA_RAIL_STATION_PROGRESS[state.from];
  const to = OKINAWA_RAIL_STATION_PROGRESS[state.to];
  return from + (to - from) * state.progress;
}

/** 列車世界座標與朝向；`heading` 已依行進方向翻正，車頭永遠朝前。 */
export function railRideTrainTransform(state: OkinawaRailRideState): OkinawaRailTrainTransform {
  const reverse = OKINAWA_RAIL_STATION_PROGRESS[state.to] < OKINAWA_RAIL_STATION_PROGRESS[state.from];
  const t = railRidePathProgress(state);
  const point = railPathPointAt(t);
  return {
    x: point.x,
    y: railBeamHeightAt(t) + OKINAWA_RAIL_BEAM_THICKNESS / 2 + OKINAWA_RAIL_TRAIN_LIFT,
    z: point.z,
    heading: reverse ? point.heading + Math.PI : point.heading,
    progress: state.progress,
    pathProgress: t,
    phase: state.phase,
  };
}

/** 相機跟隨用的側後方座標（列車右後上方，俯瞰沿途街景）。 */
export function railRideCameraPose(state: OkinawaRailRideState): {
  x: number; y: number; z: number; lookX: number; lookY: number; lookZ: number;
} {
  const train = railRideTrainTransform(state);
  const heading = train.heading;
  const backX = -Math.sin(heading);
  const backZ = -Math.cos(heading);
  const sideX = Math.cos(heading);
  const sideZ = -Math.sin(heading);
  return {
    x: train.x + backX * 7.2 + sideX * 3.4,
    y: train.y + 4.6,
    z: train.z + backZ * 7.2 + sideZ * 3.4,
    lookX: train.x + Math.sin(heading) * 2.2,
    lookY: train.y + 0.5,
    lookZ: train.z + Math.cos(heading) * 2.2,
  };
}

/** 車頭朝向與軌道切線的最短差距（測試用：確認列車沿切線轉向）。 */
export function railRideAlignmentError(state: OkinawaRailRideState): number {
  const train = railRideTrainTransform(state);
  const point = railPathPointAt(railRidePathProgress(state));
  const reverse = OKINAWA_RAIL_STATION_PROGRESS[state.to] < OKINAWA_RAIL_STATION_PROGRESS[state.from];
  const expected = reverse ? point.heading + Math.PI : point.heading;
  return Math.abs(angleDelta(train.heading, expected));
}

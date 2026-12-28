/**
 * ゆいレール 乘車過場狀態機（純計算）。
 *
 * 完整生命週期：idle → selecting → boarding → riding → arriving。
 * 玩家點擊 3D 電車或「搭乘ゆいレール」按鈕後先進入選站（selecting），
 * 確認目的地才關門發車；演出尾聲進站減速（arriving）後由頁面切換分區地圖。
 * 演出長度由目的地廣播長度決定（`plan` 隨狀態一起走），因此列車停穩與
 * 廣播收尾同步；無音檔時改用字幕估算的計畫，演出照樣跑完。
 * 本檔只吐列車座標、車內乘客與鏡頭插值，禁止引入 three／React／瀏覽器 API。
 */
import type { OkinawaRailStationId } from '../../../data/okinawa/railStations';
import {
  advanceRailRide,
  createRailRide,
  railRideTrainTransform,
  type OkinawaRailTrainTransform,
} from './okinawaYuiRailRide';
import {
  okinawaRailTimingPlan,
  type OkinawaRailTimingPlan,
} from './okinawaRailTimeline';

export type OkinawaRailTransitionPhase = 'idle' | 'selecting' | 'boarding' | 'riding' | 'arriving';

export interface OkinawaRailTransitionState {
  phase: OkinawaRailTransitionPhase;
  from: OkinawaRailStationId | null;
  to: OkinawaRailStationId | null;
  elapsed: number;
  /** 列車沿軌道行進比例（0 = 出發站、1 = 目標站）。 */
  progress: number;
  /** 本次演出的時間軸；idle／selecting 時為 null。 */
  plan: OkinawaRailTimingPlan | null;
}

/** 列車組中心到前車廂中心的距離（兩節車廂長 2.24m＋間隙 0.18m）。 */
export const OKINAWA_RAIL_FRONT_CAR_OFFSET_Z = 1.21;
/** 同行的旅伴坐在右側靠窗座位（列車本地座標，+z 為車頭方向）。 */
export const OKINAWA_RAIL_PASSENGER_LOCAL = { x: 0.5, y: 0.02, z: 0.72, yaw: Math.PI / 2 } as const;

/**
 * 車頭第一排「前面展望席」主觀視角：眼睛略高於座椅、貼近中央走道，
 * 望向傾斜前擋風玻璃外的延伸軌道。視角留在前車廂內，不會穿出車殼。
 */
const CAMERA_LOCAL = { x: 0, y: 0.7, z: 0.95 } as const;
const CAMERA_LOOK_LOCAL = { x: 0, y: 0.46, z: 4.2 } as const;

export function createRailTransitionIdle(): OkinawaRailTransitionState {
  return { phase: 'idle', from: null, to: null, elapsed: 0, progress: 0, plan: null };
}

/** 開啟路線圖、等待玩家選站。 */
export function beginRailSelection(
  state: OkinawaRailTransitionState,
  from: OkinawaRailStationId,
): OkinawaRailTransitionState {
  return { phase: 'selecting', from, to: null, elapsed: 0, progress: 0, plan: null };
}

/**
 * 確認目的地：關門、發車。
 *
 * `plan` 由呼叫端帶入（頁面依廣播是否真的開播決定用音檔長度或字幕估算）；
 * 沒帶就依目的地站員廣播的實測長度排時間軸。
 */
export function confirmRailBoarding(
  state: OkinawaRailTransitionState,
  to: OkinawaRailStationId,
  plan?: OkinawaRailTimingPlan,
): OkinawaRailTransitionState {
  if (!state.from || state.from === to) return state;
  return { phase: 'boarding', from: state.from, to, elapsed: 0, progress: 0, plan: plan ?? okinawaRailTimingPlan(to) };
}

function phaseAt(elapsed: number, plan: OkinawaRailTimingPlan): OkinawaRailTransitionPhase {
  if (elapsed <= plan.boardingSeconds) return 'boarding';
  if (elapsed >= plan.arrivingStartSeconds) return 'arriving';
  return 'riding';
}

/** 推進時間軸；只有 boarding／riding／arriving 會前進。 */
export function advanceRailTransition(
  state: OkinawaRailTransitionState,
  delta: number,
): OkinawaRailTransitionState {
  if (!state.from || !state.to || state.phase === 'idle' || state.phase === 'selecting') return state;
  const plan = state.plan ?? okinawaRailTimingPlan(state.to);
  const step = Number.isFinite(delta) ? Math.max(0, delta) : 0;
  const elapsed = Math.min(plan.totalSeconds, state.elapsed + step);
  const ride = advanceRailRide(createRailRide(state.from, state.to, plan), elapsed);
  return { ...state, plan, elapsed, progress: ride.progress, phase: phaseAt(elapsed, plan) };
}

/** 「略過動畫」：直接跳到進站停穩，仍由頁面播放換圖。 */
export function skipRailTransition(
  state: OkinawaRailTransitionState,
): OkinawaRailTransitionState {
  if (state.phase === 'idle' || state.phase === 'selecting') return state;
  const plan = state.plan ?? (state.to ? okinawaRailTimingPlan(state.to) : null);
  if (!plan) return state;
  return {
    ...state,
    phase: 'arriving',
    elapsed: plan.totalSeconds,
    progress: 1,
  };
}

export function isRailTransitionComplete(state: OkinawaRailTransitionState): boolean {
  return state.phase === 'arriving'
    && state.plan !== null
    && state.elapsed >= state.plan.totalSeconds - 1e-9;
}

/** 給 3D 列車本體：與舊狀態機共用同一份軌道插值。 */
export function railTransitionTrainTransform(
  state: OkinawaRailTransitionState,
): OkinawaRailTrainTransform | null {
  if (!state.from || !state.to) return null;
  return railRideTrainTransform(advanceRailRide(createRailRide(state.from, state.to, state.plan ?? undefined), state.elapsed));
}

/** 車廂晃動：起步與進站時歸零，巡航時最明顯。 */
export function railTransitionSway(
  state: OkinawaRailTransitionState,
): { x: number; y: number } {
  if (state.phase === 'idle' || state.phase === 'selecting') return { x: 0, y: 0 };
  if (state.progress <= 0 || state.progress >= 1) return { x: 0, y: 0 };
  const intensity = Math.sin(Math.PI * state.progress);
  return {
    x: Math.sin(state.elapsed * 9.3) * 0.018 * intensity,
    y: Math.sin(state.elapsed * 11.7) * 0.014 * intensity,
  };
}

export interface OkinawaRailCameraPose {
  x: number;
  y: number;
  z: number;
  lookX: number;
  lookY: number;
  lookZ: number;
}

/** 車內跟隨鏡頭：坐在前車廂左後方，望向乘客與右側車窗外的流動街景。 */
export function railRideInteriorCameraPose(
  state: OkinawaRailTransitionState,
): OkinawaRailCameraPose | null {
  const train = railTransitionTrainTransform(state);
  if (!train) return null;
  const sway = railTransitionSway(state);
  const forwardX = Math.sin(train.heading);
  const forwardZ = Math.cos(train.heading);
  const rightX = Math.cos(train.heading);
  const rightZ = -Math.sin(train.heading);
  const toWorld = (localX: number, localY: number, localZ: number) => ({
    x: train.x + rightX * localX + forwardX * localZ,
    y: train.y + localY,
    z: train.z + rightZ * localX + forwardZ * localZ,
  });
  const camera = toWorld(CAMERA_LOCAL.x + sway.x, CAMERA_LOCAL.y + sway.y, CAMERA_LOCAL.z);
  const look = toWorld(CAMERA_LOOK_LOCAL.x, CAMERA_LOOK_LOCAL.y, CAMERA_LOOK_LOCAL.z);
  return { ...camera, lookX: look.x, lookY: look.y, lookZ: look.z };
}

/** 乘客（玩家替身）在車廂內的世界座標，測試用來確認角色確實在車內。 */
export function railRidePassengerPose(
  state: OkinawaRailTransitionState,
): { x: number; y: number; z: number; yaw: number } | null {
  const train = railTransitionTrainTransform(state);
  if (!train) return null;
  const forwardX = Math.sin(train.heading);
  const forwardZ = Math.cos(train.heading);
  const rightX = Math.cos(train.heading);
  const rightZ = -Math.sin(train.heading);
  return {
    x: train.x + rightX * OKINAWA_RAIL_PASSENGER_LOCAL.x + forwardX * OKINAWA_RAIL_PASSENGER_LOCAL.z,
    y: train.y + OKINAWA_RAIL_PASSENGER_LOCAL.y,
    z: train.z + rightZ * OKINAWA_RAIL_PASSENGER_LOCAL.x + forwardZ * OKINAWA_RAIL_PASSENGER_LOCAL.z,
    yaw: train.heading + OKINAWA_RAIL_PASSENGER_LOCAL.yaw,
  };
}

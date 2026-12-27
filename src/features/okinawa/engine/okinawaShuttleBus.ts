/**
 * 接駁巴士乘車狀態機與車內鏡頭（純計算）。
 *
 * 5.5 秒完整節奏：關門發車 1.0 秒 → 海岸公路巡航 3.3 秒 → 減速進站 1.2 秒。
 * 車內主觀鏡頭、車身晃動與目的地落點都讀同一條時間軸，字幕與 3D 內裝永遠同步。
 * 巴士可從瀬長島、那霸空港與牧志國際通的站牌發車，彼此往返。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import type { OkinawaRailStationId } from '../../../data/okinawa/railStations';
import {
  shuttleBusStopForMap,
  type OkinawaShuttleBusDestinationId,
} from '../../../data/okinawa/shuttleBus';
import { purchaseOkinawaRailTicket, type OkinawaRailTicketResult } from './okinawaRailTicket';
import {
  okinawaSceneDestinationLanding,
  type OkinawaSceneMapId,
} from './okinawaSceneMaps';

/** 整段車內乘車演出長度。 */
export const OKINAWA_SHUTTLE_BUS_SECONDS = 5.5;
export const OKINAWA_SHUTTLE_BUS_BOARDING_SECONDS = 1.0;
export const OKINAWA_SHUTTLE_BUS_CRUISE_SECONDS = 3.3;
export const OKINAWA_SHUTTLE_BUS_ARRIVING_SECONDS = 1.2;
/** 進站減速起點（4.3 秒）。 */
export const OKINAWA_SHUTTLE_BUS_ARRIVING_START = OKINAWA_SHUTTLE_BUS_BOARDING_SECONDS
  + OKINAWA_SHUTTLE_BUS_CRUISE_SECONDS;

export type OkinawaShuttleBusPhase = 'idle' | 'selecting' | 'boarding' | 'riding' | 'arriving';
export type OkinawaShuttleBusStage = 'boarding' | 'cruise' | 'arriving';

export interface OkinawaShuttleBusRideState {
  phase: OkinawaShuttleBusPhase;
  destination: OkinawaShuttleBusDestinationId | null;
  /** 發車站牌所在的地圖；車內鏡頭以該站牌座標為原點。 */
  fromMapId: OkinawaSceneMapId | null;
  elapsed: number;
  /** 0 → 1 的行進比例。 */
  progress: number;
}

export function createShuttleBusIdle(): OkinawaShuttleBusRideState {
  return { phase: 'idle', destination: null, fromMapId: null, elapsed: 0, progress: 0 };
}

/** 打開目的地面板，等待玩家選站。 */
export function beginShuttleBusSelection(
  state: OkinawaShuttleBusRideState,
): OkinawaShuttleBusRideState {
  return { ...state, phase: 'selecting', elapsed: 0, progress: 0 };
}

/** 確認目的地：關門、發車。 */
export function confirmShuttleBusBoarding(
  state: OkinawaShuttleBusRideState,
  destination: OkinawaShuttleBusDestinationId,
  fromMapId: OkinawaSceneMapId = 'senaga-resort',
): OkinawaShuttleBusRideState {
  return { phase: 'boarding', destination, fromMapId, elapsed: 0, progress: 0 };
}

function smoothstep(value: number): number {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
}

function phaseAt(elapsed: number): OkinawaShuttleBusPhase {
  if (elapsed <= OKINAWA_SHUTTLE_BUS_BOARDING_SECONDS) return 'boarding';
  if (elapsed >= OKINAWA_SHUTTLE_BUS_ARRIVING_START) return 'arriving';
  return 'riding';
}

function progressAt(elapsed: number): number {
  const moving = Math.max(0, elapsed - OKINAWA_SHUTTLE_BUS_BOARDING_SECONDS);
  const span = OKINAWA_SHUTTLE_BUS_SECONDS - OKINAWA_SHUTTLE_BUS_BOARDING_SECONDS;
  return span <= 0 ? 1 : smoothstep(moving / span);
}

/** 推進時間軸；只有 boarding／riding／arriving 會前進。 */
export function advanceShuttleBusRide(
  state: OkinawaShuttleBusRideState,
  delta: number,
): OkinawaShuttleBusRideState {
  if (!state.destination || state.phase === 'idle' || state.phase === 'selecting') return state;
  const elapsed = Math.min(OKINAWA_SHUTTLE_BUS_SECONDS, state.elapsed + Math.max(0, delta));
  return { ...state, elapsed, progress: progressAt(elapsed), phase: phaseAt(elapsed) };
}

/** 「略過動畫」：直接跳到進站停穩，仍由頁面播放換圖。 */
export function skipShuttleBusRide(
  state: OkinawaShuttleBusRideState,
): OkinawaShuttleBusRideState {
  if (state.phase === 'idle' || state.phase === 'selecting') return state;
  return {
    ...state,
    phase: 'arriving',
    elapsed: OKINAWA_SHUTTLE_BUS_SECONDS,
    progress: 1,
  };
}

export function isShuttleBusRideComplete(state: OkinawaShuttleBusRideState): boolean {
  return state.phase === 'arriving' && state.elapsed >= OKINAWA_SHUTTLE_BUS_SECONDS - 1e-9;
}

/** 字幕階段：關門／巡航／進站。 */
export function shuttleBusStageAt(state: OkinawaShuttleBusRideState): OkinawaShuttleBusStage {
  if (state.phase === 'arriving') return 'arriving';
  if (state.phase === 'boarding') return 'boarding';
  return 'cruise';
}

/** 到站落點：瀬長島回度假區，單軌三站則回各自的月台出口。 */
export function shuttleBusLanding(state: OkinawaShuttleBusRideState) {
  if (!state.destination || !isShuttleBusRideComplete(state)) return null;
  if (state.destination === 'senagajima') {
    return okinawaSceneDestinationLanding({ kind: 'resort' });
  }
  return okinawaSceneDestinationLanding({ kind: 'station', stationId: state.destination });
}

/** 巴士是否停在瀬長島站牌旁（相容舊呼叫端）。 */
export function isNearOkinawaShuttleBus(x: number, z: number): boolean {
  return isNearOkinawaShuttleBusOnMap('senaga-resort', x, z);
}

/** 依地圖判斷玩家是否站在該地圖的巴士車門旁。 */
export function isNearOkinawaShuttleBusOnMap(mapId: string, x: number, z: number): boolean {
  const stop = shuttleBusStopForMap(mapId);
  if (!stop) return false;
  return Math.hypot(x - stop.door.x, z - stop.door.z) <= stop.nearRadius;
}

/** 車身晃動：起步與進站歸零，巡航時最明顯（Y 上下、Z 輕微側傾）。 */
export function shuttleBusSway(state: OkinawaShuttleBusRideState): { y: number; roll: number } {
  if (state.phase === 'idle' || state.phase === 'selecting') return { y: 0, roll: 0 };
  if (state.progress <= 0 || state.progress >= 1) return { y: 0, roll: 0 };
  const intensity = Math.sin(Math.PI * state.progress);
  return {
    y: Math.sin(state.elapsed * 9.4) * 0.026 * intensity,
    roll: Math.sin(state.elapsed * 7.2) * 0.009 * intensity,
  };
}

export interface OkinawaShuttleBusCameraPose {
  x: number;
  y: number;
  z: number;
  lookX: number;
  lookY: number;
  lookZ: number;
}

/** 車內中後排乘客視角：望向一排排藍色高背座椅與前擋風玻璃。 */
const CAMERA_LOCAL = { x: 0, y: 1.56, z: -1.72 } as const;
const LOOK_LOCAL = { x: 0, y: 1.02, z: 3.6 } as const;

export function shuttleBusInteriorCameraPose(
  state: OkinawaShuttleBusRideState,
): OkinawaShuttleBusCameraPose | null {
  if (state.phase === 'idle' || state.phase === 'selecting') return null;
  const stop = shuttleBusStopForMap(state.fromMapId ?? 'senaga-resort');
  if (!stop) return null;
  const sway = shuttleBusSway(state);
  const heading = stop.park.heading;
  const forwardX = Math.sin(heading);
  const forwardZ = Math.cos(heading);
  const rightX = Math.cos(heading);
  const rightZ = -Math.sin(heading);
  const toWorld = (localX: number, localY: number, localZ: number) => ({
    x: stop.park.x + rightX * localX + forwardX * localZ,
    y: localY + sway.y,
    z: stop.park.z + rightZ * localX + forwardZ * localZ,
  });
  const camera = toWorld(CAMERA_LOCAL.x, CAMERA_LOCAL.y, CAMERA_LOCAL.z);
  const look = toWorld(LOOK_LOCAL.x, LOOK_LOCAL.y, LOOK_LOCAL.z);
  return { ...camera, lookX: look.x, lookY: look.y, lookZ: look.z };
}

/** 接駁巴士票價：與單軌同價，金幣不足自動啟用新手免費觀光體驗券。 */
export function purchaseOkinawaShuttleBusTicket(coins: number): OkinawaRailTicketResult {
  return purchaseOkinawaRailTicket(coins);
}

/** 目的地是否為單軌車站（給頁面決定落點型別）。 */
export function isShuttleBusRailDestination(
  destination: OkinawaShuttleBusDestinationId,
): destination is OkinawaRailStationId {
  return destination !== 'senagajima';
}

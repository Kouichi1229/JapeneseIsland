/**
 * 接駁巴士乘車狀態機與車內鏡頭（純計算）。
 *
 * 演出長度不再固定 5.5 秒，而是由目的地的車內廣播實測長度反推：
 * 關門發車 1.0 秒 → 海岸公路巡航 → 減速進站 1.6 秒停穩，
 * 整段長度＝廣播長度＋0.4 秒收尾，因此廣播講完才到站。
 * 車內主觀鏡頭、車身晃動與目的地落點都讀同一條時間軸，字幕與 3D 內裝永遠同步。
 * 巴士可從瀬長島、那霸空港與牧志國際通的站牌發車，彼此往返。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import type { OkinawaRailStationId } from '../../../data/okinawa/railStations';
import {
  OKINAWA_SHUTTLE_BUS_AUDIO_SECONDS,
  okinawaShuttleBusAudioSrc,
  okinawaShuttleDestination,
  shuttleBusStopForMap,
  type OkinawaShuttleBusAudioId,
  type OkinawaShuttleBusDestinationId,
} from '../../../data/okinawa/shuttleBus';
import {
  broadcastRideProgressAt,
  planBroadcastRide,
  type OkinawaBroadcastRidePlan,
} from './okinawaBroadcastTiming';
import { purchaseOkinawaRailTicket, type OkinawaRailTicketResult } from './okinawaRailTicket';
import {
  okinawaSceneDestinationLanding,
  type OkinawaSceneMapId,
} from './okinawaSceneMaps';

/** 關門發車（巴士尚未移動）的秒數。 */
export const OKINAWA_SHUTTLE_BUS_BOARDING_SECONDS = 1.0;
/** 減速進站到停穩的秒數；永遠是整段演出的最後 1.6 秒。 */
export const OKINAWA_SHUTTLE_BUS_ARRIVAL_SECONDS = 1.6;
/** 巡航段最短秒數（廣播太短時的保底車程）。 */
export const OKINAWA_SHUTTLE_BUS_MIN_CRUISE_SECONDS = 2.5;

export interface OkinawaShuttleBusTimingPlan extends OkinawaBroadcastRidePlan {
  destination: OkinawaShuttleBusDestinationId;
}

export interface OkinawaShuttleBusTimingOptions {
  /** `false` 代表這段車沒有音檔可用，改用字幕估算長度。 */
  audio?: boolean;
}

/** 目的地對應的乘車時間軸；沒有接駁路線（首里）時仍回傳字幕估算的計畫。 */
export function okinawaShuttleBusTimingPlan(
  destination: OkinawaShuttleBusDestinationId,
  options: OkinawaShuttleBusTimingOptions = {},
): OkinawaShuttleBusTimingPlan {
  const src = okinawaShuttleBusAudioSrc(destination);
  const audioSeconds = options.audio === false || !src
    ? null
    : OKINAWA_SHUTTLE_BUS_AUDIO_SECONDS[destination as OkinawaShuttleBusAudioId];
  return {
    destination,
    ...planBroadcastRide({
      audioSeconds,
      subtitle: okinawaShuttleDestination(destination)?.announcementJa ?? '',
      boardingSeconds: OKINAWA_SHUTTLE_BUS_BOARDING_SECONDS,
      arrivalSeconds: OKINAWA_SHUTTLE_BUS_ARRIVAL_SECONDS,
      minCruiseSeconds: OKINAWA_SHUTTLE_BUS_MIN_CRUISE_SECONDS,
    }),
  };
}

/**
 * 相容舊呼叫端：最長的一趟接駁車程（推進這個秒數必定抵達任何目的地）。
 * 逐站的實際長度請用 `okinawaShuttleBusTimingPlan(destination).totalSeconds`。
 */
export const OKINAWA_SHUTTLE_BUS_SECONDS = Math.max(
  okinawaShuttleBusTimingPlan('senagajima').totalSeconds,
  okinawaShuttleBusTimingPlan('naha_airport').totalSeconds,
  okinawaShuttleBusTimingPlan('makishi').totalSeconds,
);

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
  /** 本次乘車的時間軸（含廣播長度）；idle／selecting 時為 null。 */
  plan: OkinawaShuttleBusTimingPlan | null;
}

export function createShuttleBusIdle(): OkinawaShuttleBusRideState {
  return { phase: 'idle', destination: null, fromMapId: null, elapsed: 0, progress: 0, plan: null };
}

/** 打開目的地面板，等待玩家選站。 */
export function beginShuttleBusSelection(
  state: OkinawaShuttleBusRideState,
): OkinawaShuttleBusRideState {
  return { ...state, phase: 'selecting', elapsed: 0, progress: 0, plan: null };
}

/**
 * 確認目的地：關門、發車。
 *
 * `plan` 由呼叫端帶入（廣播真的開播才用音檔長度，否則用字幕估算）。
 */
export function confirmShuttleBusBoarding(
  state: OkinawaShuttleBusRideState,
  destination: OkinawaShuttleBusDestinationId,
  fromMapId: OkinawaSceneMapId = 'senaga-resort',
  plan?: OkinawaShuttleBusTimingPlan,
): OkinawaShuttleBusRideState {
  return {
    phase: 'boarding',
    destination,
    fromMapId,
    elapsed: 0,
    progress: 0,
    plan: plan ?? okinawaShuttleBusTimingPlan(destination),
  };
}

function planFor(state: OkinawaShuttleBusRideState): OkinawaShuttleBusTimingPlan | null {
  if (state.plan) return state.plan;
  return state.destination ? okinawaShuttleBusTimingPlan(state.destination) : null;
}

function phaseAt(elapsed: number, plan: OkinawaShuttleBusTimingPlan): OkinawaShuttleBusPhase {
  if (elapsed <= plan.boardingSeconds) return 'boarding';
  if (elapsed >= plan.arrivingStartSeconds) return 'arriving';
  return 'riding';
}

/** 推進時間軸；只有 boarding／riding／arriving 會前進。 */
export function advanceShuttleBusRide(
  state: OkinawaShuttleBusRideState,
  delta: number,
): OkinawaShuttleBusRideState {
  if (!state.destination || state.phase === 'idle' || state.phase === 'selecting') return state;
  const plan = planFor(state);
  if (!plan) return state;
  const step = Number.isFinite(delta) ? Math.max(0, delta) : 0;
  const elapsed = Math.min(plan.totalSeconds, state.elapsed + step);
  return {
    ...state,
    plan,
    elapsed,
    progress: broadcastRideProgressAt(elapsed, plan),
    phase: phaseAt(elapsed, plan),
  };
}

/** 「略過動畫」：直接跳到進站停穩，仍由頁面播放換圖。 */
export function skipShuttleBusRide(
  state: OkinawaShuttleBusRideState,
): OkinawaShuttleBusRideState {
  if (state.phase === 'idle' || state.phase === 'selecting') return state;
  const plan = planFor(state);
  if (!plan) return state;
  return {
    ...state,
    plan,
    phase: 'arriving',
    elapsed: plan.totalSeconds,
    progress: 1,
  };
}

export function isShuttleBusRideComplete(state: OkinawaShuttleBusRideState): boolean {
  const plan = planFor(state);
  return state.phase === 'arriving' && plan !== null && state.elapsed >= plan.totalSeconds - 1e-9;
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

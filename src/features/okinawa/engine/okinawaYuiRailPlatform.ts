/**
 * ゆいレール 月台高度、登車階梯與到站安全落地座標（純計算）。
 *
 * 月台以車站停車點為原點、軌道切線為 `u` 軸、月台側為 `v` 軸；
 * `u` 沿軌道方向、`v` 由軌道中心往外量。月台踏面固定在 2.0m，
 * 只有掛在月台一端的 8 階梯能從地面走上來，側面與背面因高低差自動形成護欄。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import {
  OKINAWA_RAIL_STATION_BY_ID,
  OKINAWA_RAIL_STATIONS,
  type OkinawaRailStation,
  type OkinawaRailStationId,
} from '../../../data/okinawa/railStations';
import {
  OKINAWA_RAIL_CANOPY_POST_INSET,
  OKINAWA_RAIL_PLATFORM_Y,
  OKINAWA_RAIL_STAIR_DEPTH,
  OKINAWA_RAIL_STAIR_RISE,
  OKINAWA_RAIL_STAIR_RUN,
} from './okinawaYuiRailLayout';
import { railStationHeading } from './okinawaYuiRailPath';

export interface OkinawaRailStationFrame {
  station: OkinawaRailStation;
  /** 停車點（軌道中心）世界座標。 */
  x: number;
  z: number;
  /** 軌道前進方向 yaw。 */
  heading: number;
  /** 月台側法線的世界方向（由軌道中心往月台）。 */
  normalX: number;
  normalZ: number;
  /** 要不就是 +1／−1：軌道在該站的左右側。 */
  side: 1 | -1;
}

function buildFrame(station: OkinawaRailStation): OkinawaRailStationFrame {
  const heading = railStationHeading(station.id);
  const nx = Math.cos(heading) * station.platformSide;
  const nz = -Math.sin(heading) * station.platformSide;
  return { station, x: station.stop.x, z: station.stop.z, heading, normalX: nx, normalZ: nz, side: station.platformSide };
}

const FRAMES: Record<OkinawaRailStationId, OkinawaRailStationFrame> = Object.fromEntries(
  OKINAWA_RAIL_STATIONS.map((station) => [station.id, buildFrame(station)]),
) as Record<OkinawaRailStationId, OkinawaRailStationFrame>;

export function railStationFrame(stationId: OkinawaRailStationId): OkinawaRailStationFrame {
  return FRAMES[stationId];
}

export function railStationById(stationId: OkinawaRailStationId): OkinawaRailStation {
  return OKINAWA_RAIL_STATION_BY_ID.get(stationId) ?? OKINAWA_RAIL_STATIONS[0];
}

/** 世界座標 → 月台本地座標（`u` 沿軌道、`v` 由軌道中心往月台）。 */
export function railStationLocalPoint(
  frame: OkinawaRailStationFrame,
  x: number,
  z: number,
): { u: number; v: number } {
  const dx = x - frame.x;
  const dz = z - frame.z;
  return {
    u: dx * Math.sin(frame.heading) + dz * Math.cos(frame.heading),
    v: dx * frame.normalX + dz * frame.normalZ,
  };
}

/** 月台本地座標 → 世界座標。 */
export function railStationWorldPoint(
  frame: OkinawaRailStationFrame,
  u: number,
  v: number,
): { x: number; z: number } {
  return {
    x: frame.x + u * Math.sin(frame.heading) + v * frame.normalX,
    z: frame.z + u * Math.cos(frame.heading) + v * frame.normalZ,
  };
}

/** 階梯兩側護欄的半寬；可站立區往內縮，角色不會貼著扶手穿模。 */
export const OKINAWA_RAIL_STAIR_RAIL_MARGIN = 0.09;
/** 站名牌與長椅在月台本地座標的位置（3D 與碰撞箱共用）。 */
export const OKINAWA_RAIL_SIGN_GATE_OFFSET = 1.35;
export const OKINAWA_RAIL_SIGN_POST_SPREAD = 0.85;

/** 階梯在本地座標的 `v` 範圍（置中於月台寬度，兩側各留護欄寬度）。 */
function stairBand(station: OkinawaRailStation): { min: number; max: number } {
  const center = station.platformInset + station.platformWidth / 2;
  const half = station.stairWidth / 2 - OKINAWA_RAIL_STAIR_RAIL_MARGIN;
  return { min: center - half, max: center + half };
}

/** 是否落在月台踏面上。 */
export function isOnRailPlatform(station: OkinawaRailStation, u: number, v: number): boolean {
  return Math.abs(u) <= station.platformLength / 2
    && v >= station.platformInset
    && v <= station.platformInset + station.platformWidth;
}

/** 階梯往外量出的距離（月台內為負）。 */
function stairOutward(station: OkinawaRailStation, u: number): number {
  return station.stairEnd * u - station.platformLength / 2;
}

/** 單一車站在該座標的可站立高度（月台與階梯以外回傳 0）。 */
export function railStationHeightAt(
  frame: OkinawaRailStationFrame,
  x: number,
  z: number,
): number {
  const { station } = frame;
  const { u, v } = railStationLocalPoint(frame, x, z);
  if (isOnRailPlatform(station, u, v)) return OKINAWA_RAIL_PLATFORM_Y;
  const band = stairBand(station);
  if (v < band.min || v > band.max) return 0;
  const outward = stairOutward(station, u);
  if (outward < 0 || outward > OKINAWA_RAIL_STAIR_RUN) return 0;
  const step = Math.floor(outward / OKINAWA_RAIL_STAIR_DEPTH);
  return Math.max(0, OKINAWA_RAIL_PLATFORM_Y - (step + 1) * OKINAWA_RAIL_STAIR_RISE);
}

/** 三座車站月台與階梯的合成高度（給 `OKINAWA_WALK_SURFACE` 疊加）。 */
export function railPlatformHeightAt(x: number, z: number): number {
  let height = 0;
  for (const station of OKINAWA_RAIL_STATIONS) {
    height = Math.max(height, railStationHeightAt(FRAMES[station.id], x, z));
  }
  return height;
}

/** 是否站在月台踏面上（互動提示與落點驗證共用）。 */
export function isOnAnyRailPlatform(x: number, z: number): boolean {
  return OKINAWA_RAIL_STATIONS.some((station) => {
    const frame = FRAMES[station.id];
    const { u, v } = railStationLocalPoint(frame, x, z);
    return isOnRailPlatform(station, u, v);
  });
}

export interface OkinawaRailSpot {
  x: number;
  z: number;
  yaw: number;
}

/** 站名牌的牌面寬度：夾在兩側雨棚立柱之間，5 個漢字完整顯示。 */
export function railStationSignWidth(station: OkinawaRailStation): number {
  return Math.min(2.0, station.platformLength - 0.4);
}

/** 站名牌在月台本地 `u` 軸的位置：沿用招牌原本的偏心設定，但夾回月台長度內。 */
export function railStationSignU(station: OkinawaRailStation): number {
  const wanted = railStationFixtureLocal(station.id).signGateU;
  return Math.sign(wanted) * Math.min(Math.abs(wanted), station.platformLength / 2 - 0.15);
}

/** 雨棚兩排立柱的月台本地 `v` 座標（站名牌左右兩端外側）。 */
export function railStationCanopyPostVs(station: OkinawaRailStation): number[] {
  return [
    station.platformInset - OKINAWA_RAIL_CANOPY_POST_INSET,
    station.platformInset + station.platformWidth + OKINAWA_RAIL_CANOPY_POST_INSET,
  ];
}

/** 售票機位置：月台靠階梯一端的角落，與列車車門保持距離。 */
export function railStationTicketPoint(stationId: OkinawaRailStationId): OkinawaRailSpot {
  const frame = FRAMES[stationId];
  const { station } = frame;
  const u = station.stairEnd * (station.platformLength / 2 - 0.55);
  const v = station.platformInset + station.platformWidth - 0.32;
  const point = railStationWorldPoint(frame, u, v);
  return { ...point, yaw: station.stairEnd > 0 ? frame.heading : frame.heading + Math.PI };
}

/**
 * 車門旁的登車點：玩家站在月台內側、面向列車即可互動。
 * 位置略偏向階梯端，避免和售票機提示重疊。
 */
export function railStationBoardPoint(stationId: OkinawaRailStationId): OkinawaRailSpot {
  const frame = FRAMES[stationId];
  const { station } = frame;
  const u = -station.stairEnd * (station.platformLength / 2 - 1.1);
  const v = station.platformInset + 0.6;
  const point = railStationWorldPoint(frame, u, v);
  return {
    ...point,
    yaw: Math.atan2(-frame.normalX, -frame.normalZ),
  };
}

/**
 * 到站下車的落地點：月台出口階梯口前方的無碰撞平地，面朝站外街區。
 * 列車停穩後玩家直接出現在這裡，無縫恢復自由探索。
 */
export function railStationLandingPoint(stationId: OkinawaRailStationId): OkinawaRailSpot {
  const frame = FRAMES[stationId];
  const { station } = frame;
  const u = station.stairEnd * (station.platformLength / 2 - 0.7);
  const v = station.platformInset + station.platformWidth / 2;
  const point = railStationWorldPoint(frame, u, v);
  return {
    ...point,
    yaw: station.stairEnd > 0 ? frame.heading : frame.heading + Math.PI,
  };
}

/** 階梯最底端的落地點（走上月台的入口，3D 場景與測試共用）。 */
export function railStationStairFoot(stationId: OkinawaRailStationId): OkinawaRailSpot {
  const frame = FRAMES[stationId];
  const { station } = frame;
  const outward = OKINAWA_RAIL_STAIR_RUN + 0.55;
  const u = station.stairEnd * (station.platformLength / 2 + outward);
  const v = station.platformInset + station.platformWidth / 2;
  const point = railStationWorldPoint(frame, u, v);
  return {
    ...point,
    yaw: station.stairEnd > 0 ? frame.heading + Math.PI : frame.heading,
  };
}

/** 月台踏板中心（列車停穩時車門所在位置，3D 對位用）。 */
export function railStationDoorPoint(stationId: OkinawaRailStationId): OkinawaRailSpot {
  const frame = FRAMES[stationId];
  const { station } = frame;
  const v = station.platformInset + 0.35;
  const point = railStationWorldPoint(frame, 0, v);
  return { ...point, yaw: Math.atan2(-frame.normalX, -frame.normalZ) };
}

/** 月台上實體設施的本地座標：售票機、長椅與站名牌柱。 */
export function railStationFixtureLocal(stationId: OkinawaRailStationId): {
  ticket: { u: number; v: number };
  bench: { u: number; v: number; halfU: number; halfV: number };
  signGateU: number;
  signPostSpread: number;
} {
  const { station } = FRAMES[stationId];
  const halfLength = station.platformLength / 2;
  return {
    ticket: {
      u: station.stairEnd * (halfLength - 0.5),
      v: station.platformInset + station.platformWidth - 0.32,
    },
    bench: {
      u: -station.stairEnd * (halfLength - 0.75),
      v: station.platformInset + station.platformWidth - 0.25,
      halfU: 0.52,
      halfV: 0.18,
    },
    signGateU: station.stairEnd * (halfLength + OKINAWA_RAIL_STAIR_RUN + OKINAWA_RAIL_SIGN_GATE_OFFSET),
    signPostSpread: OKINAWA_RAIL_SIGN_POST_SPREAD,
  };
}

/** 月台長椅與站名牌柱是旋轉過的本地矩形，直接用月台本地座標判定，避免 AABB 誤擋通道。 */
function insideLocalRect(
  local: { u: number; v: number },
  rect: { u: number; v: number; halfU: number; halfV: number },
  radius: number,
): boolean {
  return Math.abs(local.u - rect.u) < rect.halfU + radius
    && Math.abs(local.v - rect.v) < rect.halfV + radius;
}

/** 月台上的實體設施碰撞：只有長椅；站名牌已改鎖在雨棚上，不再佔用月台走道。 */
export function isRailStationFixtureBlocked(
  stationId: OkinawaRailStationId,
  x: number,
  z: number,
  radius = 0.32,
): boolean {
  const frame = FRAMES[stationId];
  const local = railStationLocalPoint(frame, x, z);
  return insideLocalRect(local, railStationFixtureLocal(stationId).bench, radius);
}


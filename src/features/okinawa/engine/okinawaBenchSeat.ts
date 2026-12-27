/**
 * 沖繩旅行島長椅入座的純計算：把長椅資料換算成角色站位、面向與起身出口。
 *
 * 坐姿沿用角色模型的 `pose="sit"`：髖部略高於椅面一個大腿厚度，
 * 大腿下緣貼著椅板；起身時沿椅背正前方退出，遇到障礙再往前找安全地面。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import {
  OKINAWA_STATIC_BENCH_SPOTS,
  type OkinawaBenchSpot,
} from '../../../data/okinawa/benchSpots';
import { OKINAWA_RAIL_STATIONS } from '../../../data/okinawa/railStations';
import { OKINAWA_RAIL_PLATFORM_Y } from './okinawaYuiRailLayout';
import {
  railStationFixtureLocal,
  railStationFrame,
  railStationWorldPoint,
} from './okinawaYuiRailPlatform';
import { sceneMapForZone, type OkinawaSceneMapId } from './okinawaSceneMaps';

/** 與 CharacterModel 的 chibi 比例一致。 */
export const OKINAWA_CHIBI_HIP_RATIO = 0.42;
export const OKINAWA_CHIBI_HEIGHT = 1.45;
export const OKINAWA_CHIBI_HIP_HEIGHT = OKINAWA_CHIBI_HEIGHT * OKINAWA_CHIBI_HIP_RATIO;
/** 坐姿時整個人偶下移量，對應 CharacterModel 的 `pose === 'sit'`。 */
export const OKINAWA_CHIBI_SIT_DROP = 0.3;
/** 髖部抬高量：大腿前轉 90° 後仍有厚度，讓大腿下緣貼在椅面上。 */
export const OKINAWA_BENCH_SEAT_CLEARANCE = 0.06;
/** 角色往前坐一點，避免背板切進身體。 */
export const OKINAWA_BENCH_SEAT_FORWARD = 0.12;
/** 靠近長椅多近時顯示「坐下休息」提示。 */
export const OKINAWA_SIT_RADIUS = 1.9;
/** 月台長椅椅面相對月台踏面的高度（與 OkinawaRailStation 的椅板厚度一致）。 */
export const OKINAWA_RAIL_BENCH_SEAT_TOP = 0.255;

/** 三座車站月台長椅：座標由車站本地座標換算，面向月台中央走道。 */
const PLATFORM_BENCH_SPOTS: readonly OkinawaBenchSpot[] = OKINAWA_RAIL_STATIONS.map((station) => {
  const frame = railStationFrame(station.id);
  const fixture = railStationFixtureLocal(station.id);
  const point = railStationWorldPoint(frame, fixture.bench.u, fixture.bench.v);
  return {
    id: `rail-bench-${station.id}`,
    zoneId: station.zone,
    kind: 'platform',
    x: point.x,
    z: point.z,
    // 椅背貼著外側護欄，玩家坐下後面向月台中央與軌道。
    rotation: Math.atan2(-frame.normalX, -frame.normalZ),
    baseY: OKINAWA_RAIL_PLATFORM_Y,
    seatTop: OKINAWA_RAIL_PLATFORM_Y + OKINAWA_RAIL_BENCH_SEAT_TOP,
    width: fixture.bench.halfU * 2,
  };
});

export const OKINAWA_BENCH_SPOTS: readonly OkinawaBenchSpot[] = [
  ...OKINAWA_STATIC_BENCH_SPOTS,
  ...PLATFORM_BENCH_SPOTS,
];

export function okinawaBenchSpotById(id: string | null | undefined): OkinawaBenchSpot | null {
  if (!id) return null;
  return OKINAWA_BENCH_SPOTS.find((spot) => spot.id === id) ?? null;
}

export function okinawaBenchSceneMap(spot: OkinawaBenchSpot): OkinawaSceneMapId {
  return sceneMapForZone(spot.zoneId);
}

/** 當前分區地圖的所有長椅（瀬長島、國際通、月台等）。 */
export function okinawaBenchesForMap(mapId: OkinawaSceneMapId): OkinawaBenchSpot[] {
  return OKINAWA_BENCH_SPOTS.filter((spot) => okinawaBenchSceneMap(spot) === mapId);
}

/** 長椅正前方（+Z 經 rotation 旋轉）的世界向量。 */
export function okinawaBenchForward(spot: OkinawaBenchSpot): { x: number; z: number } {
  return { x: Math.sin(spot.rotation), z: Math.cos(spot.rotation) };
}

export interface OkinawaBenchSeatPose {
  x: number;
  y: number;
  z: number;
  yaw: number;
}

/** 坐姿的世界座標：與 `CharacterModel` 的 sit 姿勢完全對齊。 */
export function okinawaBenchSeatPose(spot: OkinawaBenchSpot): OkinawaBenchSeatPose {
  const forward = okinawaBenchForward(spot);
  return {
    x: spot.x + forward.x * OKINAWA_BENCH_SEAT_FORWARD,
    y: spot.seatTop
      + OKINAWA_BENCH_SEAT_CLEARANCE
      - (OKINAWA_CHIBI_HIP_HEIGHT - OKINAWA_CHIBI_SIT_DROP),
    z: spot.z + forward.z * OKINAWA_BENCH_SEAT_FORWARD,
    yaw: spot.rotation,
  };
}

/**
 * 起身出口：沿長椅正前方退出 1.2m；若該點仍被家具或地形阻擋，
 * 依序往更前方找最近的安全地面，確保站起來後不會卡住。
 */
export function okinawaBenchExit(
  spot: OkinawaBenchSpot,
  blocked: (x: number, z: number) => boolean,
): { x: number; z: number; yaw: number } {
  const seat = okinawaBenchSeatPose(spot);
  const forward = okinawaBenchForward(spot);
  const directions = [
    forward,
    { x: -forward.x, z: -forward.z },
    { x: forward.z, z: -forward.x },
    { x: -forward.z, z: forward.x },
  ];
  const clearPath = (x: number, z: number) => {
    const total = Math.hypot(x - seat.x, z - seat.z);
    const steps = Math.max(1, Math.ceil(total / 0.25));
    const stepLength = total / steps;
    // 座面本身可能被長椅或桌子的碰撞箱覆蓋：允許最多 0.75m 的椅內重疊，
    // 但更長的封閉帶（例如海側欄杆、建築外牆）一律視為不可通行。
    let blockedPrefix = 0;
    let escaped = false;
    for (let i = 1; i <= steps; i += 1) {
      const blockedPoint = blocked(seat.x + ((x - seat.x) * i) / steps, seat.z + ((z - seat.z) * i) / steps);
      if (blockedPoint) {
        if (escaped) return false;
        blockedPrefix += stepLength;
        if (blockedPrefix > 0.75) return false;
        continue;
      }
      escaped = true;
    }
    return escaped;
  };
  for (const direction of directions) {
    for (const distance of [1.2, 1.6, 2.0, 2.4]) {
      const x = seat.x + direction.x * distance;
      const z = seat.z + direction.z * distance;
      if (clearPath(x, z)) return { x, z, yaw: spot.rotation };
    }
  }
  return {
    x: seat.x - forward.x * 1.2,
    z: seat.z - forward.z * 1.2,
    yaw: spot.rotation,
  };
}

/** 最近的長椅（以水平距離計算），超出互動半徑回傳 null。 */
export function nearestOkinawaBench(
  mapId: OkinawaSceneMapId,
  x: number,
  z: number,
  radius = OKINAWA_SIT_RADIUS,
): OkinawaBenchSpot | null {
  let best: OkinawaBenchSpot | null = null;
  let bestDistance = radius;
  for (const spot of okinawaBenchesForMap(mapId)) {
    const distance = Math.hypot(x - spot.x, z - spot.z);
    if (distance <= bestDistance) {
      best = spot;
      bestDistance = distance;
    }
  }
  return best;
}

export type OkinawaBenchSitAction =
  | { type: 'sit'; benchId: string }
  | { type: 'stand' }
  | { type: 'move' };

/**
 * 坐下狀態機：坐下期間收到移動指令時會自動起身；
 * 已經坐著再點同一張長椅不會重複觸發。
 */
export function nextOkinawaBenchId(
  current: string | null,
  action: OkinawaBenchSitAction,
): string | null {
  if (action.type === 'stand') return null;
  if (action.type === 'move') return null;
  if (!okinawaBenchSpotById(action.benchId)) return current;
  return action.benchId;
}

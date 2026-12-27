/**
 * ゆいレール 高架軌道的曲線插值（純計算）。
 *
 * 以 centripetal Catmull-Rom 曲線穿過 `data/okinawa/railStations.ts` 的軌道控制點，
 * 建成「等弧長取樣點＋累積里程」表，之後任何位置／切線方向都用弧長比例 `t ∈ [0, 1]` 查表。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import {
  OKINAWA_RAIL_ROUTE,
  OKINAWA_RAIL_STATION_IDS,
  type OkinawaRailPoint,
  type OkinawaRailStationId,
} from '../../../data/okinawa/railStations';
import {
  OKINAWA_RAIL_BEAM_BLEND_M,
  OKINAWA_RAIL_BEAM_FLAT_M,
  OKINAWA_RAIL_BEAM_STOP_Y,
  OKINAWA_RAIL_BEAM_TRANSIT_Y,
} from './okinawaYuiRailLayout';

export interface OkinawaRailPathSample extends OkinawaRailPoint {
  /** 從起點量起的弧長（公尺）。 */
  s: number;
  /** 前進方向 yaw：`(sin yaw, cos yaw)` 即切線方向。 */
  heading: number;
}

const SEGMENTS_PER_SPAN = 22;
const ALPHA = 0.5;

function distance(a: OkinawaRailPoint, b: OkinawaRailPoint): number {
  return Math.hypot(b.x - a.x, b.z - a.z);
}

function lerpPoint(a: OkinawaRailPoint, b: OkinawaRailPoint, weight: number): OkinawaRailPoint {
  return { x: a.x + (b.x - a.x) * weight, z: a.z + (b.z - a.z) * weight };
}

/** Barry–Goldman 形式的 centripetal Catmull-Rom：曲線一定穿過 p1 與 p2。 */
function catmullRom(
  p0: OkinawaRailPoint,
  p1: OkinawaRailPoint,
  p2: OkinawaRailPoint,
  p3: OkinawaRailPoint,
  t: number,
): OkinawaRailPoint {
  const d1 = Math.max(distance(p0, p1), 1e-3) ** ALPHA;
  const d2 = Math.max(distance(p1, p2), 1e-3) ** ALPHA;
  const d3 = Math.max(distance(p2, p3), 1e-3) ** ALPHA;
  const t0 = 0;
  const t1 = t0 + d1;
  const t2 = t1 + d2;
  const t3 = t2 + d3;
  const tt = t1 + (t2 - t1) * t;
  const at = (a: OkinawaRailPoint, b: OkinawaRailPoint, ta: number, tb: number) => (
    lerpPoint(a, b, (tt - ta) / (tb - ta))
  );
  const a1 = at(p0, p1, t0, t1);
  const a2 = at(p1, p2, t1, t2);
  const a3 = at(p2, p3, t2, t3);
  const b1 = at(a1, a2, t0, t2);
  const b2 = at(a2, a3, t1, t3);
  return at(b1, b2, t1, t2);
}

function buildPath(): { samples: OkinawaRailPathSample[]; stationIndex: Map<OkinawaRailStationId, number> } {
  const controls = OKINAWA_RAIL_ROUTE.map((entry) => entry.point);
  const points: OkinawaRailPoint[] = [controls[0]];
  const stationIndex = new Map<OkinawaRailStationId, number>();
  OKINAWA_RAIL_ROUTE.forEach((entry, index) => {
    if (entry.station) stationIndex.set(entry.station, index);
  });

  for (let span = 0; span < controls.length - 1; span += 1) {
    const p0 = controls[Math.max(0, span - 1)];
    const p1 = controls[span];
    const p2 = controls[span + 1];
    const p3 = controls[Math.min(controls.length - 1, span + 2)];
    for (let step = 1; step <= SEGMENTS_PER_SPAN; step += 1) {
      points.push(catmullRom(p0, p1, p2, p3, step / SEGMENTS_PER_SPAN));
    }
  }

  const samples: OkinawaRailPathSample[] = points.map((point, index) => {
    const previous = points[Math.max(0, index - 1)];
    const next = points[Math.min(points.length - 1, index + 1)];
    const s = index === 0 ? 0 : Math.hypot(point.x - previous.x, point.z - previous.z);
    return {
      x: point.x,
      z: point.z,
      s,
      heading: Math.atan2(next.x - previous.x, next.z - previous.z),
    };
  });
  let total = 0;
  for (const sample of samples) {
    total += sample.s;
    sample.s = total;
  }

  // 控制點一定是取樣點：第 span 段的第一個取樣索引是 span * SEGMENTS_PER_SPAN。
  const controlToSample = new Map<number, number>();
  controls.forEach((_, index) => controlToSample.set(index, index * SEGMENTS_PER_SPAN));
  const byStation = new Map<OkinawaRailStationId, number>();
  for (const [stationId, controlIndex] of stationIndex) {
    byStation.set(stationId, controlToSample.get(controlIndex) ?? 0);
  }
  return { samples, stationIndex: byStation };
}

const built = buildPath();

export const OKINAWA_RAIL_PATH: readonly OkinawaRailPathSample[] = built.samples;
export const OKINAWA_RAIL_LENGTH = OKINAWA_RAIL_PATH[OKINAWA_RAIL_PATH.length - 1].s;

function progressOfSample(index: number): number {
  return OKINAWA_RAIL_PATH[index].s / OKINAWA_RAIL_LENGTH;
}

/** 三座車站在軌道上的弧長比例（0 = 那霸空港、1 = 首里）。 */
export const OKINAWA_RAIL_STATION_PROGRESS = Object.fromEntries(
  OKINAWA_RAIL_STATION_IDS.map((id) => [id, progressOfSample(built.stationIndex.get(id) ?? 0)]),
) as Record<OkinawaRailStationId, number>;

/** 車站位置的前進方向（3D 月台與列車組裝共用）。 */
export function railStationHeading(stationId: OkinawaRailStationId): number {
  return OKINAWA_RAIL_PATH[built.stationIndex.get(stationId) ?? 0].heading;
}

/** 弧長比例 → 軌道上的座標與切線方向。 */
export function railPathPointAt(t: number): OkinawaRailPathSample {
  const clamped = Math.min(1, Math.max(0, Number.isFinite(t) ? t : 0));
  const target = clamped * OKINAWA_RAIL_LENGTH;
  let low = 0;
  let high = OKINAWA_RAIL_PATH.length - 1;
  while (low < high - 1) {
    const mid = (low + high) >> 1;
    if (OKINAWA_RAIL_PATH[mid].s <= target) low = mid;
    else high = mid;
  }
  const from = OKINAWA_RAIL_PATH[low];
  const to = OKINAWA_RAIL_PATH[high];
  const span = to.s - from.s;
  const weight = span <= 1e-6 ? 0 : (target - from.s) / span;
  return {
    x: from.x + (to.x - from.x) * weight,
    z: from.z + (to.z - from.z) * weight,
    s: target,
    heading: from.heading + angleDelta(from.heading, to.heading) * weight,
  };
}

/** 兩個角度之間的最短差值（−π～π）。 */
export function angleDelta(from: number, to: number): number {
  let diff = to - from;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

function smoothstep(edge0: number, edge1: number, value: number): number {
  const t = Math.min(1, Math.max(0, (value - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * 軌道樑高度：行駛段為 4.3m 高架，進站前平滑降到 2.0m 與月台齊平。
 * 月台前後各保留一段低位，列車停穩後車門正好對上階梯平台。
 */
export function railBeamHeightAt(t: number): number {
  const flat = OKINAWA_RAIL_BEAM_FLAT_M / OKINAWA_RAIL_LENGTH;
  const blend = OKINAWA_RAIL_BEAM_BLEND_M / OKINAWA_RAIL_LENGTH;
  let height = OKINAWA_RAIL_BEAM_TRANSIT_Y;
  for (const stationId of OKINAWA_RAIL_STATION_IDS) {
    const distanceToStation = Math.abs(t - OKINAWA_RAIL_STATION_PROGRESS[stationId]);
    const lift = smoothstep(flat, flat + blend, distanceToStation);
    height = Math.min(height, OKINAWA_RAIL_BEAM_STOP_Y + (OKINAWA_RAIL_BEAM_TRANSIT_Y - OKINAWA_RAIL_BEAM_STOP_Y) * lift);
  }
  return height;
}

/** 弧長比例 → 列車底盤中心的世界座標（含軌道高度）。 */
export function railTrainPositionAt(t: number, lift = 0): { x: number; y: number; z: number; heading: number } {
  const point = railPathPointAt(t);
  return { x: point.x, y: railBeamHeightAt(t) + lift, z: point.z, heading: point.heading };
}

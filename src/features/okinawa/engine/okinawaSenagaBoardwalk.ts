/**
 * 瀬長島海岸木棧道的弧線取樣與淨空計算（純計算）。
 *
 * 控制點在 `data/okinawa/senagaPlazaAvenue`；本檔以 centripetal Catmull-Rom
 * 把控制點接成一條平滑單一路徑，3D 木板、長椅與棕櫚的淨空檢查共用同一組樣本。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import { SENAGA_COAST_BOARDWALK } from '../../../data/okinawa/senagaPlazaAvenue';

export interface SenagaBoardwalkPoint {
  x: number;
  z: number;
  /** 前進方向 yaw：`(sin yaw, cos yaw)` 為切線方向。 */
  heading: number;
  /** 從起點量起的弧長。 */
  distance: number;
}

const ALPHA = 0.5;

function lerpPoint(a: { x: number; z: number }, b: { x: number; z: number }, t: number) {
  return { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t };
}

function catmullRom(
  p0: { x: number; z: number },
  p1: { x: number; z: number },
  p2: { x: number; z: number },
  p3: { x: number; z: number },
  t: number,
) {
  const d1 = Math.max(Math.hypot(p1.x - p0.x, p1.z - p0.z), 1e-3) ** ALPHA;
  const d2 = Math.max(Math.hypot(p2.x - p1.x, p2.z - p1.z), 1e-3) ** ALPHA;
  const d3 = Math.max(Math.hypot(p3.x - p2.x, p3.z - p2.z), 1e-3) ** ALPHA;
  const t0 = 0;
  const t1 = t0 + d1;
  const t2 = t1 + d2;
  const t3 = t2 + d3;
  const tt = t1 + (t2 - t1) * t;
  const at = (a: { x: number; z: number }, b: { x: number; z: number }, ta: number, tb: number) => (
    lerpPoint(a, b, (tt - ta) / (tb - ta))
  );
  const a1 = at(p0, p1, t0, t1);
  const a2 = at(p1, p2, t1, t2);
  const a3 = at(p2, p3, t2, t3);
  const b1 = at(a1, a2, t0, t2);
  const b2 = at(a2, a3, t1, t3);
  return at(b1, b2, t1, t2);
}

/** 把控制點接成平滑弧線；`step` 是最大取樣間距（公尺）。 */
export function sampleSenagaCoastBoardwalk(step = 0.38): SenagaBoardwalkPoint[] {
  const controls = SENAGA_COAST_BOARDWALK;
  const points: { x: number; z: number }[] = [{ x: controls[0][0], z: controls[0][1] }];
  for (let span = 0; span < controls.length - 1; span += 1) {
    const p0 = controls[Math.max(0, span - 1)];
    const p1 = controls[span];
    const p2 = controls[span + 1];
    const p3 = controls[Math.min(controls.length - 1, span + 2)];
    const length = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    const segments = Math.max(2, Math.ceil(length / step));
    for (let index = 1; index <= segments; index += 1) {
      points.push(catmullRom(
        { x: p0[0], z: p0[1] },
        { x: p1[0], z: p1[1] },
        { x: p2[0], z: p2[1] },
        { x: p3[0], z: p3[1] },
        index / segments,
      ));
    }
  }

  return points.map((point, index) => {
    const previous = points[Math.max(0, index - 1)];
    const next = points[Math.min(points.length - 1, index + 1)];
    const distance = index === 0
      ? 0
      : Math.hypot(point.x - points[index - 1].x, point.z - points[index - 1].z);
    return {
      x: point.x,
      z: point.z,
      heading: Math.atan2(next.x - previous.x, next.z - previous.z),
      distance,
    };
  }).map((point, index, list) => ({
    ...point,
    distance: list.slice(0, index + 1).reduce((total, entry) => total + entry.distance, 0),
  }));
}

const SAMPLES = sampleSenagaCoastBoardwalk();

/** 點到木棧道中心線的最短距離（供花草、長椅與棕櫚淨空檢查）。 */
export function distanceToSenagaCoastBoardwalk(x: number, z: number): number {
  let nearest = Infinity;
  for (const sample of SAMPLES) {
    nearest = Math.min(nearest, Math.hypot(x - sample.x, z - sample.z));
  }
  return nearest;
}

/** 整條木棧道的樣本（模組層級只算一次）。 */
export const SENAGA_COAST_BOARDWALK_SAMPLES = SAMPLES;

/** 花草散佈要避開的圓：沿弧線取樣，半徑涵蓋板面寬度與兩側淨空帶。 */
export function senagaBoardwalkAvoidCircles(radius: number) {
  return SAMPLES.map(({ x, z }) => ({ x, z, radius }));
}

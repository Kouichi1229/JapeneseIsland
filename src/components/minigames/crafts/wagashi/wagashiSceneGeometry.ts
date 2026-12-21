/**
 * 3D 和菓子作業台的純幾何與場景常數。
 *
 * 只依輸入產生座標、BufferGeometry 或折線，不建立任何 React 元件，
 * 因此可以在元件外重用、也方便單獨檢查。
 */

import * as THREE from "three";
import type { WagashiPressStroke, WagashiSeasonId } from "@/features/culture/crafts/wagashiSculpt";
import { getWagashiPetalAngles } from "@/features/culture/crafts/wagashiSculpt";
import { clamp } from "../craftMath";

export const DOUGH_WIDTH_SEGMENTS = 64;
export const DOUGH_HEIGHT_SEGMENTS = 64;
export const DOUGH_RADIUS = 0.92;
export const DOUGH_FLATTEN = 0.56;
export const DOUGH_BASE_Y = 0.06;
export const DOUGH_CENTER_Y = DOUGH_BASE_Y + DOUGH_RADIUS * DOUGH_FLATTEN;
export const WORLD_UP = new THREE.Vector3(0, 1, 0);
export const SUMMER_THREAD_COUNT = 7;

export const WORK_CAMERA = new THREE.Vector3(0.8, 2.75, 3.2);
/** 壓紋／點金箔用的高角度俯視（約 68°），讓中心與五瓣放射線對準畫面。 */
export const CLOSE_CAMERA = new THREE.Vector3(0, 3.84, 1.35);
export const DONE_CAMERA = new THREE.Vector3(2.5, 2.25, 3.1);
export const CAMERA_TARGET = new THREE.Vector3(0, 0.5, 0);

/** 正規化 XZ 折線上的凹痕；四季各自提供不同折線，直接寫進頂點半徑。 */
export interface SurfaceStroke {
  points: [number, number][];
  width: number;
  depth: number;
  ridge: number;
  strength: number;
}

export function smoothstep(edge0: number, edge1: number, value: number): number {
  const span = edge1 - edge0 || 1e-6;
  const t = clamp((value - edge0) / span, 0, 1);
  return t * t * (3 - 2 * t);
}

export function seasonSeed(seasonId: WagashiSeasonId): number {
  let hash = 2166136261;
  for (let index = 0; index < seasonId.length; index += 1) {
    hash ^= seasonId.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function hexToRgb(hex: string): [number, number, number] {
  const value = Number.parseInt(hex.slice(1), 16);
  return [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255];
}

export function seasonZStretch(seasonId: WagashiSeasonId): number {
  return seasonId === "winter" ? 1.15 : 1;
}

export function seasonTopScale(seasonId: WagashiSeasonId): number {
  return seasonId === "summer" ? 1.08 : 1;
}

export function seasonYScale(seasonId: WagashiSeasonId, ny: number): number {
  return seasonId === "summer" && ny > 0 ? 1.08 : 1;
}

/** 秋楓葉面中央微凹，讓頂部像一片立體葉子而不是圓球。 */
export function seasonTopDip(seasonId: WagashiSeasonId, ny: number, radial: number): number {
  if (seasonId !== "autumn") return 1;
  return 1 - 0.07 * (1 - smoothstep(0.06, 0.42, radial)) * smoothstep(0.2, 0.9, ny);
}

/** 四季基礎輪廓：春櫻五瓣、夏花火水滴、秋楓五芒、冬雪圓身。 */
export function seasonRadialFactor(seasonId: WagashiSeasonId, theta: number, ny: number): number {
  switch (seasonId) {
    case "spring": {
      const weight = smoothstep(-0.45, 0.3, ny);
      // 相位旋轉 18°，讓五瓣凹谷正好對齊五條壓紋分隔線。
      const shifted = theta - Math.PI / 10;
      return 1 + (0.1 * Math.cos(5 * shifted) - 0.03 * Math.cos(10 * shifted)) * weight;
    }
    case "summer": {
      const top = smoothstep(0.15, 1, ny);
      const bottom = smoothstep(-0.15, -0.85, ny);
      return 1 - 0.17 * top + 0.06 * bottom;
    }
    case "autumn": {
      const weight = smoothstep(-0.45, 0.3, ny);
      // |sin(2.5θ)| 的零點形成 5 個尖銳葉尖，谷部保持圓潤的楓葉星芒。
      const star = 1 - Math.abs(Math.sin(2.5 * theta));
      return 1 + 0.16 * (star * 2 - 1) * weight;
    }
    case "winter":
    default:
      return 1;
  }
}

/** 供金箔與三角棒貼合曲面的近似高度；用局部方位角回推四季輪廓的半徑。 */
export function doughSurfaceY(x: number, z: number, seasonId: WagashiSeasonId, turnRad = 0): number {
  const zStretch = seasonZStretch(seasonId);
  const ratio = Math.min(1, Math.hypot(x / DOUGH_RADIUS, z / (DOUGH_RADIUS * zStretch)));
  const theta = Math.atan2(z, x) + turnRad;
  let horizontal = ratio;
  let ny = Math.sqrt(Math.max(0, 1 - horizontal * horizontal));
  let factor = seasonRadialFactor(seasonId, theta, ny);
  for (let iteration = 0; iteration < 4; iteration += 1) {
    horizontal = Math.min(1, ratio / Math.max(0.45, factor));
    ny = Math.sqrt(Math.max(0, 1 - horizontal * horizontal));
    factor = seasonRadialFactor(seasonId, theta, ny);
  }
  const dip = seasonTopDip(seasonId, ny, horizontal);
  return DOUGH_CENTER_Y + ny * factor * DOUGH_RADIUS * DOUGH_FLATTEN * seasonYScale(seasonId, ny) * dip;
}

/** 正規化 XZ 座標 → 四季輪廓上的實際表面點。 */
export function seasonSurfacePoint(seasonId: WagashiSeasonId, ux: number, uz: number): [number, number, number] {
  const horizontal = Math.min(0.999, Math.hypot(ux, uz));
  const ny = Math.sqrt(Math.max(0, 1 - horizontal * horizontal));
  const factor = seasonRadialFactor(seasonId, Math.atan2(uz, ux), ny);
  const dip = seasonTopDip(seasonId, ny, horizontal);
  return [
    ux * factor * DOUGH_RADIUS,
    DOUGH_CENTER_Y + ny * factor * DOUGH_RADIUS * DOUGH_FLATTEN * seasonYScale(seasonId, ny) * dip + 0.014,
    uz * factor * DOUGH_RADIUS * seasonZStretch(seasonId),
  ];
}

export function lerpPoint(a: [number, number], b: [number, number], t: number): [number, number] {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

export function clampPoint(point: [number, number], maxRadius = 0.95): [number, number] {
  const radius = Math.hypot(point[0], point[1]);
  if (radius <= maxRadius) return point;
  const scale = maxRadius / radius;
  return [point[0] * scale, point[1] * scale];
}

export function distanceToPolyline(px: number, pz: number, points: [number, number][]): number {
  let best = Infinity;
  for (let index = 0; index < points.length - 1; index += 1) {
    const [ax, az] = points[index];
    const [bx, bz] = points[index + 1];
    const dx = bx - ax;
    const dz = bz - az;
    const lengthSq = dx * dx + dz * dz;
    const t = lengthSq > 1e-8 ? clamp(((px - ax) * dx + (pz - az) * dz) / lengthSq, 0, 1) : 0;
    best = Math.min(best, Math.hypot(px - (ax + dx * t), pz - (az + dz * t)));
  }
  return best;
}

export function radialStroke(
  angleDeg: number,
  length: number,
  width: number,
  depth: number,
  ridge = 0,
  strength = 1,
): SurfaceStroke {
  const radians = (angleDeg * Math.PI) / 180;
  const inner = 0.08;
  const outer = Math.max(inner + 0.02, clamp(length, 0, 1) * 0.95);
  return {
    points: [
      [Math.cos(radians) * inner, Math.sin(radians) * inner],
      [Math.cos(radians) * outer, Math.sin(radians) * outer],
    ],
    width,
    depth,
    ridge,
    strength,
  };
}

/** 秋楓：1 條微彎斜向主葉脈 + 兩側各 2 條朝葉尖斜出的側脈（人字形）。 */
export function autumnVeinStrokes(): SurfaceStroke[] {
  const start: [number, number] = [-0.62, -0.42];
  const end: [number, number] = [0.62, 0.38];
  const dx = end[0] - start[0];
  const dz = end[1] - start[1];
  const length = Math.hypot(dx, dz) || 1;
  const normal: [number, number] = [-dz / length, dx / length];
  const mainPoints: [number, number][] = [
    start,
    clampPoint([start[0] + dx * 0.33 + normal[0] * 0.06, start[1] + dz * 0.33 + normal[1] * 0.06]),
    clampPoint([start[0] + dx * 0.66 + normal[0] * 0.06, start[1] + dz * 0.66 + normal[1] * 0.06]),
    end,
  ];
  const strokes: SurfaceStroke[] = [{
    points: mainPoints,
    width: 0.07,
    depth: 0.06,
    ridge: 0,
    strength: 1,
  }];
  const branches: { t: number; side: 1 | -1; length: number }[] = [
    { t: 0.3, side: 1, length: 0.3 },
    { t: 0.56, side: 1, length: 0.26 },
    { t: 0.42, side: -1, length: 0.28 },
    { t: 0.68, side: -1, length: 0.24 },
  ];
  branches.forEach((branch) => {
    const { point, tangent } = samplePolyline(mainPoints, branch.t);
    const tangentLength = Math.hypot(tangent[0], tangent[1]) || 1;
    const tx = tangent[0] / tangentLength;
    const tz = tangent[1] / tangentLength;
    const dirX = -tz * branch.side + tx * 0.55;
    const dirZ = tx * branch.side + tz * 0.55;
    const dirLength = Math.hypot(dirX, dirZ) || 1;
    const tip = clampPoint([
      point[0] + (dirX / dirLength) * branch.length,
      point[1] + (dirZ / dirLength) * branch.length,
    ]);
    strokes.push({ points: [point, tip], width: 0.05, depth: 0.045, ridge: 0, strength: 1 });
  });
  return strokes;
}

/** 冬雪兔：背部左右各一道對稱的圓潤背脊弧線。 */
export function winterBackArcStrokes(): SurfaceStroke[] {
  const left: [number, number][] = [
    [-0.06, -0.62],
    [-0.36, -0.44],
    [-0.52, -0.08],
    [-0.36, 0.28],
  ];
  const right = left.map(([x, z]) => [-x, z] as [number, number]);
  return [left, right].map((points) => ({
    points,
    width: 0.07,
    depth: 0.06,
    ridge: 0,
    strength: 1,
  }));
}

/** 第三步的引導目標線（也是未壓紋時的虛線來源）。 */
export function seasonTargetStrokes(seasonId: WagashiSeasonId): SurfaceStroke[] {
  switch (seasonId) {
    case "spring":
      return getWagashiPetalAngles().map((angle) => radialStroke(angle, 0.95, 0.16, 0.095, 0.024));
    case "summer":
      return Array.from({ length: SUMMER_THREAD_COUNT }, (_, index) => (
        radialStroke(-90 + (360 / SUMMER_THREAD_COUNT) * index, 0.92, 0.07, 0.035)
      ));
    case "autumn":
      return autumnVeinStrokes();
    case "winter":
    default:
      return winterBackArcStrokes();
  }
}

/** 依季節把玩家壓出的 5 道轉成該季節的紋路；夏／秋／冬隨進度逐條顯現。 */
export function buildCarvedStrokes(
  seasonId: WagashiSeasonId,
  strokes: WagashiPressStroke[],
  preview: { angle: number; length: number } | null,
  pressProgress: number,
): SurfaceStroke[] {
  if (seasonId === "spring") {
    const list = strokes.map((stroke) => radialStroke(stroke.angle, stroke.length, 0.16, 0.095, 0.024));
    if (preview && preview.length > 0.02) {
      list.push(radialStroke(preview.angle, preview.length, 0.16, 0.05, 0.024, 0.5));
    }
    return list;
  }

  const targets = seasonTargetStrokes(seasonId);
  const revealed = pressProgress * targets.length;
  const list: SurfaceStroke[] = [];
  targets.forEach((target, index) => {
    const strength = clamp(revealed - index, 0, 1);
    if (strength > 0) list.push({ ...target, strength });
  });
  // 夏花火的星芒是放射狀，保留即時預覽；秋葉脈／冬背脊不用中心放射線。
  if (seasonId === "summer" && preview && preview.length > 0.02) {
    list.push(radialStroke(preview.angle, preview.length, 0.06, 0.03, 0, 0.4));
  }
  return list;
}

/** 四季基礎輪廓 + 揉捏收斂 + 季節壓紋凹痕，全部寫回頂點半徑。 */
export function doughRadiusFactor(
  nx: number,
  ny: number,
  nz: number,
  progress: number,
  seed: number,
  seasonId: WagashiSeasonId,
  strokes: SurfaceStroke[],
  centralDimple: number,
): number {
  const theta = Math.atan2(nz, nx);
  const seasonal = seasonRadialFactor(seasonId, theta, ny);
  const lobes = 3 + (seed % 3);
  const phase = ((seed >>> 3) % 360) * (Math.PI / 180);
  const irregular = Math.sin(theta * lobes + phase) * 0.13
    + Math.sin(theta * (lobes + 2) + phase * 1.7) * 0.06;
  const topBand = 0.45 + 0.55 * Math.max(0, ny);
  let factor = seasonal * (1 + irregular * (1 - progress) * topBand);

  const topMask = smoothstep(0.02, 0.42, ny);
  if (topMask > 0) {
    const radial = Math.sqrt(Math.max(0, 1 - ny * ny));
    // 抑制中心點的重疊凹痕，讓五瓣在中心匯聚而不塌陷。
    const innerMask = smoothstep(0.04, 0.16, radial);
    let dent = 0;
    strokes.forEach((stroke) => {
      if (stroke.strength <= 0) return;
      const distance = distanceToPolyline(nx, nz, stroke.points);
      const trough = Math.exp(-((distance / stroke.width) ** 2));
      const ridge = stroke.ridge > 0
        ? Math.exp(-(((Math.abs(distance) - stroke.width * 1.9) / (stroke.width * 0.62)) ** 2))
        : 0;
      dent += (-trough * stroke.depth + ridge * stroke.ridge) * stroke.strength * innerMask;
    });
    if (centralDimple > 0) {
      dent -= (1 - smoothstep(0.07, 0.18, radial)) * 0.055 * centralDimple;
    }
    factor += dent * topMask;
  }

  return factor;
}

/** 把目標折線切成貼合表面的短虛線。 */
export function buildGuideGeometry(seasonId: WagashiSeasonId): THREE.BufferGeometry {
  const positions: number[] = [];
  seasonTargetStrokes(seasonId).forEach((stroke) => {
    for (let index = 0; index < stroke.points.length - 1; index += 1) {
      const a = stroke.points[index];
      const b = stroke.points[index + 1];
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const steps = Math.max(2, Math.round(length / 0.075));
      for (let step = 0; step < steps; step += 2) {
        const p0 = lerpPoint(a, b, step / steps);
        const p1 = lerpPoint(a, b, Math.min(1, (step + 1) / steps));
        positions.push(
          ...seasonSurfacePoint(seasonId, p0[0], p0[1]),
          ...seasonSurfacePoint(seasonId, p1[0], p1[1]),
        );
      }
    }
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  return geometry;
}

export function samplePolyline(
  points: [number, number][],
  t: number,
): { point: [number, number]; tangent: [number, number] } {
  const segments = points.length - 1;
  if (segments <= 0) return { point: points[0], tangent: [1, 0] };
  const scaled = clamp(t, 0, 1) * segments;
  const index = Math.min(segments - 1, Math.floor(scaled));
  const local = scaled - index;
  const a = points[index];
  const b = points[index + 1];
  return { point: lerpPoint(a, b, local), tangent: [b[0] - a[0], b[1] - a[1]] };
}

/**
 * 御台場精修單幾何守門測試共用的「片段 → 世界座標包圍盒」工具。
 *
 * `engine` 的片段只是純資料（幾何 key ＋ 姿態矩陣），這裡在測試端用 three 還原成
 * 軸向包圍盒，才能對真實的 3D 幾何做穿模、遮擋與比例檢查。
 */
import * as THREE from 'three';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { poseMatrix, type PartGroup } from '@/features/world/engine/districtParts';
import { odaibaParkBeachParts } from '@/features/world/engine/odaibaParkBeachParts';
import { odaibaParkBoardShedParts } from '@/features/world/engine/odaibaParkBoardShedParts';
import { odaibaParkHarbourParts } from '@/features/world/engine/odaibaParkHarbourParts';
import { odaibaParkSouthParts } from '@/features/world/engine/odaibaParkSouthParts';
import { odaibaParkMallFacadeParts } from '@/features/world/engine/odaibaParkMallFacadeParts';
import { resolveOdaibaParkPosition } from '@/features/world/engine/odaibaParkCollision';
import { getOdaibaParkTerrainHeight } from '@/features/world/engine/odaibaParkTerrain';

const ROOT = join(__dirname, '../../..');

export const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
export const lines = (path: string) => read(path).replace(/\n$/, '').split('\n').length;
export const near = (value: number, expected: number, tolerance = 1e-6) => Math.abs(value - expected) <= tolerance;
export const size = (box: THREE.Box3) => box.getSize(new THREE.Vector3());
/** 三個邊長排序後比對（旋轉過的方塊 AABB 會把長寬互換）。 */
export const nearSorted = (dims: THREE.Vector3, expected: readonly [number, number, number], tolerance = 0.01) => {
  const actual = [dims.x, dims.y, dims.z].sort((a, b) => a - b);
  return expected.every((value, index) => near(actual[index], value, tolerance));
};
export const center = (box: THREE.Box3) => box.getCenter(new THREE.Vector3());

export type Entry = { geometry: string; color: string; box: THREE.Box3 };

const geometries = new Map<string, THREE.BufferGeometry>();

function geometryFor(key: string): THREE.BufferGeometry | null {
  const cached = geometries.get(key);
  if (cached) return cached;
  const [type, ...raw] = key.split('|');
  const args = raw.map(Number);
  let geometry: THREE.BufferGeometry;
  switch (type) {
    case 'box': geometry = new THREE.BoxGeometry(args[0], args[1], args[2]); break;
    case 'cylinder': geometry = new THREE.CylinderGeometry(args[0], args[1], args[2], args[3]); break;
    case 'sphere': geometry = new THREE.SphereGeometry(args[0], args[1], args[2]); break;
    case 'cone': geometry = new THREE.ConeGeometry(args[0], args[1], args[2]); break;
    default: return null;
  }
  geometry.computeBoundingBox();
  geometries.set(key, geometry);
  return geometry;
}

/** 把片段清單還原成世界座標的軸向包圍盒。 */
export function worldBoxes(parts: readonly PartGroup[]): Entry[] {
  const entries: Entry[] = [];
  for (const group of parts) {
    const geometry = geometryFor(group.geometry);
    if (!geometry) continue;
    for (const pose of group.poses) {
      const matrix = new THREE.Matrix4().fromArray([...(pose.matrix ?? poseMatrix(pose))]);
      const box = geometry.clone().applyMatrix4(matrix).boundingBox;
      if (box) entries.push({ geometry: group.geometry, color: group.material.color, box });
    }
  }
  return entries;
}

/** 全場（含商店、碼頭、商場、立面細節）的實際片段包圍盒。 */
export function parkBoxes(): Entry[] {
  return [
    ...worldBoxes(odaibaParkBeachParts()),
    ...worldBoxes(odaibaParkBoardShedParts()),
    ...worldBoxes(odaibaParkHarbourParts()),
    ...worldBoxes(odaibaParkSouthParts()),
    ...worldBoxes(odaibaParkMallFacadeParts()),
  ];
}

/** 片段包圍盒轉成純數學（`engine` 的遮擋解算用）格式。 */
export function plainBoxes(entries: readonly Entry[]) {
  return entries.map((entry) => ({
    minX: entry.box.min.x, maxX: entry.box.max.x,
    minY: entry.box.min.y, maxY: entry.box.max.y,
    minZ: entry.box.min.z, maxZ: entry.box.max.z,
  }));
}

/**
 * 沿路徑一步一步走（步長 0.05m），回傳實際走到的終點與最大單步位移。
 *
 * 碰撞解算器每次只前進一小段，這裡模擬玩家真的沿著步道走過去，
 * 用來證明「轉角走廊與雨棚走道真的走得通」，而不是只看見障礙物清單。
 */
export function walkPath(points: ReadonlyArray<readonly [number, number]>) {
  let previous: readonly [number, number] = points[0];
  let y = getOdaibaParkTerrainHeight(previous[0], previous[1]);
  let maxStep = 0;
  for (let index = 1; index < points.length; index += 1) {
    const from = points[index - 1];
    const to = points[index];
    const steps = Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / 0.05);
    for (let step = 1; step <= steps; step += 1) {
      const t = step / steps;
      const next = resolveOdaibaParkPosition(
        from[0] + (to[0] - from[0]) * t,
        from[1] + (to[1] - from[1]) * t,
        previous,
        y,
      );
      maxStep = Math.max(maxStep, Math.hypot(next[0] - previous[0], next[1] - previous[1]));
      previous = next;
      y = getOdaibaParkTerrainHeight(previous[0], previous[1], y);
    }
  }
  return { end: previous, maxStep };
}

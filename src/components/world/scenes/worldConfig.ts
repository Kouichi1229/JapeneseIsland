'use client';

import * as THREE from 'three';
import { islandBridges, islands } from '../../../data/islands';
import { WORLD_BRIDGE_ANCHORS } from '../../../data/worldArchipelagoLayout';
import { BEPPU_KINRIN_LAKE, BEPPU_POOL, BEPPU_STREAM } from '../islandLayout';

export type WorldTheme = 'day' | 'sunset' | 'night';

export const islandById = new Map(islands.map((island) => [island.id, island]));

export const islandCenter = (id: string) => {
  const island = islandById.get(id);
  return island ? new THREE.Vector3(island.position[0], island.position[1] + 0.56, island.position[2]) : new THREE.Vector3();
};

/** 別府島的水域範圍：季節地面花草不長在湖面、泉池與溪流上。 */
export const BEPPU_SEASONAL_AVOID = [
  { x: BEPPU_KINRIN_LAKE.x, z: BEPPU_KINRIN_LAKE.z, radius: BEPPU_KINRIN_LAKE.shoreRadius + 0.35 },
  { x: BEPPU_POOL.x, z: BEPPU_POOL.z, radius: BEPPU_POOL.radius + 0.45 },
  ...[-5.0, -3.0, -1.0, 1.0].map((z) => ({ x: BEPPU_STREAM.x, z, radius: 1.35 })),
];

/**
 * 木橋兩端的登岸點：優先讀 `WORLD_BRIDGE_ANCHORS` 的岸緣座標，
 * 其餘島嶼沿用「島半徑 × 0.86」的自動落點，兩者共用同一套換算。
 */
export function bridgeEndpoints(from: string, to: string) {
  const baseA = islandCenter(from);
  const baseB = islandCenter(to);
  const direction = baseB.clone().sub(baseA).setY(0).normalize();
  const anchor = WORLD_BRIDGE_ANCHORS[`${from}|${to}`];
  const auto = (radius: number, sign: number) => direction.clone().multiplyScalar(radius * 0.86 * sign);
  const offsetA = anchor?.from
    ? new THREE.Vector3(anchor.from[0], 0, anchor.from[1])
    : auto(islandById.get(from)?.radius ?? 3.5, 1);
  const offsetB = anchor?.to
    ? new THREE.Vector3(anchor.to[0], 0, anchor.to[1])
    : auto(islandById.get(to)?.radius ?? 3.5, -1);
  return { a: baseA.clone().add(offsetA), b: baseB.clone().add(offsetB) };
}

export function bridgePoint(a: THREE.Vector3, b: THREE.Vector3, t: number, side = 0) {
  const p = a.clone().lerp(b, t);
  p.y += Math.sin(Math.PI * t) * Math.min(1.65, 0.65 + a.distanceTo(b) * 0.045);
  const direction = new THREE.Vector2(b.x - a.x, b.z - a.z).normalize();
  p.x += -direction.y * side;
  p.z += direction.x * side;
  return p;
}

export function nearestBridgeRoute(x: number, z: number, islandId: string) {
  let best: { from: string; to: string; point: THREE.Vector3; distance: number; tangent: THREE.Vector2 } | null = null;
  for (const [from, to] of islandBridges.filter(([left, right]) => left === islandId || right === islandId)) {
    const { a, b } = bridgeEndpoints(from, to);
    let nearestT = 0;
    let localDistance = Infinity;
    for (let step = 0; step <= 16; step++) {
      const t = step / 16;
      const point = bridgePoint(a, b, t);
      const distance = Math.hypot(x - point.x, z - point.z);
      if (distance < localDistance) { nearestT = t; localDistance = distance; }
    }
    let low = Math.max(0, nearestT - 1 / 16);
    let high = Math.min(1, nearestT + 1 / 16);
    for (let iteration = 0; iteration < 9; iteration++) {
      const leftT = low + (high - low) / 3;
      const rightT = high - (high - low) / 3;
      const left = bridgePoint(a, b, leftT);
      const right = bridgePoint(a, b, rightT);
      if (Math.hypot(x - left.x, z - left.z) < Math.hypot(x - right.x, z - right.z)) high = rightT;
      else low = leftT;
    }
    const t = (low + high) / 2;
    const point = bridgePoint(a, b, t);
    const distance = Math.hypot(x - point.x, z - point.z);
    if (!best || distance < best.distance) {
      const before = bridgePoint(a, b, Math.max(0, t - 0.006));
      const after = bridgePoint(a, b, Math.min(1, t + 0.006));
      best = { from, to, point, distance, tangent: new THREE.Vector2(after.x - before.x, after.z - before.z).normalize() };
    }
  }
  return best;
}

export function islandAt(x: number, z: number) {
  return islands.map((island) => ({ island, distance: Math.hypot(x - island.position[0], z - island.position[2]) }))
    .filter(({ island, distance }) => distance <= (island.radius ?? 3.5) * 0.94)
    .sort((a, b) => a.distance - b.distance)[0]?.island;
}
export const WORLD_CAMERA_PRESETS = {
  followHeight: 18,
  followDistance: 30,
  followHeightPortrait: 24,
  followDistancePortrait: 42,
  focusHeight: 24,
  focusDistance: 52,
  focusHeightPortrait: 32,
  focusDistancePortrait: 72,
  challengeHeight: 30,
  challengeDistance: 42,
  cruiseHeight: 26,
  cruiseDistance: 64,
  followLerp: 1.8,
  focusLerp: 2.2,
  cruiseLerp: 0.65,
} as const;

export const AUTO_CRUISE_INTERVAL_SECONDS = 5.3;
export const WORLD_PORTAL_POSITION = { x: -40, z: 11 } as const;
export const WORLD_MOVE_SPEED = 4.2;
export const WORLD_STROLL_SPEED = 0.22;


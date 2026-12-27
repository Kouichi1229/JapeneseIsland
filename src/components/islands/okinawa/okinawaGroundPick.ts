'use client';

import * as THREE from 'three';
import { okinawaHeightAt } from '../../../features/okinawa/engine/okinawaWalkSurface';
import {
  isOkinawaSceneBlocked,
  isPointInOkinawaSceneMap,
  type OkinawaSceneMapId,
} from '../../../features/okinawa/engine/okinawaSceneMaps';

/**
 * 滑鼠點擊地面時的落點挑選。
 *
 * 直接打射線到單一水平面會在月台、丘陵與白色階梯上失準，
 * 因此依地形高度由高到低逐一測試水平面，只接受「射線命中高度 ≈ 實際地形高度」
 * 且落在當前地圖、沒有撞到建築的點；全部落空時才退回地面 y=0。
 */
const CANDIDATE_HEIGHTS = [2, 1.1, 1, 0.88, 0.66, 0.44, 0.22, 0];
const HEIGHT_TOLERANCE = 0.36;

export interface OkinawaGroundPick {
  x: number;
  z: number;
  y: number;
}

export function pickOkinawaGroundPoint(
  camera: THREE.Camera,
  ndcX: number,
  ndcY: number,
  mapId: OkinawaSceneMapId,
): OkinawaGroundPick | null {
  const raycaster = new THREE.Raycaster();
  raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), camera);
  const { origin, direction } = raycaster.ray;
  if (direction.y > -0.05) return null;

  for (const planeY of CANDIDATE_HEIGHTS) {
    const t = (planeY - origin.y) / direction.y;
    if (t <= 0 || !Number.isFinite(t)) continue;
    const x = origin.x + direction.x * t;
    const z = origin.z + direction.z * t;
    if (!isPointInOkinawaSceneMap(mapId, x, z)) continue;
    const height = okinawaHeightAt(x, z);
    if (Math.abs(height - planeY) > HEIGHT_TOLERANCE) continue;
    if (isOkinawaSceneBlocked(mapId, x, z)) continue;
    return { x, z, y: height };
  }
  return null;
}

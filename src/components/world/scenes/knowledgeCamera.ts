import * as THREE from 'three';
import { knowledgeCameraOcclusionT } from '../knowledgeIslandLayout';

export type KnowledgeCameraState = {
  /** 目前平滑後的鏡頭距離。 */
  current: number;
  /** 平滑後要停下的距離（被遮擋時是障礙物前，解除後是原始距離）。 */
  desired: number;
  /** 玩家未被遮擋時設定的鏡頭距離；遮擋期間保持不變，避免拉近後又彈回去。 */
  baseDistance: number;
  initialized: boolean;
  occluded: boolean;
};

export function createKnowledgeCameraState(): KnowledgeCameraState {
  return { current: 0, desired: 0, baseDistance: 0, initialized: false, occluded: false };
}

const MIN_DISTANCE = 2.2;
const MARGIN = 0.55;

/**
 * 知識之島第三人稱鏡頭遮擋：視線被樓門或主殿擋住時，把鏡頭沿視線拉近到障礙物前。
 * 遮擋判斷一律以「玩家原本的鏡頭距離」為終點，而不是上一幀被拉近後的位置，
 * 否則鏡頭會在門前與原位之間來回跳動。
 */
export function applyKnowledgeCameraOcclusion(
  camera: THREE.Camera,
  target: THREE.Vector3,
  state: KnowledgeCameraState,
  delta: number,
  scale: number,
) {
  const offset = camera.position.clone().sub(target);
  const distance = offset.length();
  if (distance < 1e-3) return;
  const direction = offset.divideScalar(distance);

  // 距離改變代表玩家主動縮放，更新原始距離；被拉近的幀不會改變它。
  if (!state.initialized || Math.abs(distance - state.current) > 0.08) {
    state.baseDistance = distance;
    state.initialized = true;
    if (state.current <= 0) state.current = distance;
  }
  const baseDistance = Math.max(state.baseDistance, MIN_DISTANCE);
  const basePosition = target.clone().addScaledVector(direction, baseDistance);
  const t = knowledgeCameraOcclusionT(
    { x: target.x / scale, y: target.y / scale, z: target.z / scale },
    { x: basePosition.x / scale, y: basePosition.y / scale, z: basePosition.z / scale },
  );

  if (t !== null) {
    const limit = Math.max(MIN_DISTANCE, t * baseDistance - MARGIN);
    if (limit < baseDistance - 0.01) {
      state.occluded = true;
      state.desired = limit;
      state.current = THREE.MathUtils.damp(state.current, limit, 22, delta);
      camera.position.copy(target).addScaledVector(direction, state.current);
      return;
    }
  }

  state.occluded = false;
  state.desired = baseDistance;
  state.current = THREE.MathUtils.damp(state.current, baseDistance, 8, delta);
  if (Math.abs(state.current - baseDistance) < 0.02) state.current = baseDistance;
  camera.position.copy(target).addScaledVector(direction, state.current);
}

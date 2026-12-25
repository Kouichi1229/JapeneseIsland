'use client';

import { useEffect, type MutableRefObject } from 'react';
import * as THREE from 'three';
import type { OrbitControls as Controls } from 'three-stdlib';
import type { LoveTeleportRequest, LoveViewMode } from './LoveIslandScene';
import { getLoveGroundHeight } from './loveLayout';
import { loveCutsceneGroundY } from '../../../features/love/selectors/loveCutsceneGrounding';

/** 戀愛島鏡頭高度與距離：上帝視角俯瞰全島，跟隨視角貼近角色。 */
export function loveCameraRigPose(viewMode: LoveViewMode, mobile: boolean, portrait: boolean) {
  const close = mobile && portrait;
  return viewMode === 'god'
    ? { height: close ? 118 : 92, distance: close ? 168 : 118 }
    : { height: close ? 9.2 : 6.6, distance: close ? 16 : 11.4 };
}

type LoveIslandCameraOptions = {
  camera: THREE.Camera;
  controls: MutableRefObject<Controls | null>;
  followTarget: MutableRefObject<THREE.Vector3>;
  actor: MutableRefObject<THREE.Vector3>;
  /** 點擊移動的目標；瞬移時要一起清掉，避免角色抵達後又走回去。 */
  walkTarget: MutableRefObject<THREE.Vector3 | null>;
  spawn: THREE.Vector3;
  viewMode: LoveViewMode;
  mobile: boolean;
  portrait: boolean;
  teleportRequest: LoveTeleportRequest;
  heartCutsceneActive: boolean;
  /** 瞬移完成後回報給 HUD（已在地化字串由呼叫端組好）。 */
  onTeleported: (label: string) => void;
};

/**
 * 戀愛島鏡頭座標系的三個副作用：
 * 1. 瞬移請求：把角色與跟隨目標一起搬到新座標。
 * 2. 視角切換：上帝視角俯瞰全島，跟隨視角鎖定角色。
 * 3. 心動劇場結束：把鏡頭從約會特寫平滑交還給自由探索。
 */
export function useLoveIslandCamera({
  camera, controls, followTarget, actor, walkTarget, spawn, viewMode, mobile, portrait,
  teleportRequest, heartCutsceneActive, onTeleported,
}: LoveIslandCameraOptions) {
  useEffect(() => {
    if (!teleportRequest) return;
    const x = THREE.MathUtils.clamp(teleportRequest.x, -64, 64);
    const z = THREE.MathUtils.clamp(teleportRequest.z, -50, 55);
    // 心動劇場傳送時，玩家腳底與演出 NPC 共用 getLoveGroundHeight + 安全貼地偏移。
    const y = teleportRequest.cutscene
      ? loveCutsceneGroundY(x, z, getLoveGroundHeight)
      : getLoveGroundHeight(x, z);
    actor.current.set(x, y, z);
    walkTarget.current = null;
    followTarget.current.set(x, actor.current.y + 1.0, z);
    if (controls.current) {
      controls.current.target.copy(followTarget.current);
      controls.current.update();
    }
    onTeleported(teleportRequest.label);
  }, [actor, controls, followTarget, onTeleported, teleportRequest, walkTarget]);

  useEffect(() => {
    const { height, distance } = loveCameraRigPose(viewMode, mobile, portrait);
    camera.position.set(spawn.x, spawn.y + height, spawn.z + distance);
    const target = viewMode === 'god' ? new THREE.Vector3(0, 0, 6) : followTarget.current;
    camera.lookAt(target);
    if (controls.current) {
      controls.current.target.copy(target);
      controls.current.update();
    }
  }, [camera, controls, followTarget, mobile, portrait, spawn, viewMode]);

  useEffect(() => {
    if (heartCutsceneActive) return;
    const { height, distance } = loveCameraRigPose(viewMode, mobile, portrait);
    camera.position.set(actor.current.x, actor.current.y + height, actor.current.z + distance);
    const target = viewMode === 'god'
      ? new THREE.Vector3(0, 0, 6)
      : new THREE.Vector3(actor.current.x, actor.current.y + 1.0, actor.current.z);
    camera.lookAt(target);
    if (controls.current) {
      controls.current.target.copy(target);
      controls.current.update();
    }
    // 只在劇場結束、回到自由探索的那一刻重新取景。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [camera, heartCutsceneActive]);
}

'use client';

/**
 * 長椅座面定位：坐上長椅時把角色放到座面並把相機掛到看海方向；
 * 起身後沿椅前退出到安全地面。切換地圖時不會把角色丟回舊地圖的椅前。
 */
import { useEffect, useRef, type MutableRefObject, type RefObject } from 'react';
import type * as THREE from 'three';
import type { OkinawaBenchSpot } from '../../../data/okinawa/benchSpots';
import {
  okinawaBenchExit,
  okinawaBenchSeatPose,
} from '../../../features/okinawa/engine/okinawaBenchSeat';
import { isOkinawaSceneBlocked, type OkinawaSceneMapId } from '../../../features/okinawa/engine/okinawaSceneMaps';
import {
  OKINAWA_CAMERA,
  okinawaCameraYawBehind,
} from '../../../features/okinawa/engine/okinawaFollowCamera';
import type { OkinawaBenchController } from '../../../features/okinawa/hooks/useOkinawaBenchSitting';

export interface OkinawaSittingSeatArgs {
  bench: OkinawaBenchController;
  mapId: OkinawaSceneMapId;
  position: MutableRefObject<THREE.Vector3>;
  yaw: MutableRefObject<number>;
  cameraYaw: MutableRefObject<number>;
  cameraPitch: MutableRefObject<number>;
  snapCamera: MutableRefObject<boolean>;
  moveTarget: MutableRefObject<{ x: number; z: number } | null>;
  ring: RefObject<THREE.Mesh | null>;
  movingState: MutableRefObject<{ moving: boolean }>;
}

function faceCamera(
  poseYaw: number,
  cameraYaw: MutableRefObject<number>,
  cameraPitch: MutableRefObject<number>,
  snapCamera: MutableRefObject<boolean>,
) {
  cameraYaw.current = okinawaCameraYawBehind(poseYaw);
  cameraPitch.current = OKINAWA_CAMERA.defaultPitch;
  snapCamera.current = true;
}

export function useOkinawaSittingSeat({
  bench,
  mapId,
  position,
  yaw,
  cameraYaw,
  cameraPitch,
  snapCamera,
  moveTarget,
  ring,
  movingState,
}: OkinawaSittingSeatArgs) {
  const lastSpot = useRef<OkinawaBenchSpot | null>(null);
  const lastMap = useRef<OkinawaSceneMapId | null>(null);

  useEffect(() => {
    const spot = bench.sittingSpot;
    if (spot) {
      const pose = okinawaBenchSeatPose(spot);
      position.current.set(pose.x, 0, pose.z);
      yaw.current = pose.yaw;
      faceCamera(pose.yaw, cameraYaw, cameraPitch, snapCamera);
      moveTarget.current = null;
      movingState.current.moving = false;
      if (ring.current) ring.current.visible = false;
      lastSpot.current = spot;
      lastMap.current = mapId;
      return;
    }
    const last = lastSpot.current;
    lastSpot.current = null;
    if (!last || lastMap.current !== mapId) return;
    const exit = okinawaBenchExit(last, (x, z) => isOkinawaSceneBlocked(mapId, x, z, 0.32));
    position.current.set(exit.x, 0, exit.z);
    yaw.current = exit.yaw;
    faceCamera(exit.yaw, cameraYaw, cameraPitch, snapCamera);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bench.sittingSpot, mapId]);
}

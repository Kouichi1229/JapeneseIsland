'use client';

/**
 * 沖繩角色定位：關卡「前往」、導覽雷達傳送與切換分區地圖時，
 * 把角色放到目標座標並把相機重新掛到背後，不留下上一個地圖的移動目標。
 */
import { useEffect, type MutableRefObject, type RefObject } from 'react';
import type * as THREE from 'three';
import { okinawaNpcTeleport } from '../../../features/okinawa/engine/okinawaRadarTargets';
import {
  OKINAWA_CAMERA,
  okinawaCameraYawBehind,
} from '../../../features/okinawa/engine/okinawaFollowCamera';
import type {
  OkinawaSceneMapId,
} from '../../../features/okinawa/engine/okinawaSceneMaps';
import type { OkinawaLevelId } from '../../../data/okinawa';
import type { OkinawaTeleportRequest } from './okinawaPlayerRig';

export interface OkinawaRigPlacementArgs {
  position: MutableRefObject<THREE.Vector3>;
  yaw: MutableRefObject<number>;
  cameraYaw: MutableRefObject<number>;
  cameraPitch: MutableRefObject<number>;
  snapCamera: MutableRefObject<boolean>;
  moveTarget: MutableRefObject<{ x: number; z: number } | null>;
  ring: RefObject<THREE.Mesh | null>;
  focusRequest: { id: OkinawaLevelId; nonce: number } | null;
  teleportRequest: OkinawaTeleportRequest;
  mapId: OkinawaSceneMapId;
}

export function useOkinawaRigPlacement({
  position,
  yaw,
  cameraYaw,
  cameraPitch,
  snapCamera,
  moveTarget,
  ring,
  focusRequest,
  teleportRequest,
  mapId,
}: OkinawaRigPlacementArgs) {
  useEffect(() => {
    if (!focusRequest) return;
    const target = okinawaNpcTeleport(focusRequest.id);
    position.current.set(target.x, 0, target.z);
    yaw.current = target.yaw;
    cameraYaw.current = okinawaCameraYawBehind(target.yaw);
    cameraPitch.current = OKINAWA_CAMERA.defaultPitch;
    snapCamera.current = true;
    moveTarget.current = null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusRequest?.nonce, focusRequest?.id]);

  useEffect(() => {
    if (!teleportRequest) return;
    position.current.set(teleportRequest.x, 0, teleportRequest.z);
    yaw.current = teleportRequest.yaw;
    cameraYaw.current = okinawaCameraYawBehind(teleportRequest.yaw);
    cameraPitch.current = OKINAWA_CAMERA.defaultPitch;
    snapCamera.current = true;
    moveTarget.current = null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teleportRequest?.nonce]);

  useEffect(() => {
    moveTarget.current = null;
    if (ring.current) ring.current.visible = false;
  }, [mapId, moveTarget, ring]);
}

'use client';

/**
 * 河岸佈告欄的鏡頭對焦器：把 OrbitControls 的跟隨鏡頭平滑插值到戶外佈告欄機位，
 * 收鏡時再插值回「跟隨目標 ＋ 玩家原本的環繞偏移」，玩家拖過的視角不會被吃掉。
 */
import * as THREE from 'three';
import type { OrbitControls as Controls } from 'three-stdlib';
import {
  boardFocusBlend,
  boardFocusCamera,
  boardFocusEase,
} from '../../../features/world/engine/teaStreetBoardFocus';

export interface BoardCameraRig {
  /** 回傳 true 代表這一幀鏡頭由對焦器接管，場景不要再套用跟隨位移。 */
  update: (
    camera: THREE.Camera,
    controls: Controls | null,
    followTarget: THREE.Vector3,
    active: boolean,
    delta: number,
  ) => boolean;
}

export function createBoardCameraRig(): BoardCameraRig {
  const state = {
    blend: 0,
    offset: new THREE.Vector3(0, 4.9, 9.2),
    follow: new THREE.Vector3(),
    followPose: new THREE.Vector3(),
    focusPosition: new THREE.Vector3(),
    focusTarget: new THREE.Vector3(),
  };

  return {
    update(camera, controls, followTarget, active, delta) {
      if (active && state.blend <= 0) {
        state.offset.copy(camera.position).sub(controls ? controls.target : followTarget);
      }
      if (!active && state.blend <= 0) return false;
      state.blend = boardFocusBlend(state.blend, active, delta);
      const pose = boardFocusCamera();
      state.focusPosition.set(...pose.position);
      state.focusTarget.set(...pose.target);
      state.follow.copy(followTarget);
      const ease = boardFocusEase(state.blend);
      state.followPose.copy(state.follow).add(state.offset);
      camera.position.lerpVectors(state.followPose, state.focusPosition, ease);
      if (controls) {
        controls.target.lerpVectors(state.follow, state.focusTarget, ease);
        controls.update();
      } else {
        camera.lookAt(ease > 0.5 ? state.focusTarget : state.follow);
      }
      return ease > 0.001;
    },
  };
}

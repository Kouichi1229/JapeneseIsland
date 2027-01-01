'use client';

/**
 * 望遠鏡賞景的長焦相機：把 3D 相機平滑推上目鏡機位，並收窄視野角。
 *
 * 環視角度由 UI 拖曳／方向鍵寫進 `pan`，這裡只負責每幀插值；
 * 機位、注視點與視野角全部來自 `shirakawaBinocularView` 的純計算。
 */
import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  binocularBlend,
  binocularCameraPose,
} from '../../../features/shirakawa/engine/shirakawaBinocularView';

const POSE_POSITION = new THREE.Vector3();
const POSE_TARGET = new THREE.Vector3();

export default function ShirakawaBinocularCamera({ pan }: { pan: number }) {
  const camera = useThree((state) => state.camera);
  const position = useRef(new THREE.Vector3());
  const target = useRef(new THREE.Vector3());
  const ready = useRef(false);

  useFrame((_, delta) => {
    const pose = binocularCameraPose(pan);
    POSE_POSITION.set(pose.position[0], pose.position[1], pose.position[2]);
    POSE_TARGET.set(pose.target[0], pose.target[1], pose.target[2]);
    if (!ready.current) {
      position.current.copy(POSE_POSITION);
      target.current.copy(POSE_TARGET);
      ready.current = true;
    }
    const blend = binocularBlend(Math.min(delta, 0.05));
    position.current.lerp(POSE_POSITION, blend);
    target.current.lerp(POSE_TARGET, blend);
    camera.position.copy(position.current);
    camera.lookAt(target.current);
    const perspective = camera as THREE.PerspectiveCamera;
    if (Math.abs(perspective.fov - pose.fov) > 0.05) {
      perspective.fov += (pose.fov - perspective.fov) * blend;
      perspective.updateProjectionMatrix();
    }
  });

  return null;
}

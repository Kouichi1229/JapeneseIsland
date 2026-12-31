'use client';

import { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import type * as THREE from 'three';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { ShirakawaCameraPreset } from '../../../data/shirakawa/zones';

/** 分區環景相機：切換分區或展望台機位時把鏡頭擺到資料層指定的位置。 */
export default function ShirakawaCameraRig({
  preset,
  enabled = true,
}: {
  preset: ShirakawaCameraPreset;
  enabled?: boolean;
}) {
  const controls = useRef<OrbitControlsImpl | null>(null);
  const camera = useThree((state) => state.camera);
  const [px, py, pz] = preset.position;
  const [tx, ty, tz] = preset.target;

  useEffect(() => {
    camera.position.set(px, py, pz);
    (camera as THREE.PerspectiveCamera).fov = preset.fov;
    camera.updateProjectionMatrix();
    camera.lookAt(tx, ty, tz);
    const current = controls.current;
    if (current) {
      current.target.set(tx, ty, tz);
      current.update();
    }
  }, [camera, px, py, pz, tx, ty, tz, preset.fov]);

  return <OrbitControls
    ref={controls}
    makeDefault
    enabled={enabled}
    target={[tx, ty, tz]}
    minDistance={5}
    maxDistance={46}
    minPolarAngle={0.22}
    maxPolarAngle={1.42}
    enablePan={false}
    enableDamping
    dampingFactor={0.08}
  />;
}

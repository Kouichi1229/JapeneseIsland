'use client';

import { useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';

export interface KinjoInstance {
  position: [number, number, number];
  rotation?: [number, number, number];
  scale: number | [number, number, number];
}

/**
 * 金城町石疊道的共用 InstancedMesh：石板、收邊石、藤蔓葉簇、瓦片與柵欄
 * 都由同一個元件批次繪製。幾何與材質是模組層級單例，因此 `dispose={null}`，
 * 由建立幾何的呼叫端負責釋放。
 */
export function KinjoInstances({
  items,
  geometry,
  material,
  castShadow = true,
  receiveShadow = true,
}: {
  items: readonly KinjoInstance[];
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  castShadow?: boolean;
  receiveShadow?: boolean;
}) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const target = mesh.current;
    if (!target) return;
    const dummy = new THREE.Object3D();
    items.forEach((item, index) => {
      dummy.position.set(...item.position);
      dummy.rotation.set(...(item.rotation ?? [0, 0, 0]));
      if (typeof item.scale === 'number') dummy.scale.setScalar(item.scale);
      else dummy.scale.set(...item.scale);
      dummy.updateMatrix();
      target.setMatrixAt(index, dummy.matrix);
    });
    target.instanceMatrix.needsUpdate = true;
    target.computeBoundingSphere();
  }, [items]);
  if (!items.length) return null;
  return <instancedMesh
    ref={mesh}
    args={[geometry, material, items.length]}
    castShadow={castShadow}
    receiveShadow={receiveShadow}
    frustumCulled={false}
    dispose={null}
  />;
}

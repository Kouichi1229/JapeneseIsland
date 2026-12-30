'use client';

import { useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';

export type BoxInstance = {
  position: [number, number, number];
  scale: [number, number, number];
  rotation?: [number, number, number];
};

/** 茶街大量重複的方塊（石板、格子、瓦片）共用一個 InstancedMesh。 */
export default function InstancedBoxes({ items, material, castShadow = true, receiveShadow = false }: {
  items: BoxInstance[];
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
      dummy.scale.set(...item.scale);
      dummy.updateMatrix();
      target.setMatrixAt(index, dummy.matrix);
    });
    target.instanceMatrix.needsUpdate = true;
    target.computeBoundingSphere();
  }, [items]);
  if (!items.length) return null;
  return <instancedMesh ref={mesh} args={[undefined, undefined, items.length]} material={material} castShadow={castShadow} receiveShadow={receiveShadow} frustumCulled={false}>
    <boxGeometry args={[1, 1, 1]} />
  </instancedMesh>;
}

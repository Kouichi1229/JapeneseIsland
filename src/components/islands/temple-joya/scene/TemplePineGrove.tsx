"use client";

/**
 * 島嶼四周的圓潤松樹林。
 *
 * 舊版的錐狀常綠樹在古剎島上看起來像「散落的三角形尖刺」，這裡改用
 * 三層圓潤樹冠（低面數二十面體）＋短樹幹：樹幹底部深嵌島面（Y = 0），
 * 樹冠層層收分，從任何角度看都是整齊圓潤的翠綠松樹。
 * 座標與碰撞半徑全部讀 `SENSOJI_PINES`（由 `TEMPLE_PROPS` 驅動稽核）。
 */
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { SENSOJI_PINES } from "@/data/culture/templeSensojiPlan";
import { TEMPLE_MATERIALS as M } from "./templeMaterials";

/** 松樹的三層樹冠：半徑、中心高度與縱向比例（全部相對樹幹底部）。 */
const PINE_CROWNS = [
  { radius: 0.92, y: 1.18, squash: 0.78, color: "#2F5A3D" },
  { radius: 0.72, y: 1.72, squash: 0.74, color: "#3F7349" },
  { radius: 0.46, y: 2.16, squash: 0.7, color: "#5C9160" },
] as const;

export default function TemplePineGrove() {
  const trunk = useRef<THREE.InstancedMesh>(null);
  const crowns = useRef<Array<THREE.InstancedMesh | null>>([]);

  const materials = useMemo(
    () => PINE_CROWNS.map((crown) => new THREE.MeshStandardMaterial({
      color: crown.color, roughness: 0.95, flatShading: true,
    })),
    [],
  );
  useLayoutEffect(() => () => materials.forEach((material) => material.dispose()), [materials]);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    SENSOJI_PINES.forEach((pine, index) => {
      dummy.position.set(pine.x, 0.42 * pine.scale, pine.z);
      dummy.rotation.set(0, index * 1.1, 0);
      dummy.scale.setScalar(pine.scale);
      dummy.updateMatrix();
      trunk.current?.setMatrixAt(index, dummy.matrix);
      PINE_CROWNS.forEach((crown, tier) => {
        dummy.position.set(pine.x, crown.y * pine.scale, pine.z);
        dummy.rotation.set(0, index * 1.1 + tier * 0.4, 0);
        dummy.scale.set(pine.scale, pine.scale * crown.squash, pine.scale);
        dummy.updateMatrix();
        crowns.current[tier]?.setMatrixAt(index, dummy.matrix);
      });
    });
    if (trunk.current) {
      trunk.current.instanceMatrix.needsUpdate = true;
      trunk.current.computeBoundingSphere();
    }
    for (const mesh of crowns.current) {
      if (!mesh) continue;
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
    }
  }, []);

  return <group name="temple-pine-grove">
    <instancedMesh ref={trunk} args={[undefined, undefined, SENSOJI_PINES.length]} material={M.beam} frustumCulled={false}>
      <cylinderGeometry args={[0.12, 0.16, 0.84, 6]} />
    </instancedMesh>
    {PINE_CROWNS.map((crown, tier) => <instancedMesh
      key={`pine-crown-${tier}`}
      ref={(mesh) => { crowns.current[tier] = mesh; }}
      args={[undefined, undefined, SENSOJI_PINES.length]}
      material={materials[tier]}
      frustumCulled={false}
    >
      <icosahedronGeometry args={[crown.radius, 1]} />
    </instancedMesh>)}
  </group>;
}

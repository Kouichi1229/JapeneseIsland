"use client";

import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import type { EmaMotif, EmaWish } from "@/features/culture/types";

/**
 * 繪馬 3D 模型共用零件：五角形木板、圖案小浮雕與懸掛繩。
 *
 * 神社島參道場景與外部 3D 島嶼的繪馬掛所共用同一組幾何與材質，
 * 避免兩邊各做一套而出現不同外觀；材質為模組層級共用，不在 render loop 內建立。
 */

export const EMA_PLAQUE_GEOMETRY = (() => {
  const shape = new THREE.Shape();
  shape.moveTo(-0.3, -0.2);
  shape.lineTo(0.3, -0.2);
  shape.lineTo(0.3, 0.08);
  shape.lineTo(0, 0.28);
  shape.lineTo(-0.3, 0.08);
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.045, bevelEnabled: false });
  geometry.center();
  return geometry;
})();

export const EMA_MATERIALS = {
  plaque: new THREE.MeshStandardMaterial({ color: "#e6cfa4", roughness: 0.92, flatShading: true }),
  plaqueBack: new THREE.MeshStandardMaterial({ color: "#c9a878", roughness: 0.95, flatShading: true }),
  ink: new THREE.MeshStandardMaterial({ color: "#3b2a1c", roughness: 0.9 }),
  fox: new THREE.MeshStandardMaterial({ color: "#d88b42", roughness: 0.85, flatShading: true }),
  sakura: new THREE.MeshStandardMaterial({ color: "#e78aa5", roughness: 0.8, flatShading: true }),
  sakuraCore: new THREE.MeshStandardMaterial({ color: "#f6d365", roughness: 0.7 }),
  daruma: new THREE.MeshStandardMaterial({ color: "#c8402f", roughness: 0.8, flatShading: true }),
  white: new THREE.MeshStandardMaterial({ color: "#fff8ec", roughness: 0.9 }),
  gold: new THREE.MeshStandardMaterial({ color: "#d4a94a", roughness: 0.35, metalness: 0.5 }),
  rope: new THREE.MeshStandardMaterial({ color: "#d8c08a", roughness: 1, flatShading: true }),
  vermilion: new THREE.MeshStandardMaterial({ color: "#c0392b", roughness: 0.72, flatShading: true }),
  vermilionDark: new THREE.MeshStandardMaterial({ color: "#8f2a20", roughness: 0.8, flatShading: true }),
};

export function EmaMotifMesh({ motif }: { motif: EmaMotif }) {
  switch (motif) {
    case "torii":
      return <group>
        {[-0.09, 0.09].map((x) => <mesh key={`ema-torii-post-${x}`} position={[x, -0.02, 0]} material={EMA_MATERIALS.vermilion}>
          <boxGeometry args={[0.026, 0.16, 0.02]} />
        </mesh>)}
        <mesh position={[0, 0.07, 0]} material={EMA_MATERIALS.vermilion}>
          <boxGeometry args={[0.26, 0.034, 0.024]} />
        </mesh>
        <mesh position={[0, 0.02, 0]} material={EMA_MATERIALS.vermilionDark}>
          <boxGeometry args={[0.2, 0.022, 0.02]} />
        </mesh>
      </group>;
    case "fox":
      return <group>
        <mesh position={[0, -0.02, 0]} material={EMA_MATERIALS.fox}>
          <coneGeometry args={[0.09, 0.17, 5]} />
        </mesh>
        {[-0.06, 0.06].map((x) => <mesh key={`ema-fox-ear-${x}`} position={[x, 0.09, 0]} material={EMA_MATERIALS.fox}>
          <coneGeometry args={[0.03, 0.06, 4]} />
        </mesh>)}
        {[-0.035, 0.035].map((x) => <mesh key={`ema-fox-eye-${x}`} position={[x, 0.01, 0.055]} material={EMA_MATERIALS.ink}>
          <sphereGeometry args={[0.011, 6, 5]} />
        </mesh>)}
      </group>;
    case "sakura":
      return <group position={[0, 0, 0.012]}>
        {[0, 72, 144, 216, 288].map((angle) => {
          const radians = (angle * Math.PI) / 180;
          return <mesh key={`ema-sakura-${angle}`} position={[Math.cos(radians) * 0.07, Math.sin(radians) * 0.07, 0]} material={EMA_MATERIALS.sakura}>
            <sphereGeometry args={[0.045, 6, 5]} />
          </mesh>;
        })}
        <mesh position={[0, 0, 0.02]} material={EMA_MATERIALS.sakuraCore}>
          <sphereGeometry args={[0.03, 6, 5]} />
        </mesh>
      </group>;
    case "daruma":
      return <group>
        <mesh position={[0, 0, 0]} material={EMA_MATERIALS.daruma}>
          <sphereGeometry args={[0.1, 8, 7]} />
        </mesh>
        {[-0.035, 0.035].map((x) => <mesh key={`ema-daruma-eye-${x}`} position={[x, 0.02, 0.085]} material={EMA_MATERIALS.white}>
          <sphereGeometry args={[0.022, 6, 5]} />
        </mesh>)}
        <mesh position={[0, 0.095, 0]} rotation={[0, 0, Math.PI / 2]} material={EMA_MATERIALS.gold}>
          <cylinderGeometry args={[0.008, 0.008, 0.16, 5]} />
        </mesh>
      </group>;
    default:
      return null;
  }
}

/** 單塊懸掛繪馬：繩子、五角木板與圖案；玩家繪馬外加金色描邊。 */
export function EmaPlaqueMesh({
  motif,
  userWish,
  scale = 1,
  seed = 0,
  onSelect,
}: {
  motif: EmaMotif;
  userWish?: EmaWish;
  scale?: number;
  seed?: number;
  onSelect?: () => void;
}) {
  const group = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!group.current) return;
    const time = state.clock.elapsedTime;
    group.current.rotation.z = Math.sin(time * 1.05 + seed) * 0.065;
    group.current.rotation.x = Math.sin(time * 0.78 + seed * 1.7) * 0.038;
  });

  return <group
    ref={group}
    position={[0, 0, 0]}
    scale={scale}
    onClick={onSelect ? (event) => { event.stopPropagation(); onSelect(); } : undefined}
  >
    <mesh position={[0, -0.1, 0]} material={EMA_MATERIALS.rope}>
      <cylinderGeometry args={[0.012, 0.012, 0.2, 5]} />
    </mesh>
    {userWish && <mesh position={[0, -0.34, -0.012]} geometry={EMA_PLAQUE_GEOMETRY} material={EMA_MATERIALS.gold} scale={1.1} />}
    <mesh position={[0, -0.34, 0]} geometry={EMA_PLAQUE_GEOMETRY} material={EMA_MATERIALS.plaque} />
    <mesh position={[0, -0.34, -0.028]} geometry={EMA_PLAQUE_GEOMETRY} material={EMA_MATERIALS.plaqueBack} scale={0.94} />
    <group position={[0, -0.34, 0.03]}>
      <EmaMotifMesh motif={motif} />
    </group>
  </group>;
}

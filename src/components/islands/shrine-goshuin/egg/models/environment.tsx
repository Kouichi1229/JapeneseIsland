"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { SHRINE_MATERIALS as M } from "../../shrineSceneMaterials";
import type { Vec3 } from "../types";

/** 河津櫻：深粉色花冠層層堆疊，背景整排種植就能同時入鏡。 */
export function KawazuCherry({ position, scale = 1, phase = 0 }: { position: Vec3; scale?: number; phase?: number }) {
  const crown = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!crown.current) return;
    crown.current.rotation.z = Math.sin(clock.elapsedTime * 0.7 + phase) * 0.03;
  });
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.75, 0]} castShadow material={M.trunk}>
      <cylinderGeometry args={[0.11, 0.17, 1.5, 6]} />
    </mesh>
    <mesh position={[0.32, 1.35, 0.05]} rotation={[0, 0, -0.6]} material={M.trunk}>
      <cylinderGeometry args={[0.06, 0.09, 0.7, 5]} />
    </mesh>
    <group ref={crown} position={[0, 1.75, 0]}>
      {[[0, 0, 0, 0.78], [-0.46, -0.18, 0.1, 0.5], [0.48, -0.1, -0.08, 0.54], [0.16, 0.34, 0.12, 0.44]].map(([x, y, z, radius], index) => <mesh
        key={`kawazu-crown-${index}`}
        position={[x, y, z]}
        castShadow
      >
        <icosahedronGeometry args={[radius, 1]} />
        <meshStandardMaterial color={index % 2 === 0 ? "#f278a9" : "#f7a8c6"} roughness={0.85} flatShading />
      </mesh>)}
      {[[-0.24, 0.16, 0.5], [0.34, 0.02, 0.46], [0.02, -0.28, 0.52]].map(([x, y, z], index) => <mesh key={`kawazu-blossom-${index}`} position={[x, y, z]}>
        <sphereGeometry args={[0.1, 8, 6]} />
        <meshStandardMaterial color="#ffe0ec" roughness={0.8} />
      </mesh>)}
    </group>
  </group>;
}

/** 漫天飄落的花瓣：粉紅花瓣循環落下；burst 觸發時加速並提高密度，形成一陣花瓣雨。 */
export function FallingPetals({ count = 34, color = "#ffb3cd", burst = 0 }: { count?: number; color?: string; burst?: number }) {
  const group = useRef<THREE.Group>(null);
  const burstStart = useRef<number | null>(null);
  const seenBurst = useRef(0);
  const seeds = useMemo(() => Array.from({ length: count }, (_, index) => ({
    x: Math.sin(index * 2.37) * 3.6,
    z: -0.8 + Math.cos(index * 1.71) * 2.6,
    speed: 0.28 + (index % 5) * 0.07,
    drift: 0.25 + (index % 4) * 0.12,
    offset: (index / count) * 4.2,
    spin: 0.6 + (index % 3) * 0.35,
  })), [count]);

  useFrame(({ clock }) => {
    if (!group.current) return;
    const time = clock.elapsedTime;
    if (burst !== seenBurst.current) {
      seenBurst.current = burst;
      if (burst > 0) burstStart.current = time;
    }
    const burstAge = burstStart.current === null ? 99 : time - burstStart.current;
    const boost = burstAge < 2.4 ? 1 + (1 - burstAge / 2.4) * 2.2 : 1;
    group.current.children.forEach((child, index) => {
      const seed = seeds[index];
      const life = ((time * seed.speed * boost + seed.offset) % 4.2) / 4.2;
      child.position.set(
        seed.x + Math.sin(time * 0.9 * boost + index) * seed.drift * (0.6 + boost * 0.4),
        3.1 - life * 3.2,
        seed.z + Math.cos(time * 0.7 + index) * seed.drift * 0.5,
      );
      child.rotation.set(time * seed.spin * boost, time * seed.spin * 0.7, time * seed.spin * 1.3);
      const mesh = child as THREE.Mesh;
      const material = mesh.material as THREE.MeshBasicMaterial;
      material.opacity = burstAge < 2.4 ? 0.95 : 0.78;
      mesh.visible = burstAge < 2.4 || index % 2 === 0;
    });
  });

  return <group ref={group}>
    {seeds.map((seed, index) => <mesh key={`petal-${index}`}>
      <planeGeometry args={[0.11, 0.085]} />
      <meshBasicMaterial color={color} transparent opacity={0.85} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
    </mesh>)}
  </group>;
}

export function ShimenawaScene() {
  return <group>
    <mesh position={[-2.5, 1.8, 0]} castShadow material={M.wood}><cylinderGeometry args={[0.18, 0.22, 3.6, 8]} /></mesh>
    <mesh position={[2.5, 1.8, 0]} castShadow material={M.wood}><cylinderGeometry args={[0.18, 0.22, 3.6, 8]} /></mesh>
    <mesh position={[0, 3.45, 0]} rotation={[0, 0, Math.PI / 2]} castShadow material={M.rope}>
      <cylinderGeometry args={[0.36, 0.44, 5.2, 10]} />
    </mesh>
    {[-1.7, -0.58, 0.58, 1.7].map((x, index) => <group key={`shide-${x}`} position={[x, 2.95 - index * 0.06, 0]}>
      <mesh position={[0, -0.42, 0]} material={M.shide}><boxGeometry args={[0.36, 0.64, 0.03]} /></mesh>
      <mesh position={[0.15, -0.82, 0]} rotation={[0, 0, -0.35]} material={M.shide}><boxGeometry args={[0.32, 0.36, 0.03]} /></mesh>
    </group>)}
    <mesh position={[0, 0.45, -0.3]} castShadow material={M.wood}><boxGeometry args={[1.9, 0.9, 0.8]} /></mesh>
    <mesh position={[0, 0.95, -0.3]} material={M.darkWood}><boxGeometry args={[1.6, 0.08, 0.5]} /></mesh>
    {[0, 1, 2].map((index) => <mesh key={`rope-twist-${index}`} position={[-1.5 + index * 1.5, 3.4, 0.02]} rotation={[0, 0, 0.5]} material={M.rope}>
      <torusGeometry args={[0.26, 0.06, 6, 12]} />
    </mesh>)}
  </group>;
}

/** 古杉：鳥鳴時樹冠隨風搖曳。 */
export function SwayingCedar({ pulse }: { pulse: number }) {
  const crown = useRef<THREE.Group>(null);
  const started = useRef<number | null>(null);
  const seen = useRef(0);

  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    if (pulse !== seen.current) {
      seen.current = pulse;
      if (pulse > 0) started.current = time;
    }
    const age = started.current === null ? 99 : time - started.current;
    const energy = age < 2.4 ? 1 - age / 2.4 : 0;
    if (!crown.current) return;
    crown.current.rotation.z = Math.sin(time * 2.4) * (0.02 + energy * 0.16);
    crown.current.rotation.x = Math.cos(time * 1.9) * (0.01 + energy * 0.05);
  });

  return <group>
    <mesh position={[0, 0.7, 0]} castShadow material={M.trunk}><cylinderGeometry args={[0.1, 0.14, 1.4, 6]} /></mesh>
    <group ref={crown}>
      {[0, 1, 2].map((index) => <mesh key={`cedar-${index}`} position={[0, 1.35 + index * 0.52, 0]} castShadow material={index % 2 === 0 ? M.moss : M.ground}>
        <coneGeometry args={[0.74 - index * 0.15, 0.88, 7]} />
      </mesh>)}
    </group>
  </group>;
}

/** 杉林飄落的綠色葉片粒子。 */
export function FallingLeaves({ pulse, position }: { pulse: number; position: Vec3 }) {
  const group = useRef<THREE.Group>(null);
  const started = useRef<number | null>(null);
  const seen = useRef(0);
  const leaves = useMemo(() => Array.from({ length: 16 }, (_, index) => ({
    x: Math.sin(index * 1.9) * 1.0,
    z: Math.cos(index * 2.3) * 0.9,
    speed: 0.5 + (index % 4) * 0.18,
    offset: (index / 16) * 2.4,
    spin: 1.1 + (index % 3) * 0.6,
  })), []);

  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    if (pulse !== seen.current) {
      seen.current = pulse;
      if (pulse > 0) started.current = time;
    }
    if (!group.current) return;
    const age = started.current === null ? 99 : time - started.current;
    const active = age < 3.2;
    group.current.visible = active;
    if (!active) return;
    group.current.children.forEach((child, index) => {
      const leaf = leaves[index];
      const life = ((time * leaf.speed + leaf.offset) % 2.4) / 2.4;
      child.position.set(leaf.x + Math.sin(time * 1.4 + index) * 0.24, 3.0 - life * 3.1, leaf.z);
      child.rotation.set(time * leaf.spin, time * leaf.spin * 0.8, time * leaf.spin * 1.2);
    });
  });

  return <group ref={group} position={position} visible={false}>
    {leaves.map((leaf, index) => <mesh key={`leaf-${index}`}>
      <planeGeometry args={[0.1, 0.055]} />
      <meshStandardMaterial color="#7fae5a" side={THREE.DoubleSide} roughness={0.9} />
    </mesh>)}
  </group>;
}

/** 正宮御幌（白色布簾）：靜心一禮時隨風輕拂。 */
export function ShrineCurtain({ pulse }: { pulse: number }) {
  const pivot = useRef<THREE.Group>(null);
  const started = useRef<number | null>(null);
  const seen = useRef(0);

  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    if (pulse !== seen.current) {
      seen.current = pulse;
      if (pulse > 0) started.current = time;
    }
    if (!pivot.current) return;
    const age = started.current === null ? 99 : time - started.current;
    const energy = age < 2.6 ? 1 - age / 2.6 : 0;
    pivot.current.rotation.z = Math.sin(time * 1.6) * 0.02 + Math.sin(time * 4.2) * 0.16 * energy;
    pivot.current.rotation.x = Math.cos(time * 3.4) * 0.08 * energy;
  });

  return <group ref={pivot} position={[0, 2.15, 1.72]}>
    <mesh position={[0, -0.6, 0]}>
      <planeGeometry args={[3.0, 1.2]} />
      <meshStandardMaterial color="#fdfbf4" roughness={0.85} side={THREE.DoubleSide} />
    </mesh>
  </group>;
}

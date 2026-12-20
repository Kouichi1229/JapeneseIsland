"use client";

import { Fragment, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import type { ReactNode } from "react";
import type { ShrineCultureItem, ShrineLandmarkId } from "@/features/culture/types";
import { SHRINE_MATERIALS as M } from "./shrineSceneMaterials";
import { WORLD_FLOAT_LABEL_CLASS } from "@/components/world/WorldFloatLabel";

/**
 * 八社獨立造景渲染器。
 *
 * 每座神社在同一個模組化場景骨架下，以 shrine.scene.landmarks 的 ID 清單
 * 動態組出千本鳥居、御手洗川、雷門大燈籠、河津櫻、大石段、大注連繩、
 * 神明造與海上鳥居；拜殿本體另依神社建築樣式（朱紅／銅綠歇山／神明造／樓門）
 * 決定，其餘裝飾全部由資料驅動。粒子效果只在既有 mesh 上更新矩陣。
 */

type Vec3 = [number, number, number];

function MiniTorii({ position, scale = 1, material = M.vermilion }: { position: Vec3; scale?: number; material?: THREE.Material }) {
  return <group position={position} scale={scale}>
    {[-1.05, 1.05].map((x) => <mesh key={`mini-pillar-${x}`} position={[x, 1.15, 0]} material={material}>
      <cylinderGeometry args={[0.11, 0.13, 2.3, 6]} />
    </mesh>)}
    <mesh position={[0, 2.42, 0]} material={material}>
      <boxGeometry args={[2.9, 0.18, 0.3]} />
    </mesh>
    <mesh position={[0, 2.58, 0]} material={M.vermilionDark}>
      <boxGeometry args={[3.2, 0.16, 0.38]} />
    </mesh>
    <mesh position={[0, 1.78, 0]} material={material}>
      <boxGeometry args={[2.5, 0.14, 0.2]} />
    </mesh>
  </group>;
}

function SenbonTorii() {
  return <group>
    {Array.from({ length: 15 }, (_, index) => {
      const z = 11.5 - index * 1.5;
      const offset = index % 2 === 0 ? -0.12 : 0.12;
      return <MiniTorii key={`senbon-${index}`} position={[offset, 0, z]} scale={0.95} />;
    })}
  </group>;
}

function FoxStatue({ position, rotation = 0 }: { position: Vec3; rotation?: number }) {
  return <group position={position} rotation={[0, rotation, 0]}>
    <mesh position={[0, 0.12, 0]} material={M.stone}>
      <boxGeometry args={[0.72, 0.24, 0.72]} />
    </mesh>
    <mesh position={[0, 0.62, 0]} material={M.foxStone}>
      <cylinderGeometry args={[0.2, 0.3, 0.85, 6]} />
    </mesh>
    <mesh position={[0, 1.16, 0.04]} material={M.foxStone}>
      <sphereGeometry args={[0.28, 8, 6]} />
    </mesh>
    <mesh position={[0, 1.3, 0.26]} material={M.foxStone}>
      <coneGeometry args={[0.13, 0.3, 5]} />
    </mesh>
    {[-0.16, 0.16].map((x) => <mesh key={`fox-ear-${x}`} position={[x, 1.44, 0]} rotation={[0, 0, x > 0 ? -0.2 : 0.2]} material={M.foxStone}>
      <coneGeometry args={[0.08, 0.24, 4]} />
    </mesh>)}
    <mesh position={[0, 0.92, 0.2]} material={M.bib}>
      <boxGeometry args={[0.34, 0.26, 0.08]} />
    </mesh>
    <mesh position={[0, 1.08, 0.34]} material={M.gold}>
      <boxGeometry args={[0.3, 0.06, 0.06]} />
    </mesh>
    <mesh position={[0, 0.96, 0.38]} material={M.gold}>
      <sphereGeometry args={[0.07, 6, 5]} />
    </mesh>
  </group>;
}

function OmokaruStone({ position }: { position: Vec3 }) {
  return <group position={position}>
    <mesh position={[0, 0.18, 0]} material={M.stone}>
      <cylinderGeometry args={[0.44, 0.54, 0.36, 6]} />
    </mesh>
    <mesh position={[0, 0.72, 0]} material={M.stone}>
      <cylinderGeometry args={[0.16, 0.2, 0.9, 6]} />
    </mesh>
    <mesh position={[0, 1.24, 0]} material={M.stone}>
      <boxGeometry args={[0.62, 0.22, 0.62]} />
    </mesh>
    <mesh position={[0, 1.48, 0]} material={M.whiteStone}>
      <sphereGeometry args={[0.3, 10, 8]} />
    </mesh>
    <mesh position={[0, 1.7, 0]} material={M.gold}>
      <torusGeometry args={[0.14, 0.03, 6, 12]} />
    </mesh>
  </group>;
}

function VermilionHaiden({ position, roof = M.roof, withBell = true }: { position: Vec3; roof?: THREE.Material; withBell?: boolean }) {
  return <group position={position}>
    <mesh position={[0, 0.35, 0]} material={M.stone}>
      <boxGeometry args={[6.4, 0.7, 4.6]} />
    </mesh>
    <mesh position={[0, 1.55, -0.3]} material={M.plaster}>
      <boxGeometry args={[5.2, 1.8, 3.4]} />
    </mesh>
    {[-2.2, 0, 2.2].map((x) => <mesh key={`haiden-post-${x}`} position={[x, 1.6, 1.5]} material={M.vermilion}>
      <cylinderGeometry args={[0.13, 0.13, 2.1, 6]} />
    </mesh>)}
    <mesh position={[0, 2.75, -0.2]} rotation={[0.06, 0, 0]} material={roof}>
      <boxGeometry args={[6.6, 0.24, 4.4]} />
    </mesh>
    <mesh position={[0, 3.15, -0.2]} material={roof}>
      <boxGeometry args={[5.2, 0.22, 3.4]} />
    </mesh>
    <mesh position={[0, 1.0, 1.9]} material={M.darkWood}>
      <boxGeometry args={[2.2, 0.8, 0.8]} />
    </mesh>
    {[-0.6, -0.2, 0.2, 0.6].map((x) => <mesh key={`saisen-slat-${x}`} position={[x, 1.42, 1.9]} material={M.wood}>
      <boxGeometry args={[0.12, 0.06, 0.66]} />
    </mesh>)}
    {withBell && <>
      <mesh position={[0, 2.5, 1.35]} material={M.gold}>
        <sphereGeometry args={[0.3, 10, 8]} />
      </mesh>
      <mesh position={[0, 1.75, 1.35]} material={M.rope}>
        <cylinderGeometry args={[0.06, 0.06, 1.4, 5]} />
      </mesh>
      <mesh position={[0, 2.15, 1.15]} material={M.rope}>
        <boxGeometry args={[1.9, 0.16, 0.16]} />
      </mesh>
    </>}
  </group>;
}

function BroadleafTree({ position, scale = 1 }: { position: Vec3; scale?: number }) {
  return <group position={position} scale={scale}>
    <mesh position={[0, 1.4, 0]} material={M.trunk}>
      <cylinderGeometry args={[0.16, 0.24, 2.8, 5]} />
    </mesh>
    <mesh position={[0, 3.1, 0]} material={M.greenRoof}>
      <icosahedronGeometry args={[1.35, 0]} />
    </mesh>
    <mesh position={[0.7, 3.7, 0.3]} material={M.copperRoof}>
      <icosahedronGeometry args={[0.9, 0]} />
    </mesh>
    <mesh position={[-0.7, 3.5, -0.3]} material={M.greenRoof}>
      <icosahedronGeometry args={[0.82, 0]} />
    </mesh>
  </group>;
}

function MitarashiStream({ position }: { position: Vec3 }) {
  const shine = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!shine.current) return;
    shine.current.position.x = Math.sin(clock.elapsedTime * 0.5) * 3.2;
    shine.current.position.z = Math.cos(clock.elapsedTime * 0.4) * 0.4;
  });
  return <group position={position}>
    <mesh position={[0, 0.04, 0]} material={M.water}>
      <boxGeometry args={[15, 0.08, 2.6]} />
    </mesh>
    <mesh ref={shine} position={[0, 0.09, 0]} material={M.seaShine}>
      <boxGeometry args={[4.6, 0.02, 0.7]} />
    </mesh>
    {[-1.2, 1.2].map((z) => <mesh key={`stream-bank-${z}`} position={[0, 0.08, z]} material={M.stone}>
      <boxGeometry args={[15, 0.14, 0.28]} />
    </mesh>)}
    <group position={[0, 0.14, 0]}>
      <mesh position={[0, 0.16, 0]} material={M.vermilion}>
        <boxGeometry args={[2.6, 0.16, 3.2]} />
      </mesh>
      {[-1.3, 1.3].map((x) => <group key={`bridge-rail-${x}`}>
        <mesh position={[x, 0.68, 0]} material={M.vermilion}>
          <boxGeometry args={[0.12, 0.12, 3.2]} />
        </mesh>
        {[-1.4, 0, 1.4].map((z) => <mesh key={`bridge-post-${x}-${z}`} position={[x, 0.44, z]} material={M.vermilion}>
          <boxGeometry args={[0.12, 0.6, 0.12]} />
        </mesh>)}
      </group>)}
    </group>
  </group>;
}

function MaidenHall({ position }: { position: Vec3 }) {
  return <group position={position}>
    <mesh position={[0, 0.22, 0]} material={M.stone}>
      <boxGeometry args={[4.2, 0.44, 3.4]} />
    </mesh>
    {[[-1.6, -1.3], [1.6, -1.3], [-1.6, 1.3], [1.6, 1.3]].map(([x, z]) => <mesh key={`maiden-post-${x}-${z}`} position={[x, 1.5, z]} material={M.vermilion}>
      <cylinderGeometry args={[0.11, 0.11, 2.4, 6]} />
    </mesh>)}
    <mesh position={[0, 2.75, 0]} material={M.copperRoof}>
      <boxGeometry args={[4.6, 0.2, 3.8]} />
    </mesh>
    <mesh position={[0, 3.02, 0]} material={M.copperRoof}>
      <boxGeometry args={[3.4, 0.16, 2.8]} />
    </mesh>
    <mesh position={[0, 0.8, 0]} material={M.vermilionSoft}>
      <boxGeometry args={[2.6, 0.16, 1.8]} />
    </mesh>
    <mesh position={[0, 2.05, 0]} material={M.gold}>
      <sphereGeometry args={[0.16, 8, 6]} />
    </mesh>
  </group>;
}

function WaterFortuneTable({ position }: { position: Vec3 }) {
  return <group position={position} rotation={[0, -0.35, 0]}>
    <mesh position={[0, 0.62, 0]} material={M.lightWood}>
      <boxGeometry args={[1.5, 0.12, 0.9]} />
    </mesh>
    {[[-0.6, -0.32], [0.6, -0.32], [-0.6, 0.32], [0.6, 0.32]].map(([x, z]) => <mesh key={`fortune-leg-${x}-${z}`} position={[x, 0.3, z]} material={M.wood}>
      <boxGeometry args={[0.1, 0.6, 0.1]} />
    </mesh>)}
    <mesh position={[0, 0.72, 0.04]} material={M.white}>
      <boxGeometry args={[0.7, 0.03, 0.5]} />
    </mesh>
    <mesh position={[0.42, 0.78, -0.14]} material={M.stone}>
      <cylinderGeometry args={[0.18, 0.2, 0.16, 8]} />
    </mesh>
    <mesh position={[0.42, 0.86, -0.14]} material={M.water}>
      <cylinderGeometry args={[0.14, 0.14, 0.04, 8]} />
    </mesh>
  </group>;
}

function Kaminarimon() {
  return <group position={[0, 0, 13.6]}>
    {[-2.9, 2.9].map((x) => <mesh key={`kaminari-post-${x}`} position={[x, 2.4, 0]} material={M.vermilion}>
      <cylinderGeometry args={[0.26, 0.32, 4.8, 8]} />
    </mesh>)}
    <mesh position={[0, 4.95, 0]} material={M.vermilionDark}>
      <boxGeometry args={[7.4, 0.42, 0.7]} />
    </mesh>
    <mesh position={[0, 5.35, 0]} material={M.roof}>
      <boxGeometry args={[8.2, 0.3, 1.5]} />
    </mesh>
    <mesh position={[0, 3.3, 0]} material={M.darkWood}>
      <boxGeometry args={[0.1, 0.5, 0.1]} />
    </mesh>
    <mesh position={[0, 2.1, 0]} material={M.vermilionSoft}>
      <cylinderGeometry args={[1.05, 1.05, 1.9, 12]} />
    </mesh>
    <mesh position={[0, 2.1, 0]} material={M.vermilionDark}>
      <cylinderGeometry args={[1.08, 1.08, 0.16, 12]} />
    </mesh>
    <mesh position={[0, 3.02, 0]} material={M.gold}>
      <cylinderGeometry args={[1.08, 1.08, 0.1, 12]} />
    </mesh>
    <mesh position={[0, 1.16, 0]} material={M.gold}>
      <cylinderGeometry args={[1.08, 1.08, 0.1, 12]} />
    </mesh>
    <Html position={[0, 2.1, 0.9]} center distanceFactor={16} style={{ pointerEvents: "none" }} zIndexRange={[1, 10]}>
      <span className={`shrine-landmark-label ${WORLD_FLOAT_LABEL_CLASS} is-lantern`} lang="ja">雷門</span>
    </Html>
  </group>;
}

function NakamiseStalls() {
  const stalls: Array<[number, number]> = [];
  for (let index = 0; index < 6; index += 1) {
    const z = 9 - index * 2.4;
    stalls.push([-4.3, z], [4.3, z]);
  }
  return <group>
    {stalls.map(([x, z], index) => <group key={`stall-${index}`} position={[x, 0, z]} rotation={[0, x > 0 ? -0.35 : 0.35, 0]}>
      <mesh position={[0, 0.55, 0]} material={M.lightWood}>
        <boxGeometry args={[1.7, 0.7, 1.2]} />
      </mesh>
      <mesh position={[0, 1.02, 0]} material={M.wood}>
        <boxGeometry args={[1.8, 0.12, 1.3]} />
      </mesh>
      <mesh position={[0, 1.9, 0]} material={M.greenRoof}>
        <boxGeometry args={[1.9, 0.14, 1.5]} />
      </mesh>
      {[-0.8, 0.8].map((px) => <mesh key={`stall-post-${px}`} position={[px, 1.3, 0.55]} material={M.vermilion}>
        <boxGeometry args={[0.09, 1.3, 0.09]} />
      </mesh>)}
      <mesh position={[0, 1.5, 0.5]} material={M.glow}>
        <boxGeometry args={[0.3, 0.34, 0.3]} />
      </mesh>
      <mesh position={[0, 1.14, 0]} material={M.vermilionSoft}>
        <boxGeometry args={[1.2, 0.12, 0.9]} />
      </mesh>
    </group>)}
  </group>;
}

function JokoroIncense({ position }: { position: Vec3 }) {
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    group.current.children.forEach((child, index) => {
      const phase = (clock.elapsedTime * 0.32 + index * 0.18) % 1;
      child.position.y = 1.5 + phase * 2.4;
      child.position.x = Math.sin((phase + index) * Math.PI * 2) * 0.28;
      child.scale.setScalar(0.4 + phase * 0.9);
      const material = (child as THREE.Mesh).material as THREE.MeshStandardMaterial;
      material.opacity = 0.42 * (1 - phase);
    });
  });
  return <group position={position}>
    <mesh position={[0, 0.55, 0]} material={M.bronze}>
      <cylinderGeometry args={[0.72, 0.62, 1.1, 10]} />
    </mesh>
    <mesh position={[0, 1.16, 0]} material={M.bronze}>
      <cylinderGeometry args={[0.8, 0.8, 0.14, 10]} />
    </mesh>
    <group ref={group}>
      {Array.from({ length: 7 }, (_, index) => <mesh key={`smoke-${index}`} position={[0, 1.6, 0]} material={M.smoke.clone()}>
        <sphereGeometry args={[0.26, 6, 5]} />
      </mesh>)}
    </group>
  </group>;
}

function OmikujiStall({ position }: { position: Vec3 }) {
  return <group position={position} rotation={[0, -0.4, 0]}>
    <mesh position={[0, 0.9, 0]} material={M.plaster}>
      <boxGeometry args={[2.2, 1.8, 1.4]} />
    </mesh>
    <mesh position={[0, 1.92, 0]} material={M.roof}>
      <boxGeometry args={[2.6, 0.18, 1.8]} />
    </mesh>
    <mesh position={[0, 0.86, 0.74]} material={M.lightWood}>
      <boxGeometry args={[1.6, 0.12, 0.5]} />
    </mesh>
    <mesh position={[0, 1.18, 0.72]} material={M.darkWood}>
      <cylinderGeometry args={[0.24, 0.24, 0.52, 6]} />
    </mesh>
    <mesh position={[0, 1.46, 0.72]} material={M.wood}>
      <cylinderGeometry args={[0.26, 0.26, 0.06, 6]} />
    </mesh>
    {[-0.5, 0.5].map((x) => <mesh key={`omikuji-stick-${x}`} position={[x, 1.24, 0.6]} rotation={[0, 0, x > 0 ? -0.2 : 0.2]} material={M.white}>
      <boxGeometry args={[0.05, 0.36, 0.05]} />
    </mesh>)}
    <Html position={[0, 2.3, 0]} center distanceFactor={16} style={{ pointerEvents: "none" }} zIndexRange={[1, 10]}>
      <span className={`shrine-landmark-label ${WORLD_FLOAT_LABEL_CLASS} is-omikuji`} lang="ja">御神籤</span>
    </Html>
  </group>;
}

function KawazuSakura() {
  const trees: Array<[number, number, number]> = [
    [-4.9, 9.5, 1.15], [4.9, 8.5, 1.05], [-5.3, 4, 1.2], [5.3, 2.5, 1.1],
    [-5, -1.5, 1.15], [5, -3.5, 1.2], [-5.4, -7, 1.05], [5.4, -9, 1.15],
    [-4.8, -12.5, 1.1], [4.8, -14.5, 1.0],
  ];
  return <group>
    {trees.map(([x, z, scale], index) => <group key={`kawazu-${index}`} position={[x, 0, z]} scale={scale}>
      <mesh position={[0, 1.2, 0]} material={M.trunk}>
        <cylinderGeometry args={[0.17, 0.26, 2.4, 5]} />
      </mesh>
      <mesh position={[0, 2.9, 0]} material={M.sakuraDeep}>
        <icosahedronGeometry args={[1.5, 0]} />
      </mesh>
      <mesh position={[0.9, 3.4, 0.2]} material={M.sakura}>
        <icosahedronGeometry args={[1.0, 0]} />
      </mesh>
      <mesh position={[-0.9, 3.3, -0.2]} material={M.sakura}>
        <icosahedronGeometry args={[0.9, 0]} />
      </mesh>
      <mesh position={[0.1, 3.9, -0.1]} material={M.sakura}>
        <icosahedronGeometry args={[0.8, 0]} />
      </mesh>
    </group>)}
  </group>;
}

function PetalDrift() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const seeds = useMemo(() => Array.from({ length: 36 }, (_, index) => ({
    x: ((index * 13) % 120) / 10 - 6,
    z: 11 - ((index * 17) % 260) / 10,
    speed: 0.35 + ((index * 7) % 9) / 20,
    phase: index * 0.61,
  })), []);
  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const time = clock.elapsedTime;
    seeds.forEach((seed, index) => {
      const fall = (time * seed.speed + seed.phase) % 5.4;
      dummy.position.set(
        seed.x + Math.sin(time * 0.8 + seed.phase) * 0.7,
        5.4 - fall,
        seed.z + Math.cos(time * 0.5 + seed.phase) * 0.4,
      );
      dummy.rotation.set(time * 1.4 + seed.phase, time * 0.9, time * 0.6);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={meshRef} args={[undefined, undefined, seeds.length]} material={M.petal} frustumCulled={false}>
    <planeGeometry args={[0.18, 0.24]} />
  </instancedMesh>;
}

function EnmusubiRail({ position }: { position: Vec3 }) {
  const ribbons = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ribbons.current) return;
    ribbons.current.children.forEach((child, index) => {
      child.rotation.z = Math.sin(clock.elapsedTime * 1.6 + index) * 0.16;
    });
  });
  return <group position={position} rotation={[0, 0.3, 0]}>
    {[-1.5, 1.5].map((x) => <mesh key={`rail-post-${x}`} position={[x, 0.62, 0]} material={M.wood}>
      <boxGeometry args={[0.14, 1.24, 0.14]} />
    </mesh>)}
    <mesh position={[0, 1.14, 0]} material={M.darkWood}>
      <boxGeometry args={[3.2, 0.1, 0.12]} />
    </mesh>
    <mesh position={[0, 0.74, 0]} material={M.darkWood}>
      <boxGeometry args={[3.2, 0.08, 0.1]} />
    </mesh>
    <group ref={ribbons}>
      {[-1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2].map((x, index) => <mesh key={`ribbon-${x}`} position={[x, 0.98, 0.1]} material={index % 2 === 0 ? M.sakura : M.sakuraDeep}>
        <boxGeometry args={[0.12, 0.34, 0.03]} />
      </mesh>)}
    </group>
    <Html position={[0, 1.55, 0]} center distanceFactor={16} style={{ pointerEvents: "none" }} zIndexRange={[1, 10]}>
      <span className={`shrine-landmark-label ${WORLD_FLOAT_LABEL_CLASS} is-ribbon`} lang="ja">えんむすび</span>
    </Html>
  </group>;
}

function ShiraishiPath() {
  return <group>
    {Array.from({ length: 12 }, (_, index) => <mesh key={`shiraishi-${index}`} position={[0, 0.075, 17 - index * 2.6]} material={M.whiteStone}>
      <boxGeometry args={[4.1, 0.03, 0.16]} />
    </mesh>)}
    {[-2.6, 2.6].map((x) => <mesh key={`shiraishi-rail-${x}`} position={[x, 0.32, 2]} material={M.whiteStone}>
      <boxGeometry args={[0.18, 0.44, 30]} />
    </mesh>)}
  </group>;
}

function OdanDanStairs() {
  return <group position={[0, 0, -8.2]}>
    {Array.from({ length: 8 }, (_, index) => <mesh
      key={`odan-step-${index}`}
      position={[0, 0.11 + index * 0.22, -index * 0.72]}
      material={M.whiteStone}
    >
      <boxGeometry args={[5.2, 0.24 + index * 0.22, 0.74]} />
    </mesh>)}
    {[-2.75, 2.75].map((x) => <mesh key={`odan-rail-${x}`} position={[x, 0.95, -2.6]} rotation={[-0.28, 0, 0]} material={M.whiteStone}>
      <boxGeometry args={[0.26, 0.3, 6.6]} />
    </mesh>)}
  </group>;
}

function TwoStoryRoumon({ position }: { position: Vec3 }) {
  return <group position={position}>
    <mesh position={[0, 0.35, 0]} material={M.whiteStone}>
      <boxGeometry args={[7, 0.7, 5]} />
    </mesh>
    {[-2.6, -0.9, 0.9, 2.6].map((x) => <mesh key={`roumon-post-${x}`} position={[x, 1.9, 1.6]} material={M.vermilion}>
      <cylinderGeometry args={[0.16, 0.16, 2.6, 6]} />
    </mesh>)}
    <mesh position={[0, 2.1, -0.4]} material={M.plaster}>
      <boxGeometry args={[5.8, 2.2, 3.6]} />
    </mesh>
    <mesh position={[0, 3.4, -0.2]} material={M.vermilion}>
      <boxGeometry args={[6.6, 0.26, 4.4]} />
    </mesh>
    <mesh position={[0, 4.1, -0.2]} material={M.plaster}>
      <boxGeometry args={[4.4, 1.2, 3]} />
    </mesh>
    {[-1.7, -0.6, 0.6, 1.7].map((x) => <mesh key={`roumon-upper-${x}`} position={[x, 4.1, 1.3]} material={M.vermilion}>
      <cylinderGeometry args={[0.12, 0.12, 1.3, 6]} />
    </mesh>)}
    <mesh position={[0, 5.05, -0.2]} material={M.roof}>
      <boxGeometry args={[7.2, 0.26, 4.8]} />
    </mesh>
    <mesh position={[0, 5.5, -0.2]} material={M.roof}>
      <boxGeometry args={[5.4, 0.22, 3.6]} />
    </mesh>
    <mesh position={[0, 4.55, 1.45]} material={M.darkWood}>
      <boxGeometry args={[1.6, 0.42, 0.08]} />
    </mesh>
    <mesh position={[0, 4.55, 1.5]} material={M.gold}>
      <boxGeometry args={[1.3, 0.24, 0.03]} />
    </mesh>
    <Html position={[0, 6.05, 0]} center distanceFactor={18} style={{ pointerEvents: "none" }} zIndexRange={[1, 10]}>
      <span className={`shrine-landmark-label ${WORLD_FLOAT_LABEL_CLASS}`} lang="ja">八幡宮</span>
    </Html>
  </group>;
}

function BushiEmaRack({ position }: { position: Vec3 }) {
  return <group position={position} rotation={[0, -0.4, 0]}>
    {[-1.4, 1.4].map((x) => <mesh key={`bushi-post-${x}`} position={[x, 1.1, 0]} material={M.darkWood}>
      <boxGeometry args={[0.14, 2.2, 0.14]} />
    </mesh>)}
    <mesh position={[0, 2.02, 0]} material={M.darkWood}>
      <boxGeometry args={[3.1, 0.1, 0.12]} />
    </mesh>
    <mesh position={[0, 1.62, 0]} material={M.darkWood}>
      <boxGeometry args={[3.1, 0.09, 0.12]} />
    </mesh>
    <mesh position={[0, 2.4, 0]} material={M.roof}>
      <boxGeometry args={[3.4, 0.1, 0.9]} />
    </mesh>
    {[-1.2, -0.6, 0, 0.6, 1.2].map((x, index) => <group key={`bushi-plaque-${x}`} position={[x, 1.86, 0.08]} rotation={[0, 0, (index % 2 === 0 ? 1 : -1) * 0.04]}>
      <mesh material={M.lightWood}>
        <boxGeometry args={[0.44, 0.34, 0.05]} />
      </mesh>
      <mesh position={[0, 0.04, 0.03]} material={M.ink}>
        <boxGeometry args={[0.24, 0.09, 0.02]} />
      </mesh>
      <mesh position={[0.06, 0.1, 0.03]} material={M.ink}>
        <boxGeometry args={[0.05, 0.12, 0.02]} />
      </mesh>
      <mesh position={[-0.1, -0.08, 0.03]} material={M.gold}>
        <boxGeometry args={[0.06, 0.06, 0.02]} />
      </mesh>
    </group>)}
    <Html position={[0, 2.75, 0]} center distanceFactor={16} style={{ pointerEvents: "none" }} zIndexRange={[1, 10]}>
      <span className={`shrine-landmark-label ${WORLD_FLOAT_LABEL_CLASS}`} lang="ja">絵馬</span>
    </Html>
  </group>;
}

function GreatShimenawa({ position }: { position: Vec3 }) {
  return <group position={position}>
    <mesh rotation={[0, 0, Math.PI / 2]} material={M.rope}>
      <cylinderGeometry args={[0.42, 0.42, 6.4, 10]} />
    </mesh>
    {[-2.6, 0, 2.6].map((x) => <group key={`shide-${x}`} position={[x, -0.55, 0.2]}>
      <mesh material={M.shide}>
        <boxGeometry args={[0.22, 0.4, 0.05]} />
      </mesh>
      <mesh position={[0.08, -0.34, 0]} rotation={[0, 0, 0.35]} material={M.shide}>
        <boxGeometry args={[0.2, 0.36, 0.05]} />
      </mesh>
      <mesh position={[-0.08, -0.66, 0]} rotation={[0, 0, -0.35]} material={M.shide}>
        <boxGeometry args={[0.2, 0.36, 0.05]} />
      </mesh>
    </group>)}
    {[-2.1, -1.05, 0, 1.05, 2.1].map((x) => <mesh key={`rope-band-${x}`} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={M.darkWood}>
      <cylinderGeometry args={[0.46, 0.46, 0.08, 10]} />
    </mesh>)}
  </group>;
}

function ChigiRoof() {
  return <group position={[0, 5.1, -6.2]}>
    {[-0.75, 0.75].map((offset) => <mesh key={`chigi-${offset}`} position={[offset, 0, 0]} rotation={[0, 0, offset > 0 ? -0.5 : 0.5]} material={M.darkWood}>
      <boxGeometry args={[0.16, 2.4, 0.18]} />
    </mesh>)}
    {[-1.6, -0.8, 0, 0.8, 1.6].map((z) => <mesh key={`katsuogi-${z}`} position={[0, 0.1, z]} rotation={[Math.PI / 2, 0, 0]} material={M.darkWood}>
      <cylinderGeometry args={[0.14, 0.14, 0.6, 6]} />
    </mesh>)}
  </group>;
}

function InabaRabbit({ position }: { position: Vec3 }) {
  return <group position={position} rotation={[0, -0.5, 0]}>
    <mesh position={[0, 0.1, 0]} material={M.stone}>
      <cylinderGeometry args={[0.42, 0.48, 0.2, 8]} />
    </mesh>
    <mesh position={[0, 0.5, 0]} material={M.white}>
      <sphereGeometry args={[0.32, 10, 8]} />
    </mesh>
    <mesh position={[0, 0.9, 0.04]} material={M.white}>
      <sphereGeometry args={[0.24, 10, 8]} />
    </mesh>
    {[-0.1, 0.1].map((x) => <mesh key={`rabbit-ear-${x}`} position={[x, 1.28, -0.02]} rotation={[0, 0, x > 0 ? -0.18 : 0.18]} material={M.white}>
      <boxGeometry args={[0.08, 0.46, 0.06]} />
    </mesh>)}
    <mesh position={[0.2, 0.72, 0.2]} material={M.white}>
      <sphereGeometry args={[0.09, 6, 5]} />
    </mesh>
  </group>;
}

function ShinmeiHaiden({ position }: { position: Vec3 }) {
  return <group position={position}>
    <mesh position={[0, 0.45, 0]} material={M.whiteStone}>
      <boxGeometry args={[7, 0.9, 5.2]} />
    </mesh>
    {[-2.4, -0.8, 0.8, 2.4].map((x) => <mesh key={`shinmei-post-${x}`} position={[x, 2.3, 1.7]} material={M.unpaintedWood}>
      <cylinderGeometry args={[0.16, 0.16, 3, 6]} />
    </mesh>)}
    <mesh position={[0, 2.35, -0.3]} material={M.unpaintedWood}>
      <boxGeometry args={[5.6, 2.8, 3.6]} />
    </mesh>
    <mesh position={[0, 4.15, -0.2]} rotation={[0.05, 0, 0]} material={M.thatch}>
      <boxGeometry args={[7.4, 0.34, 5]} />
    </mesh>
    <mesh position={[0, 4.6, -0.2]} material={M.thatch}>
      <boxGeometry args={[6, 0.3, 3.8]} />
    </mesh>
    <mesh position={[0, 4.95, -0.2]} material={M.darkWood}>
      <boxGeometry args={[5.6, 0.16, 0.4]} />
    </mesh>
    {[-2.4, 2.4].map((x) => <mesh key={`shinmei-gold-${x}`} position={[x, 5.1, -0.2]} material={M.gold}>
      <boxGeometry args={[0.14, 0.6, 0.16]} />
    </mesh>)}
    {[-1.9, 1.9].map((x) => <mesh key={`shinmei-stair-${x}`} position={[x, 0.2, 2.5]} material={M.unpaintedWood}>
      <boxGeometry args={[1.2, 0.2, 0.6]} />
    </mesh>)}
    <mesh position={[0, 1.05, 2.1]} material={M.whiteStone}>
      <boxGeometry args={[2.6, 0.2, 0.8]} />
    </mesh>
    <mesh position={[0, 1.45, 1.92]} material={M.purple}>
      <boxGeometry args={[2.2, 0.6, 0.06]} />
    </mesh>
    <mesh position={[0, 2.35, 1.92]} material={M.white}>
      <boxGeometry args={[2.4, 1.2, 0.05]} />
    </mesh>
    <mesh position={[0, 3.0, 1.94]} material={M.gold}>
      <boxGeometry args={[2.5, 0.1, 0.06]} />
    </mesh>
  </group>;
}

function TamagakiGravel() {
  return <group>
    {[-2.55, 2.55].map((x) => <mesh key={`tamagaki-${x}`} position={[x, 0.055, 2]} material={M.whiteStone}>
      <boxGeometry args={[0.9, 0.05, 32]} />
    </mesh>)}
    {Array.from({ length: 10 }, (_, index) => <mesh key={`tamagaki-line-${index}`} position={[0, 0.085, 17 - index * 3.2]} material={M.white}>
      <boxGeometry args={[3.8, 0.01, 0.06]} />
    </mesh>)}
  </group>;
}

function AncientCedars() {
  const trees: Array<[number, number, number]> = [
    [-7.6, 10, 1.5], [7.6, 8, 1.7], [-8.2, 2, 1.6], [8.2, -2, 1.5],
    [-7.8, -9, 1.8], [7.8, -12, 1.6], [-6.8, -16, 1.5], [6.8, 14, 1.4],
    [-5.4, 6, 1.3], [5.4, 4.5, 1.35], [-5.6, -5.5, 1.4], [5.6, -8, 1.3],
    [-9.6, -6, 1.6], [9.6, 2, 1.55],
  ];
  return <group>
    {trees.map(([x, z, scale], index) => <group key={`cedar-${index}`} position={[x, 0, z]} scale={scale}>
      <mesh position={[0, 2.2, 0]} material={M.trunk}>
        <cylinderGeometry args={[0.24, 0.38, 4.4, 6]} />
      </mesh>
      <mesh position={[0, 5.6, 0]} material={M.greenRoof}>
        <coneGeometry args={[1.5, 4.4, 6]} />
      </mesh>
      <mesh position={[0, 7.6, 0]} material={M.copperRoof}>
        <coneGeometry args={[0.9, 2.6, 6]} />
      </mesh>
    </group>)}
  </group>;
}

function SeaSurface({ position }: { position: Vec3 }) {
  const shine = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!shine.current) return;
    shine.current.position.x = Math.sin(clock.elapsedTime * 0.32) * 2.4;
    shine.current.position.z = -14 + Math.cos(clock.elapsedTime * 0.24) * 3;
  });
  return <group position={position}>
    <mesh position={[0, -0.34, -8]} material={M.sea}>
      <boxGeometry args={[46, 0.3, 58]} />
    </mesh>
    <mesh ref={shine} position={[0, -0.16, -14]} rotation={[-Math.PI / 2, 0, 0]} material={M.seaShine}>
      <planeGeometry args={[16, 3.2]} />
    </mesh>
    {[-1.2, 1.6, 4.4].map((z, index) => <mesh key={`wave-${index}`} position={[0, -0.18, z - 6]} rotation={[-Math.PI / 2, 0, 0]} material={M.seaShine}>
      <planeGeometry args={[9 - index * 1.6, 0.5]} />
    </mesh>)}
  </group>;
}

function OverwaterCorridor() {
  return <group>
    {Array.from({ length: 15 }, (_, index) => {
      const z = 18 - index * 2;
      return <group key={`corridor-${index}`} position={[0, 0, z]}>
        {[-3.1, 3.1].map((x) => <mesh key={`corridor-post-${x}`} position={[x, 0.55, 0]} material={M.vermilion}>
          <cylinderGeometry args={[0.12, 0.14, 1.9, 6]} />
        </mesh>)}
        <mesh position={[0, 0.28, 0]} material={M.lightWood}>
          <boxGeometry args={[7, 0.12, 2]} />
        </mesh>
        {[-3.1, 3.1].map((x) => <mesh key={`corridor-rail-${x}`} position={[x, 1.3, 0]} material={M.vermilion}>
          <boxGeometry args={[0.12, 0.12, 2]} />
        </mesh>)}
        {[-3.1, 3.1].map((x) => <mesh key={`corridor-reflect-${x}`} position={[x, -0.4, 0]} material={M.reflection}>
          <boxGeometry args={[0.5, 1.4, 1.8]} />
        </mesh>)}
      </group>;
    })}
    {[-3.1, 3.1].map((x) => <mesh key={`corridor-long-rail-${x}`} position={[x, 1.3, 4]} material={M.vermilion}>
      <boxGeometry args={[0.12, 0.12, 28]} />
    </mesh>)}
  </group>;
}

function HirabutaiStage({ position }: { position: Vec3 }) {
  return <group position={position}>
    <mesh position={[0, 0.28, -2.4]} material={M.lightWood}>
      <boxGeometry args={[7.4, 0.16, 4.8]} />
    </mesh>
    {[[-3.4, -4.4], [3.4, -4.4], [-3.4, -0.4], [3.4, -0.4]].map(([x, z]) => <mesh key={`stage-post-${x}-${z}`} position={[x, 0.65, z]} material={M.vermilion}>
      <cylinderGeometry args={[0.11, 0.13, 1.4, 6]} />
    </mesh>)}
    {[-4.4, -0.4].map((z) => <mesh key={`stage-rail-${z}`} position={[0, 1.28, z]} material={M.vermilion}>
      <boxGeometry args={[7.2, 0.12, 0.12]} />
    </mesh>)}
    {[-3.4, 3.4].map((x) => <mesh key={`stage-side-rail-${x}`} position={[x, 1.28, -2.4]} material={M.vermilion}>
      <boxGeometry args={[0.12, 0.12, 4.2]} />
    </mesh>)}
    <Html position={[0, 1.85, -4.4]} center distanceFactor={18} style={{ pointerEvents: "none" }} zIndexRange={[1, 10]}>
      <span className={`shrine-landmark-label ${WORLD_FLOAT_LABEL_CLASS} is-stage`} lang="ja">平舞台</span>
    </Html>
  </group>;
}

function OffshoreTorii({ position }: { position: Vec3 }) {
  return <group position={position} scale={2.1}>
    {[-2.6, 2.6].map((x) => <group key={`offshore-pillar-${x}`}>
      <mesh position={[x, 2.6, 0]} material={M.vermilion}>
        <cylinderGeometry args={[0.3, 0.36, 5.2, 8]} />
      </mesh>
      <mesh position={[x, 0.2, 0]} material={M.stone}>
        <cylinderGeometry args={[0.48, 0.54, 0.4, 8]} />
      </mesh>
    </group>)}
    <mesh position={[0, 5.45, 0]} material={M.vermilion}>
      <boxGeometry args={[7.2, 0.34, 0.6]} />
    </mesh>
    <mesh position={[0, 5.8, 0]} material={M.vermilionDark}>
      <boxGeometry args={[7.8, 0.38, 0.74]} />
    </mesh>
    <mesh position={[0, 4.0, 0]} material={M.vermilion}>
      <boxGeometry args={[6, 0.3, 0.4]} />
    </mesh>
    <mesh position={[0, 4.75, 0]} material={M.vermilion}>
      <boxGeometry args={[0.68, 1.3, 0.2]} />
    </mesh>
    <mesh position={[0, -0.05, 0]} material={M.reflection}>
      <boxGeometry args={[5.6, 0.9, 0.5]} />
    </mesh>
  </group>;
}

/** 依神社 ID 產生對應的獨立造景（含該社專屬拜殿）。 */
function WhiteMaku({ position }: { position: Vec3 }) {
  return <group position={position}>
    {[-2.2, 2.2].map((x) => <group key={`maku-${x}`}>
      <mesh position={[x, 1.35, 0]} material={M.unpaintedWood}>
        <cylinderGeometry args={[0.07, 0.08, 2.7, 5]} />
      </mesh>
      <mesh position={[x, 1.7, 0.06]} material={M.white}>
        <boxGeometry args={[0.85, 1.9, 0.05]} />
      </mesh>
      <mesh position={[x, 2.7, 0]} material={M.gold}>
        <sphereGeometry args={[0.09, 6, 5]} />
      </mesh>
    </group>)}
    <mesh position={[0, 2.85, 0]} material={M.darkWood}>
      <boxGeometry args={[5.2, 0.1, 0.12]} />
    </mesh>
  </group>;
}

interface LandmarkContext {
  /** 該社彩蛋的觸發座標；需要貼近互動點的造景（輕重石、水占卜桌、花帶等）跟著移動。 */
  anchor: { x: number; z: number };
}

const LANDMARK_RENDERERS: Record<ShrineLandmarkId, (context: LandmarkContext) => ReactNode> = {
  "senbon-torii": () => <SenbonTorii />,
  "fox-statues": () => <>
    <FoxStatue position={[-3.4, 0, 14.6]} rotation={0.5} />
    <FoxStatue position={[3.4, 0, 14.6]} rotation={-0.5} />
  </>,
  "omokaru-stone": ({ anchor }) => <OmokaruStone position={[anchor.x, 0, anchor.z]} />,
  "tadasu-forest": () => <>
    <BroadleafTree position={[-5.2, 0, 10.5]} scale={1.15} />
    <BroadleafTree position={[5.2, 0, 9]} scale={1.05} />
    <BroadleafTree position={[-6.4, 0, 5]} scale={1.2} />
    <BroadleafTree position={[7.2, 0, -1]} scale={1.1} />
    <BroadleafTree position={[-5.4, 0, -4.5]} scale={1.25} />
    <BroadleafTree position={[5.6, 0, -8.5]} scale={1.15} />
    <BroadleafTree position={[-7, 0, -12]} scale={1.2} />
    <BroadleafTree position={[6.8, 0, -14]} scale={1.05} />
    <BroadleafTree position={[-9.4, 0, 1]} scale={1.3} />
    <BroadleafTree position={[9.4, 0, -10]} scale={1.25} />
  </>,
  "mitarashi-stream": () => <MitarashiStream position={[0, 0, 2.4]} />,
  "maiden-hall": () => <MaidenHall position={[5.6, 0, 6.6]} />,
  "water-fortune-table": ({ anchor }) => <WaterFortuneTable position={[anchor.x, 0, anchor.z]} />,
  "kaminarimon-lantern": () => <Kaminarimon />,
  "nakamise-stalls": () => <NakamiseStalls />,
  "jokoro-incense": () => <JokoroIncense position={[3.4, 0, -3.6]} />,
  "omikuji-stall": ({ anchor }) => <OmikujiStall position={[anchor.x, 0, anchor.z]} />,
  "kawazu-sakura": () => <KawazuSakura />,
  "petal-drift": () => <PetalDrift />,
  "copper-irimoya": () => <VermilionHaiden position={[0, 0, -6]} roof={M.copperRoof} />,
  "enmusubi-rail": ({ anchor }) => <EnmusubiRail position={[anchor.x, 0, anchor.z]} />,
  "shiraishi-path": () => <ShiraishiPath />,
  "odan-dan-stairs": () => <OdanDanStairs />,
  "two-story-roumon": () => <TwoStoryRoumon position={[0, 1.76, -14.2]} />,
  "bushi-ema-rack": ({ anchor }) => <BushiEmaRack position={[anchor.x, 0, anchor.z]} />,
  "great-shimenawa": () => <GreatShimenawa position={[0, 3.5, -4.05]} />,
  "chigi-roof": () => <ChigiRoof />,
  "inaba-rabbit": () => <InabaRabbit position={[3.4, 0, 6.4]} />,
  "shinmei-hall": () => <ShinmeiHaiden position={[0, 0, -6]} />,
  "white-maku": () => <WhiteMaku position={[0, 0, -2.6]} />,
  "tamagaki-gravel": () => <TamagakiGravel />,
  "ancient-cedar": () => <AncientCedars />,
  "sea-surface": () => <SeaSurface position={[0, 0, 0]} />,
  "overwater-corridor": () => <OverwaterCorridor />,
  "hirabutai-stage": () => <HirabutaiStage position={[0, 0, -1.2]} />,
  "offshore-torii": () => <OffshoreTorii position={[0, -0.2, -24]} />,
};

/**
 * 拜殿建築樣式（神社固有的建築本體）。
 * 櫻神宮、伊勢神宮、鶴岡八幡宮的拜殿／樓門列在 landmarks 內，這裡不再重複渲染。
 */
function WorshipHall({ shrine }: { shrine: ShrineCultureItem }) {
  switch (shrine.id) {
    case "fushimi-inari":
    case "izumo-taisha":
      return <VermilionHaiden position={[0, 0, -6]} />;
    case "shimogamo":
      return <VermilionHaiden position={[0, 0, -6]} roof={M.copperRoof} />;
    case "asakusa":
      return <VermilionHaiden position={[0, 0, -6]} roof={M.greenRoof} />;
    case "itsukushima":
      return <VermilionHaiden position={[0, 0.36, -6]} />;
    default:
      return null;
  }
}

export default function ShrineLandmarks({ shrine }: { shrine: ShrineCultureItem }) {
  const context: LandmarkContext = { anchor: shrine.scene.specialEgg.anchor };
  return <group>
    <WorshipHall shrine={shrine} />
    {shrine.scene.landmarks.map((landmark) => <Fragment key={landmark}>
      {LANDMARK_RENDERERS[landmark](context)}
    </Fragment>)}
  </group>;
}

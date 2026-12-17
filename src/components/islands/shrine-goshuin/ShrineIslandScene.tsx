"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html, OrbitControls } from "@react-three/drei";
import { canvasDpr, canvasGl } from "@/utils/canvasQuality";
import type { ShrineStationId } from "@/data/culture/shrineRituals";
import type { EmaMotif, EmaWish } from "@/features/culture/types";
import { EMA_RACK_DISPLAY_LIMIT } from "@/data/culture/emaWishes";

export interface ShrineIslandSceneProps {
  mobile: boolean;
  /** 任一 2D Modal 開啟時停用 render loop，避免背景持續耗電。 */
  active: boolean;
  selectedStation: ShrineStationId | null;
  onSelectStation: (station: ShrineStationId) => void;
  /** 玩家已掛上的繪馬（顯示在拜殿旁的繪馬架）。 */
  emaWishes: EmaWish[];
  onOpenEmaRack: () => void;
  onOpenEmaWish: (wishId: string) => void;
}

/**
 * 神社島 Low-Poly 參道場景：入口大鳥居 → 森系林蔭參道 → 手水舍 → 拜殿 → 社務所。
 *
 * 全部使用 Box／Cylinder／Cone／Icosahedron 等低面數幾何與模組層級共用材質；
 * 喬木與灌木以 InstancedMesh 密植（整片森林只有 6 個 draw call），
 * 燈籠也壓成 4 個 InstancedMesh，不在 render loop 內建立材質或幾何。
 * 不開即時陰影，改用自發光燈籠與少量暖色點光源營造幽靜氛圍。
 */
const MATERIALS = {
  ground: new THREE.MeshStandardMaterial({ color: "#cdc4ad", roughness: 1, flatShading: true }),
  path: new THREE.MeshStandardMaterial({ color: "#e7e1d4", roughness: 1 }),
  gravel: new THREE.MeshStandardMaterial({ color: "#c6b89c", roughness: 1, flatShading: true }),
  moss: new THREE.MeshStandardMaterial({ color: "#8fa176", roughness: 1, flatShading: true }),
  vermilion: new THREE.MeshStandardMaterial({ color: "#c0392b", roughness: 0.72, flatShading: true }),
  vermilionDark: new THREE.MeshStandardMaterial({ color: "#8f2a20", roughness: 0.8, flatShading: true }),
  wood: new THREE.MeshStandardMaterial({ color: "#8b5e3c", roughness: 0.9, flatShading: true }),
  darkWood: new THREE.MeshStandardMaterial({ color: "#5b3f2c", roughness: 0.9, flatShading: true }),
  roof: new THREE.MeshStandardMaterial({ color: "#4a5a52", roughness: 0.95, flatShading: true }),
  plaster: new THREE.MeshStandardMaterial({ color: "#f0e7d6", roughness: 0.95 }),
  trunk: new THREE.MeshStandardMaterial({ color: "#4e3a2b", roughness: 1, flatShading: true }),
  evergreenDeep: new THREE.MeshStandardMaterial({ color: "#2f5a3d", roughness: 1, flatShading: true }),
  evergreenMid: new THREE.MeshStandardMaterial({ color: "#3f7349", roughness: 1, flatShading: true }),
  evergreenLight: new THREE.MeshStandardMaterial({ color: "#5c9160", roughness: 1, flatShading: true }),
  shrubDeep: new THREE.MeshStandardMaterial({ color: "#38644a", roughness: 1, flatShading: true }),
  shrubLight: new THREE.MeshStandardMaterial({ color: "#5f8f5c", roughness: 1, flatShading: true }),
  stone: new THREE.MeshStandardMaterial({ color: "#a9a79c", roughness: 1, flatShading: true }),
  water: new THREE.MeshStandardMaterial({ color: "#8ec9d8", roughness: 0.25, metalness: 0.1 }),
  gold: new THREE.MeshStandardMaterial({ color: "#d4a94a", roughness: 0.35, metalness: 0.5 }),
  glow: new THREE.MeshStandardMaterial({ color: "#ffcf8a", emissive: "#ff9a3c", emissiveIntensity: 1.6, roughness: 0.55 }),
  rope: new THREE.MeshStandardMaterial({ color: "#d8c08a", roughness: 1, flatShading: true }),
};

const HIT_MATERIAL = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });

const STATION_ANCHORS: Record<ShrineStationId, [number, number, number]> = {
  torii: [0, 2.2, 17.5],
  temizuya: [-4.6, 1.4, 4],
  haiden: [0, 1.4, -6],
  shamusho: [5, 1.4, -16],
};

/** 參道兩側不可種樹的走道寬度（含碎石邊）。 */
const APPROACH_HALF_WIDTH = 4.3;

interface ForestInstance {
  x: number;
  z: number;
  scale: number;
  rotation: number;
}

function blockedByStructure(x: number, z: number): boolean {
  if (Math.abs(x) < APPROACH_HALF_WIDTH) return true;
  if (Math.abs(x) < 5.8 && z > -10.2 && z < -2.4) return true; // 拜殿
  if (Math.abs(x + 4.6) < 3.2 && Math.abs(z - 4) < 2.9) return true; // 手水舍
  if (Math.abs(x - 5) < 3.6 && Math.abs(z + 16) < 3.4) return true; // 社務所
  if (Math.abs(x - 4.4) < 2.6 && Math.abs(z + 4.2) < 2.2) return true; // 繪馬掛所
  return false;
}

/**
 * 以固定種子產生森林配置，避免每次 render 重新洗牌造成樹木跳動。
 * 參道兩側由近到遠分層密植，外圈再補一圈遠景樹，形成被森林包圍的參道。
 */
function buildForestLayout(): { trees: ForestInstance[]; shrubs: ForestInstance[] } {
  let seed = 20261217;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  const trees: ForestInstance[] = [];
  for (let row = 0; row < 14; row += 1) {
    for (let column = 0; column < 12; column += 1) {
      const side = column % 2 === 0 ? -1 : 1;
      const depth = Math.floor(column / 2);
      const x = side * (5 + depth * 1.45 + random() * 1.1);
      const z = 19.5 - row * 3.4 - random() * 1.6;
      if (Math.abs(x) > 16.5 || z < -26) continue;
      if (blockedByStructure(x, z)) continue;
      trees.push({ x, z, scale: 0.8 + random() * 0.55, rotation: random() * Math.PI });
    }
  }
  for (let index = 0; index < 22; index += 1) {
    const side = index % 2 === 0 ? -1 : 1;
    const x = side * (13 + random() * 4);
    const z = 20 - index * 2.2 - random();
    if (!blockedByStructure(x, z)) trees.push({ x, z, scale: 1.05 + random() * 0.4, rotation: random() * Math.PI });
  }

  const shrubs: ForestInstance[] = [];
  for (let index = 0; index < 30; index += 1) {
    const side = index % 2 === 0 ? -1 : 1;
    const z = 17 - Math.floor(index / 2) * 2.6 - random() * 0.7;
    const x = side * (4.85 + random() * 0.55);
    if (Math.abs(x - 5) < 3.6 && Math.abs(z + 16) < 3.2) continue;
    shrubs.push({ x, z, scale: 0.62 + random() * 0.5, rotation: random() * Math.PI });
  }
  return { trees, shrubs };
}

const FOREST_LAYOUT = buildForestLayout();

/** 參道兩側成對的石燈籠（跳過拜殿正面，避免遮住賽錢箱）。 */
const LANTERN_PAIRS: Array<[number, number, number]> = [14.5, 11, 7, 3, -1, -11.5, -14.5]
  .flatMap((z) => [[-3.9, 0, z] as [number, number, number], [3.9, 0, z] as [number, number, number]]);

function InstancedEvergreens({ trees }: { trees: ForestInstance[] }) {
  const trunk = useRef<THREE.InstancedMesh>(null);
  const deep = useRef<THREE.InstancedMesh>(null);
  const mid = useRef<THREE.InstancedMesh>(null);
  const light = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    trees.forEach((tree, index) => {
      const place = (mesh: THREE.InstancedMesh | null, y: number) => {
        if (!mesh) return;
        dummy.position.set(tree.x, y * tree.scale, tree.z);
        dummy.rotation.set(0, tree.rotation, 0);
        dummy.scale.setScalar(tree.scale);
        dummy.updateMatrix();
        mesh.setMatrixAt(index, dummy.matrix);
      };
      place(trunk.current, 0.9);
      place(deep.current, 1.55);
      place(mid.current, 2.5);
      place(light.current, 3.4);
    });
    for (const mesh of [trunk.current, deep.current, mid.current, light.current]) {
      if (mesh) {
        mesh.instanceMatrix.needsUpdate = true;
        mesh.computeBoundingSphere();
      }
    }
  }, [trees]);

  return <>
    <instancedMesh ref={trunk} args={[undefined, undefined, trees.length]} material={MATERIALS.trunk} frustumCulled={false}>
      <cylinderGeometry args={[0.16, 0.24, 1.8, 5]} />
    </instancedMesh>
    <instancedMesh ref={deep} args={[undefined, undefined, trees.length]} material={MATERIALS.evergreenDeep} frustumCulled={false}>
      <coneGeometry args={[1.05, 1.9, 6]} />
    </instancedMesh>
    <instancedMesh ref={mid} args={[undefined, undefined, trees.length]} material={MATERIALS.evergreenMid} frustumCulled={false}>
      <coneGeometry args={[0.78, 1.6, 6]} />
    </instancedMesh>
    <instancedMesh ref={light} args={[undefined, undefined, trees.length]} material={MATERIALS.evergreenLight} frustumCulled={false}>
      <coneGeometry args={[0.5, 1.3, 6]} />
    </instancedMesh>
  </>;
}

function InstancedShrubs({ shrubs }: { shrubs: ForestInstance[] }) {
  const deep = useRef<THREE.InstancedMesh>(null);
  const light = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    shrubs.forEach((shrub, index) => {
      const target = index % 2 === 0 ? deep.current : light.current;
      if (!target) return;
      dummy.position.set(shrub.x, 0.42 * shrub.scale, shrub.z);
      dummy.rotation.set(0, shrub.rotation, 0);
      dummy.scale.set(shrub.scale, shrub.scale * 0.82, shrub.scale);
      dummy.updateMatrix();
      target.setMatrixAt(index, dummy.matrix);
    });
    for (const mesh of [deep.current, light.current]) {
      if (mesh) {
        mesh.instanceMatrix.needsUpdate = true;
        mesh.computeBoundingSphere();
      }
    }
  }, [shrubs]);

  return <>
    <instancedMesh ref={deep} args={[undefined, undefined, shrubs.length]} material={MATERIALS.shrubDeep} frustumCulled={false}>
      <icosahedronGeometry args={[0.62, 0]} />
    </instancedMesh>
    <instancedMesh ref={light} args={[undefined, undefined, shrubs.length]} material={MATERIALS.shrubLight} frustumCulled={false}>
      <icosahedronGeometry args={[0.56, 0]} />
    </instancedMesh>
  </>;
}

function InstancedLanterns({ positions }: { positions: Array<[number, number, number]> }) {
  const base = useRef<THREE.InstancedMesh>(null);
  const post = useRef<THREE.InstancedMesh>(null);
  const chamber = useRef<THREE.InstancedMesh>(null);
  const cap = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    positions.forEach((position, index) => {
      const place = (mesh: THREE.InstancedMesh | null, y: number) => {
        if (!mesh) return;
        dummy.position.set(position[0], position[1] + y, position[2]);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        mesh.setMatrixAt(index, dummy.matrix);
      };
      place(base.current, 0.12);
      place(post.current, 0.66);
      place(chamber.current, 1.2);
      place(cap.current, 1.46);
    });
    for (const mesh of [base.current, post.current, chamber.current, cap.current]) {
      if (mesh) {
        mesh.instanceMatrix.needsUpdate = true;
        mesh.computeBoundingSphere();
      }
    }
  }, [positions]);

  return <>
    <instancedMesh ref={base} args={[undefined, undefined, positions.length]} material={MATERIALS.stone} frustumCulled={false}>
      <cylinderGeometry args={[0.34, 0.42, 0.24, 6]} />
    </instancedMesh>
    <instancedMesh ref={post} args={[undefined, undefined, positions.length]} material={MATERIALS.stone} frustumCulled={false}>
      <cylinderGeometry args={[0.14, 0.18, 0.86, 6]} />
    </instancedMesh>
    <instancedMesh ref={chamber} args={[undefined, undefined, positions.length]} material={MATERIALS.glow} frustumCulled={false}>
      <boxGeometry args={[0.4, 0.42, 0.4]} />
    </instancedMesh>
    <instancedMesh ref={cap} args={[undefined, undefined, positions.length]} material={MATERIALS.stone} frustumCulled={false}>
      <coneGeometry args={[0.46, 0.32, 4]} />
    </instancedMesh>
  </>;
}

function GreatTorii({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return <group position={position} scale={scale}>
    {[-2.8, 2.8].map((x) => <group key={`torii-pillar-${x}`}>
      <mesh position={[x, 3.1, 0]} material={MATERIALS.vermilion}>
        <cylinderGeometry args={[0.3, 0.38, 6.2, 8]} />
      </mesh>
      <mesh position={[x, 0.16, 0]} material={MATERIALS.stone}>
        <cylinderGeometry args={[0.52, 0.58, 0.32, 8]} />
      </mesh>
    </group>)}
    {/* 島木＋笠木：上緣微微外張，讓入口鳥居更醒目 */}
    <mesh position={[0, 6.5, 0]} material={MATERIALS.vermilion}>
      <boxGeometry args={[7.8, 0.34, 0.62]} />
    </mesh>
    <mesh position={[0, 6.86, 0]} material={MATERIALS.vermilionDark}>
      <boxGeometry args={[8.4, 0.4, 0.78]} />
    </mesh>
    <mesh position={[0, 4.6, 0]} material={MATERIALS.vermilion}>
      <boxGeometry args={[6.4, 0.34, 0.42]} />
    </mesh>
    <mesh position={[0, 5.5, 0]} material={MATERIALS.vermilion}>
      <boxGeometry args={[0.74, 1.5, 0.22]} />
    </mesh>
    <mesh position={[0, 5.5, 0.14]} material={MATERIALS.gold}>
      <boxGeometry args={[0.44, 1.05, 0.04]} />
    </mesh>
  </group>;
}

function Temizuya({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    {[[-1.3, -0.9], [1.3, -0.9], [-1.3, 0.9], [1.3, 0.9]].map(([x, z]) => <mesh key={`temizu-post-${x}-${z}`} position={[x, 1.15, z]} material={MATERIALS.wood}>
      <boxGeometry args={[0.16, 2.3, 0.16]} />
    </mesh>)}
    <mesh position={[0, 2.4, 0]} material={MATERIALS.roof}>
      <boxGeometry args={[3.4, 0.16, 2.5]} />
    </mesh>
    <mesh position={[0, 2.55, 0]} material={MATERIALS.roof}>
      <boxGeometry args={[2.6, 0.16, 1.9]} />
    </mesh>
    <mesh position={[0, 0.55, 0]} material={MATERIALS.stone}>
      <boxGeometry args={[2.2, 0.7, 1.1]} />
    </mesh>
    <mesh position={[0, 0.92, 0]} material={MATERIALS.water}>
      <boxGeometry args={[1.9, 0.06, 0.8]} />
    </mesh>
    {[-0.7, 0, 0.7].map((x) => <mesh key={`ladle-${x}`} position={[x, 1.05, 0.18]} rotation={[0, 0, Math.PI / 2.4]} material={MATERIALS.darkWood}>
      <cylinderGeometry args={[0.045, 0.045, 0.7, 5]} />
    </mesh>)}
  </group>;
}

function Haiden({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    <mesh position={[0, 0.35, 0]} material={MATERIALS.stone}>
      <boxGeometry args={[6.4, 0.7, 4.6]} />
    </mesh>
    <mesh position={[0, 1.55, -0.3]} material={MATERIALS.plaster}>
      <boxGeometry args={[5.2, 1.8, 3.4]} />
    </mesh>
    {[-2.2, 0, 2.2].map((x) => <mesh key={`haiden-post-${x}`} position={[x, 1.6, 1.5]} material={MATERIALS.vermilion}>
      <cylinderGeometry args={[0.13, 0.13, 2.1, 6]} />
    </mesh>)}
    <mesh position={[0, 2.75, -0.2]} rotation={[0.06, 0, 0]} material={MATERIALS.roof}>
      <boxGeometry args={[6.6, 0.24, 4.4]} />
    </mesh>
    <mesh position={[0, 3.15, -0.2]} material={MATERIALS.roof}>
      <boxGeometry args={[5.2, 0.22, 3.4]} />
    </mesh>
    {/* 賽錢箱 */}
    <mesh position={[0, 1.0, 1.9]} material={MATERIALS.darkWood}>
      <boxGeometry args={[2.2, 0.8, 0.8]} />
    </mesh>
    {[-0.6, -0.2, 0.2, 0.6].map((x) => <mesh key={`saisen-slat-${x}`} position={[x, 1.42, 1.9]} material={MATERIALS.wood}>
      <boxGeometry args={[0.12, 0.06, 0.66]} />
    </mesh>)}
    {/* 鈴緒與鈴 */}
    <mesh position={[0, 2.5, 1.35]} material={MATERIALS.gold}>
      <sphereGeometry args={[0.3, 10, 8]} />
    </mesh>
    <mesh position={[0, 1.75, 1.35]} material={MATERIALS.rope}>
      <cylinderGeometry args={[0.06, 0.06, 1.4, 5]} />
    </mesh>
    <mesh position={[0, 2.15, 1.15]} material={MATERIALS.rope}>
      <boxGeometry args={[1.9, 0.16, 0.16]} />
    </mesh>
  </group>;
}

function WoodLantern({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    <mesh position={[0, 0.1, 0]} material={MATERIALS.darkWood}>
      <boxGeometry args={[0.44, 0.2, 0.44]} />
    </mesh>
    <mesh position={[0, 0.85, 0]} material={MATERIALS.darkWood}>
      <boxGeometry args={[0.12, 1.5, 0.12]} />
    </mesh>
    <mesh position={[0, 1.75, 0]} material={MATERIALS.glow}>
      <boxGeometry args={[0.5, 0.5, 0.5]} />
    </mesh>
    <mesh position={[0, 2.08, 0]} material={MATERIALS.roof}>
      <coneGeometry args={[0.46, 0.26, 4]} />
    </mesh>
  </group>;
}

function Shamusho({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    <mesh position={[0, 0.9, 0]} material={MATERIALS.plaster}>
      <boxGeometry args={[4.2, 1.8, 3]} />
    </mesh>
    <mesh position={[0, 1.95, 0]} material={MATERIALS.roof}>
      <boxGeometry args={[4.8, 0.2, 3.6]} />
    </mesh>
    <mesh position={[0, 2.25, 0]} material={MATERIALS.roof}>
      <boxGeometry args={[3.6, 0.18, 2.8]} />
    </mesh>
    <mesh position={[0, 0.95, 1.55]} material={MATERIALS.wood}>
      <boxGeometry args={[2.6, 0.16, 0.5]} />
    </mesh>
    <mesh position={[0, 0.55, 1.55]} material={MATERIALS.darkWood}>
      <boxGeometry args={[2.4, 0.7, 0.4]} />
    </mesh>
    <mesh position={[0, 1.45, 1.52]} material={MATERIALS.plaster}>
      <boxGeometry args={[1.4, 0.5, 0.08]} />
    </mesh>
  </group>;
}

/** 五角形繪馬板：固定幾何，所有繪馬共用，不在 render loop 內建立。 */
const EMA_PLAQUE_GEOMETRY = (() => {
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

const EMA_MATERIALS = {
  plaque: new THREE.MeshStandardMaterial({ color: "#e6cfa4", roughness: 0.92, flatShading: true }),
  plaqueBack: new THREE.MeshStandardMaterial({ color: "#c9a878", roughness: 0.95, flatShading: true }),
  ink: new THREE.MeshStandardMaterial({ color: "#3b2a1c", roughness: 0.9 }),
  fox: new THREE.MeshStandardMaterial({ color: "#d88b42", roughness: 0.85, flatShading: true }),
  sakura: new THREE.MeshStandardMaterial({ color: "#e78aa5", roughness: 0.8, flatShading: true }),
  sakuraCore: new THREE.MeshStandardMaterial({ color: "#f6d365", roughness: 0.7 }),
  daruma: new THREE.MeshStandardMaterial({ color: "#c8402f", roughness: 0.8, flatShading: true }),
  white: new THREE.MeshStandardMaterial({ color: "#fff8ec", roughness: 0.9 }),
};

const DEFAULT_EMA_PLAQUES: Array<{ x: number; motif: EmaMotif; seed: number }> = [
  { x: -0.9, motif: "torii", seed: 1.1 },
  { x: -0.45, motif: "sakura", seed: 2.3 },
  { x: 0, motif: "fox", seed: 3.2 },
  { x: 0.45, motif: "daruma", seed: 4.4 },
  { x: 0.9, motif: "torii", seed: 5.1 },
];

const USER_EMA_SLOTS = [-1.15, -0.69, -0.23, 0.23, 0.69, 1.15];

function EmaMotifMesh({ motif }: { motif: EmaMotif }) {
  switch (motif) {
    case "torii":
      return <group>
        {[-0.09, 0.09].map((x) => <mesh key={`ema-torii-post-${x}`} position={[x, -0.02, 0]} material={MATERIALS.vermilion}>
          <boxGeometry args={[0.026, 0.16, 0.02]} />
        </mesh>)}
        <mesh position={[0, 0.07, 0]} material={MATERIALS.vermilion}>
          <boxGeometry args={[0.26, 0.034, 0.024]} />
        </mesh>
        <mesh position={[0, 0.02, 0]} material={MATERIALS.vermilionDark}>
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
        <mesh position={[0, 0.095, 0]} rotation={[0, 0, Math.PI / 2]} material={MATERIALS.gold}>
          <cylinderGeometry args={[0.008, 0.008, 0.16, 5]} />
        </mesh>
      </group>;
    default:
      return null;
  }
}

function EmaPlaque({
  x,
  barY,
  motif,
  seed,
  scale,
  userWish,
  onOpenEmaRack,
  onOpenEmaWish,
}: {
  x: number;
  barY: number;
  motif: EmaMotif;
  seed: number;
  scale: number;
  userWish?: EmaWish;
  onOpenEmaRack: () => void;
  onOpenEmaWish: (wishId: string) => void;
}) {
  const group = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!group.current) return;
    const time = state.clock.elapsedTime;
    group.current.rotation.z = Math.sin(time * 1.05 + seed) * 0.065;
    group.current.rotation.x = Math.sin(time * 0.78 + seed * 1.7) * 0.038;
  });

  const open = (event: { stopPropagation: () => void }) => {
    event.stopPropagation();
    if (userWish) onOpenEmaWish(userWish.id);
    else onOpenEmaRack();
  };

  return <group ref={group} position={[x, barY, 0]} scale={scale} onClick={open}>
    <mesh position={[0, -0.1, 0]} material={MATERIALS.rope}>
      <cylinderGeometry args={[0.012, 0.012, 0.2, 5]} />
    </mesh>
    {userWish && <mesh position={[0, -0.34, -0.01]} geometry={EMA_PLAQUE_GEOMETRY} material={MATERIALS.gold} scale={1.1} />}
    <mesh position={[0, -0.34, 0]} geometry={EMA_PLAQUE_GEOMETRY} material={EMA_MATERIALS.plaque} />
    <mesh position={[0, -0.34, -0.028]} geometry={EMA_PLAQUE_GEOMETRY} material={EMA_MATERIALS.plaqueBack} scale={0.94} />
    <group position={[0, -0.34, 0.03]}>
      <EmaMotifMesh motif={motif} />
    </group>
  </group>;
}

function EmaRack({
  emaWishes,
  onOpenEmaRack,
  onOpenEmaWish,
}: {
  emaWishes: EmaWish[];
  onOpenEmaRack: () => void;
  onOpenEmaWish: (wishId: string) => void;
}) {
  const userWishes = emaWishes.slice(-EMA_RACK_DISPLAY_LIMIT);

  return <group position={[4.4, 0, -4.2]} rotation={[0, -0.45, 0]}>
    {[-1.4, 1.4].map((x) => <group key={`ema-post-${x}`}>
      <mesh position={[x, 1.28, 0]} material={MATERIALS.wood}>
        <boxGeometry args={[0.15, 2.56, 0.15]} />
      </mesh>
      <mesh position={[x, 0.1, 0]} material={MATERIALS.stone}>
        <boxGeometry args={[0.38, 0.2, 0.38]} />
      </mesh>
    </group>)}
    <mesh position={[0, 2.16, 0]} material={MATERIALS.darkWood}>
      <boxGeometry args={[3.1, 0.11, 0.14]} />
    </mesh>
    <mesh position={[0, 1.72, 0]} material={MATERIALS.darkWood}>
      <boxGeometry args={[3.1, 0.1, 0.13]} />
    </mesh>
    <mesh position={[0, 2.62, 0]} material={MATERIALS.roof}>
      <boxGeometry args={[3.4, 0.08, 0.82]} />
    </mesh>
    <mesh position={[0, 2.72, 0]} material={MATERIALS.wood}>
      <boxGeometry args={[3.4, 0.1, 0.16]} />
    </mesh>
    {[-0.24, 0.24].map((z) => <mesh key={`ema-roof-${z}`} position={[0, 2.55, z]} rotation={[z > 0 ? -0.3 : 0.3, 0, 0]} material={MATERIALS.roof}>
      <boxGeometry args={[3.4, 0.06, 0.6]} />
    </mesh>)}
    <mesh position={[0, 2.4, 0.1]} material={MATERIALS.darkWood}>
      <boxGeometry args={[1.05, 0.3, 0.06]} />
    </mesh>
    <mesh position={[0, 2.4, 0.14]} material={MATERIALS.gold}>
      <boxGeometry args={[0.82, 0.16, 0.02]} />
    </mesh>

    {DEFAULT_EMA_PLAQUES.map((plaque) => <EmaPlaque
      key={`default-ema-${plaque.x}`}
      x={plaque.x}
      barY={2.16}
      motif={plaque.motif}
      seed={plaque.seed}
      scale={0.82}
      onOpenEmaRack={onOpenEmaRack}
      onOpenEmaWish={onOpenEmaWish}
    />)}
    {userWishes.map((wish, index) => <EmaPlaque
      key={wish.id}
      x={USER_EMA_SLOTS[index] ?? 0}
      barY={1.72}
      motif={wish.motif}
      seed={6.2 + index * 1.3}
      scale={0.78}
      userWish={wish}
      onOpenEmaRack={onOpenEmaRack}
      onOpenEmaWish={onOpenEmaWish}
    />)}

    <mesh
      position={[0, 1.2, -0.16]}
      material={HIT_MATERIAL}
      onClick={(event) => {
        event.stopPropagation();
        onOpenEmaRack();
      }}
    >
      <boxGeometry args={[3.2, 2.7, 0.22]} />
    </mesh>
    <Html position={[0, 3.05, 0]} center distanceFactor={18} style={{ pointerEvents: "none" }}>
      <span className="shrine-ema-rack-label">🎋 繪馬掛所</span>
    </Html>
  </group>;
}

function StationHitArea({
  station,
  position,
  radius,
  onSelect,
}: {
  station: ShrineStationId;
  position: [number, number, number];
  radius: number;
  onSelect: (station: ShrineStationId) => void;
}) {
  return <mesh
    position={position}
    material={HIT_MATERIAL}
    onClick={(event) => {
      event.stopPropagation();
      onSelect(station);
    }}
  >
    <cylinderGeometry args={[radius, radius, 4.2, 8]} />
  </mesh>;
}

function StationMarker({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    <mesh position={[0, 3.3, 0]} rotation={[Math.PI, 0, 0]} material={MATERIALS.gold}>
      <coneGeometry args={[0.32, 0.7, 5]} />
    </mesh>
    <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]} material={MATERIALS.gold}>
      <ringGeometry args={[0.9, 1.05, 24]} />
    </mesh>
  </group>;
}

export default function ShrineIslandScene({
  mobile,
  active,
  selectedStation,
  onSelectStation,
  emaWishes,
  onOpenEmaRack,
  onOpenEmaWish,
}: ShrineIslandSceneProps) {
  const camera = useMemo(() => ({
    position: (mobile ? [0, 16, 36] : [0, 13, 32]) as [number, number, number],
    fov: mobile ? 58 : 50,
  }), [mobile]);

  return <div className={`shrine-scene ${mobile ? "is-mobile" : ""}`}>
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={canvasDpr(mobile)}
      gl={canvasGl(mobile)}
      camera={camera}
    >
      <ambientLight intensity={0.62} />
      <hemisphereLight args={["#eef6ff", "#b9c2a4", 0.72]} />
      <directionalLight position={[12, 20, 10]} intensity={1.05} color="#fff4dd" />
      <directionalLight position={[-10, 12, -14]} intensity={0.32} color="#ffd9b0" />

      {/* 參道兩側的暖光引導：三盞短距離點光源取代大量即時陰影 */}
      <pointLight position={[0, 2.6, 11]} intensity={16} distance={14} decay={2} color="#ffb765" />
      <pointLight position={[0, 2.6, 1]} intensity={14} distance={13} decay={2} color="#ffb765" />
      <pointLight position={[0, 2.6, -12]} intensity={14} distance={13} decay={2} color="#ffb765" />

      <group position={[0, 0, 0]}>
        <mesh position={[0, -0.22, -2]} material={MATERIALS.ground}>
          <boxGeometry args={[38, 0.44, 52]} />
        </mesh>
        {/* 苔地與碎石參道：中央石板、兩側碎石 */}
        <mesh position={[0, 0.01, -2]} material={MATERIALS.moss}>
          <boxGeometry args={[9, 0.06, 46]} />
        </mesh>
        <mesh position={[0, 0.02, -2]} material={MATERIALS.path}>
          <boxGeometry args={[4.4, 0.1, 46]} />
        </mesh>
        {[-2.9, 2.9].map((x) => <mesh key={`gravel-${x}`} position={[x, 0.03, -2]} material={MATERIALS.gravel}>
          <boxGeometry args={[1.4, 0.12, 46]} />
        </mesh>)}
        {Array.from({ length: 15 }, (_, index) => <mesh
          key={`slab-${index}`}
          position={[0, 0.075, 19 - index * 3]}
          material={MATERIALS.gravel}
        >
          <boxGeometry args={[4.2, 0.02, 0.14]} />
        </mesh>)}

        <InstancedEvergreens trees={FOREST_LAYOUT.trees} />
        <InstancedShrubs shrubs={FOREST_LAYOUT.shrubs} />

        <GreatTorii position={[0, 0, 18]} scale={0.95} />
        <GreatTorii position={[0, 0, 6]} scale={0.62} />

        <InstancedLanterns positions={LANTERN_PAIRS} />
        <WoodLantern position={[-2.9, 0, -2.2]} />
        <WoodLantern position={[2.9, 0, -2.2]} />

        <Temizuya position={[-4.6, 0, 4]} />
        <Haiden position={[0, 0, -6]} />
        <Shamusho position={[5, 0, -16]} />
        <EmaRack emaWishes={emaWishes} onOpenEmaRack={onOpenEmaRack} onOpenEmaWish={onOpenEmaWish} />

        <StationHitArea station="torii" position={[0, 2, 18]} radius={3} onSelect={onSelectStation} />
        <StationHitArea station="temizuya" position={[-4.6, 1.4, 4]} radius={2.2} onSelect={onSelectStation} />
        <StationHitArea station="haiden" position={[0, 1.6, -6]} radius={3.6} onSelect={onSelectStation} />
        <StationHitArea station="shamusho" position={[5, 1.4, -16]} radius={2.6} onSelect={onSelectStation} />

        {selectedStation && <StationMarker position={STATION_ANCHORS[selectedStation]} />}
      </group>

      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.08}
        enablePan={false}
        minDistance={14}
        maxDistance={60}
        minPolarAngle={0.35}
        maxPolarAngle={Math.PI / 2.15}
        target={[0, 2, -1]}
      />
    </Canvas>
    <p className="shrine-scene-hint">🖱️ 拖曳旋轉視角，點擊大鳥居、手水舍、拜殿、社務所或繪馬掛所互動。</p>
  </div>;
}

"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { MutableRefObject } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { canvasDpr, canvasGl } from "@/utils/canvasQuality";
import { SceneResourceCleanup, guardWebGLContext } from "@/utils/threeResources";
import { usePageHidden } from "@/hooks/usePageVisibility";
import type { ShrineRouteNodeId } from "@/data/culture/shrineRituals";
import type { CharacterAppearance } from "@/types";
import type { EmaMotif, EmaWish, ShrineCultureItem, ShrineLandmarkId } from "@/features/culture/types";
import { EMA_RACK_DISPLAY_LIMIT } from "@/data/culture/emaWishes";
import CharacterModel from "@/components/world/CharacterModel";
import SceneLoadingOverlay from "@/components/world/SceneLoadingOverlay";
import ShrineLandmarks from "./ShrineLandmarks";
import {
  SHRINE_GROUND_PALETTES,
  SHRINE_MATERIALS as M,
  getVegetationMaterials,
  type ShrineGroundPalette,
} from "./shrineSceneMaterials";
import { EmaPlaqueMesh } from "./emaPlaqueModel";
import { WORLD_FLOAT_LABEL_CLASS } from "@/components/world/WorldFloatLabel";

export interface ShrineTeleportRequest {
  node: ShrineRouteNodeId;
  key: number;
}

export interface ShrineIslandSceneProps {
  mobile: boolean;
  /** 任一 2D Modal 開啟時停用 render loop，避免背景持續耗電。 */
  active: boolean;
  shrine: ShrineCultureItem;
  appearance: CharacterAppearance;
  currentNode: ShrineRouteNodeId;
  completedNodeIds: ShrineRouteNodeId[];
  /** 點擊右側動線時遞增；場景會把 Q 版角色移動到該節點。 */
  teleport: ShrineTeleportRequest | null;
  onReachNode: (node: ShrineRouteNodeId) => void;
  onNearNodeChange?: (node: ShrineRouteNodeId | null) => void;
  /** 虛擬搖桿推力（-1～1）；由頁面的 VirtualJoystick 寫入。 */
  virtualMoveRef?: MutableRefObject<{ x: number; y: number }>;
  emaWishes: EmaWish[];
  onOpenEmaRack: () => void;
  onOpenEmaWish: (wishId: string) => void;
}

interface NodePoint {
  x: number;
  z: number;
  radius: number;
}

const SPAWN: [number, number] = [0, 20.4];
const WALK_LIMIT_X = 7.2;
const WALK_MIN_Z = -19;
const WALK_MAX_Z = 21;

/** 參道節點座標；彩蛋節點由各神社的 specialEgg.anchor 決定。 */
export function getShrineNodePoints(shrine: ShrineCultureItem): Record<ShrineRouteNodeId, NodePoint> {
  const egg = shrine.scene.specialEgg.anchor;
  return {
    torii: { x: 0, z: 16.4, radius: 3 },
    temizuya: { x: -4.6, z: 4, radius: 2.4 },
    haiden: { x: 0, z: -2.4, radius: 2.8 },
    egg: { x: egg.x, z: egg.z, radius: 2.2 },
    shamusho: { x: 4.6, z: -14.2, radius: 2.6 },
  };
}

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

/** 固定種子的森林配置，避免每次 render 重新洗牌造成樹木跳動。 */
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

const GROVE_LANDMARKS = new Set<ShrineLandmarkId>(["tadasu-forest", "kawazu-sakura", "ancient-cedar"]);

/** 這三種彩蛋以運鏡演出為主，鏡頭會拉遠俯瞰；其餘彩蛋拉近特寫 3D 物件。 */
const VIEW_EGG_KINDS = new Set(["climb-view", "gravel-listen", "photo-spot"]);

/** 參道兩側成對的石燈籠（跳過拜殿正面，避免遮住賽錢箱）。 */
const LANTERN_PAIRS: Array<[number, number, number]> = [14.5, 11, 7, 3, -1, -11.5, -14.5]
  .flatMap((z) => [[-3.9, 0, z] as [number, number, number], [3.9, 0, z] as [number, number, number]]);

const RING_MATERIALS = {
  idle: new THREE.MeshBasicMaterial({ color: "#ffe2b0", transparent: true, opacity: 0.34, side: THREE.DoubleSide }),
  current: new THREE.MeshBasicMaterial({ color: "#ffcf6a", transparent: true, opacity: 0.72, side: THREE.DoubleSide }),
  done: new THREE.MeshBasicMaterial({ color: "#7ddc9b", transparent: true, opacity: 0.6, side: THREE.DoubleSide }),
  near: new THREE.MeshBasicMaterial({ color: "#fff3c9", transparent: true, opacity: 0.9, side: THREE.DoubleSide }),
  glow: new THREE.MeshBasicMaterial({ color: "#ffcf6a", transparent: true, opacity: 0.16, side: THREE.DoubleSide }),
} as const;

const HIT_MATERIAL = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });

/** 模組層級共用材質：參道場景卸載時保留，避免下次進入神社重新上傳。 */
const SHRINE_SHARED_MATERIALS: ReadonlySet<THREE.Material> = new Set<THREE.Material>([
  ...Object.values(M),
  ...Object.values(RING_MATERIALS),
  HIT_MATERIAL,
]);

function InstancedEvergreens({ trees, palette }: { trees: ForestInstance[]; palette: ShrineGroundPalette }) {
  const trunk = useRef<THREE.InstancedMesh>(null);
  const deep = useRef<THREE.InstancedMesh>(null);
  const mid = useRef<THREE.InstancedMesh>(null);
  const light = useRef<THREE.InstancedMesh>(null);
  const vegetation = useMemo(() => getVegetationMaterials(palette), [palette]);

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
    <instancedMesh ref={trunk} args={[undefined, undefined, trees.length]} material={M.trunk} frustumCulled={false}>
      <cylinderGeometry args={[0.16, 0.24, 1.8, 5]} />
    </instancedMesh>
    <instancedMesh ref={deep} args={[undefined, undefined, trees.length]} material={vegetation.deep} frustumCulled={false}>
      <coneGeometry args={[1.05, 1.9, 6]} />
    </instancedMesh>
    <instancedMesh ref={mid} args={[undefined, undefined, trees.length]} material={vegetation.mid} frustumCulled={false}>
      <coneGeometry args={[0.78, 1.6, 6]} />
    </instancedMesh>
    <instancedMesh ref={light} args={[undefined, undefined, trees.length]} material={vegetation.light} frustumCulled={false}>
      <coneGeometry args={[0.5, 1.3, 6]} />
    </instancedMesh>
  </>;
}

function InstancedShrubs({ shrubs, palette }: { shrubs: ForestInstance[]; palette: ShrineGroundPalette }) {
  const deep = useRef<THREE.InstancedMesh>(null);
  const light = useRef<THREE.InstancedMesh>(null);
  const vegetation = useMemo(() => getVegetationMaterials(palette), [palette]);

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
    <instancedMesh ref={deep} args={[undefined, undefined, shrubs.length]} material={vegetation.deep} frustumCulled={false}>
      <icosahedronGeometry args={[0.62, 0]} />
    </instancedMesh>
    <instancedMesh ref={light} args={[undefined, undefined, shrubs.length]} material={vegetation.light} frustumCulled={false}>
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
    <instancedMesh ref={base} args={[undefined, undefined, positions.length]} material={M.stone} frustumCulled={false}>
      <cylinderGeometry args={[0.34, 0.42, 0.24, 6]} />
    </instancedMesh>
    <instancedMesh ref={post} args={[undefined, undefined, positions.length]} material={M.stone} frustumCulled={false}>
      <cylinderGeometry args={[0.14, 0.18, 0.86, 6]} />
    </instancedMesh>
    <instancedMesh ref={chamber} args={[undefined, undefined, positions.length]} material={M.glow} frustumCulled={false}>
      <boxGeometry args={[0.4, 0.42, 0.4]} />
    </instancedMesh>
    <instancedMesh ref={cap} args={[undefined, undefined, positions.length]} material={M.stone} frustumCulled={false}>
      <coneGeometry args={[0.46, 0.32, 4]} />
    </instancedMesh>
  </>;
}

function GreatTorii({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return <group position={position} scale={scale}>
    {[-2.8, 2.8].map((x) => <group key={`torii-pillar-${x}`}>
      <mesh position={[x, 3.1, 0]} material={M.vermilion}>
        <cylinderGeometry args={[0.3, 0.38, 6.2, 8]} />
      </mesh>
      <mesh position={[x, 0.16, 0]} material={M.stone}>
        <cylinderGeometry args={[0.52, 0.58, 0.32, 8]} />
      </mesh>
    </group>)}
    <mesh position={[0, 6.5, 0]} material={M.vermilion}>
      <boxGeometry args={[7.8, 0.34, 0.62]} />
    </mesh>
    <mesh position={[0, 6.86, 0]} material={M.vermilionDark}>
      <boxGeometry args={[8.4, 0.4, 0.78]} />
    </mesh>
    <mesh position={[0, 4.6, 0]} material={M.vermilion}>
      <boxGeometry args={[6.4, 0.34, 0.42]} />
    </mesh>
    <mesh position={[0, 5.5, 0]} material={M.vermilion}>
      <boxGeometry args={[0.74, 1.5, 0.22]} />
    </mesh>
    <mesh position={[0, 5.5, 0.14]} material={M.gold}>
      <boxGeometry args={[0.44, 1.05, 0.04]} />
    </mesh>
  </group>;
}

function Temizuya({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    <mesh position={[0, 0.12, 0]} material={M.stone}>
      <boxGeometry args={[3.8, 0.24, 3]} />
    </mesh>
    {[[-1.3, -0.9], [1.3, -0.9], [-1.3, 0.9], [1.3, 0.9]].map(([x, z]) => <mesh key={`temizu-post-${x}-${z}`} position={[x, 1.15, z]} material={M.wood}>
      <boxGeometry args={[0.16, 2.3, 0.16]} />
    </mesh>)}
    <mesh position={[0, 2.4, 0]} material={M.roof}>
      <boxGeometry args={[3.4, 0.16, 2.5]} />
    </mesh>
    <mesh position={[0, 2.55, 0]} material={M.roof}>
      <boxGeometry args={[2.6, 0.16, 1.9]} />
    </mesh>
    <mesh position={[0, 0.55, 0]} material={M.stone}>
      <boxGeometry args={[2.2, 0.7, 1.1]} />
    </mesh>
    <mesh position={[0, 0.92, 0]} material={M.water}>
      <boxGeometry args={[1.9, 0.06, 0.8]} />
    </mesh>
    {[-0.7, 0, 0.7].map((x) => <mesh key={`ladle-${x}`} position={[x, 1.05, 0.18]} rotation={[0, 0, Math.PI / 2.4]} material={M.darkWood}>
      <cylinderGeometry args={[0.045, 0.045, 0.7, 5]} />
    </mesh>)}
  </group>;
}

function WoodLantern({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    <mesh position={[0, 0.1, 0]} material={M.darkWood}>
      <boxGeometry args={[0.44, 0.2, 0.44]} />
    </mesh>
    <mesh position={[0, 0.85, 0]} material={M.darkWood}>
      <boxGeometry args={[0.12, 1.5, 0.12]} />
    </mesh>
    <mesh position={[0, 1.75, 0]} material={M.glow}>
      <boxGeometry args={[0.5, 0.5, 0.5]} />
    </mesh>
    <mesh position={[0, 2.08, 0]} material={M.roof}>
      <coneGeometry args={[0.46, 0.26, 4]} />
    </mesh>
  </group>;
}

function Shamusho({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    <mesh position={[0, 0.12, 0]} material={M.stone}>
      <boxGeometry args={[4.8, 0.24, 3.6]} />
    </mesh>
    <mesh position={[0, 0.9, 0]} material={M.plaster}>
      <boxGeometry args={[4.2, 1.8, 3]} />
    </mesh>
    <mesh position={[0, 1.95, 0]} material={M.roof}>
      <boxGeometry args={[4.8, 0.2, 3.6]} />
    </mesh>
    <mesh position={[0, 2.25, 0]} material={M.roof}>
      <boxGeometry args={[3.6, 0.18, 2.8]} />
    </mesh>
    <mesh position={[0, 0.95, 1.55]} material={M.wood}>
      <boxGeometry args={[2.6, 0.16, 0.5]} />
    </mesh>
    <mesh position={[0, 0.55, 1.55]} material={M.darkWood}>
      <boxGeometry args={[2.4, 0.7, 0.4]} />
    </mesh>
    <mesh position={[0, 1.45, 1.52]} material={M.plaster}>
      <boxGeometry args={[1.4, 0.5, 0.08]} />
    </mesh>
    <Html position={[0, 2.75, 0]} center distanceFactor={18} style={{ pointerEvents: "none" }} zIndexRange={[1, 10]}>
      <span className={`shrine-landmark-label ${WORLD_FLOAT_LABEL_CLASS} is-shamusho`}>社務所</span>
    </Html>
  </group>;
}

const DEFAULT_EMA_PLAQUES: Array<{ x: number; motif: EmaMotif; seed: number }> = [
  { x: -0.9, motif: "torii", seed: 1.1 },
  { x: -0.45, motif: "sakura", seed: 2.3 },
  { x: 0, motif: "fox", seed: 3.2 },
  { x: 0.45, motif: "daruma", seed: 4.4 },
  { x: 0.9, motif: "torii", seed: 5.1 },
];

const USER_EMA_SLOTS = [-1.15, -0.69, -0.23, 0.23, 0.69, 1.15];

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
  return <group position={[x, barY, 0]}>
    <EmaPlaqueMesh
      motif={motif}
      userWish={userWish}
      seed={seed}
      scale={scale}
      onSelect={() => (userWish ? onOpenEmaWish(userWish.id) : onOpenEmaRack())}
    />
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
      <mesh position={[x, 1.28, 0]} material={M.wood}>
        <boxGeometry args={[0.15, 2.56, 0.15]} />
      </mesh>
      <mesh position={[x, 0.1, 0]} material={M.stone}>
        <boxGeometry args={[0.38, 0.2, 0.38]} />
      </mesh>
    </group>)}
    <mesh position={[0, 2.16, 0]} material={M.darkWood}>
      <boxGeometry args={[3.1, 0.11, 0.14]} />
    </mesh>
    <mesh position={[0, 1.72, 0]} material={M.darkWood}>
      <boxGeometry args={[3.1, 0.1, 0.13]} />
    </mesh>
    <mesh position={[0, 2.62, 0]} material={M.roof}>
      <boxGeometry args={[3.4, 0.08, 0.82]} />
    </mesh>
    <mesh position={[0, 2.72, 0]} material={M.wood}>
      <boxGeometry args={[3.4, 0.1, 0.16]} />
    </mesh>
    {[-0.24, 0.24].map((z) => <mesh key={`ema-roof-${z}`} position={[0, 2.55, z]} rotation={[z > 0 ? -0.3 : 0.3, 0, 0]} material={M.roof}>
      <boxGeometry args={[3.4, 0.06, 0.6]} />
    </mesh>)}
    <mesh position={[0, 2.4, 0.1]} material={M.darkWood}>
      <boxGeometry args={[1.05, 0.3, 0.06]} />
    </mesh>
    <mesh position={[0, 2.4, 0.14]} material={M.gold}>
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
    <Html position={[0, 3.05, 0]} center distanceFactor={18} style={{ pointerEvents: "none" }} zIndexRange={[1, 10]}>
      <span className={`shrine-landmark-label ${WORLD_FLOAT_LABEL_CLASS} is-ema`}>繪馬掛所</span>
    </Html>
  </group>;
}

function EggBeacon({
  point,
  label,
  completed,
  onSelect,
}: {
  point: NodePoint;
  label: string;
  completed: boolean;
  onSelect: () => void;
}) {
  const orb = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!orb.current) return;
    orb.current.rotation.y = clock.elapsedTime * 0.9;
    orb.current.position.y = 1.75 + Math.sin(clock.elapsedTime * 2.1) * 0.08;
  });
  return <group position={[point.x, 0, point.z]}>
    <group
      ref={orb}
      position={[0, 1.75, 0]}
      onClick={(event) => {
        event.stopPropagation();
        onSelect();
      }}
    >
      <mesh>
        <octahedronGeometry args={[0.27, 0]} />
        <meshStandardMaterial color={completed ? "#9fe6b0" : "#ffd873"} emissive={completed ? "#5fbf7a" : "#ffb347"} emissiveIntensity={1.25} transparent opacity={0.92} toneMapped={false} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.44, 0.028, 8, 26]} />
        <meshStandardMaterial color="#fff3c9" emissive="#ffd873" emissiveIntensity={1.4} toneMapped={false} />
      </mesh>
    </group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.08, 0]}>
      <ringGeometry args={[0.7, 0.86, 28]} />
      <meshBasicMaterial color={completed ? "#9fe6b0" : "#ffd873"} transparent opacity={0.5} side={THREE.DoubleSide} />
    </mesh>
    <Html position={[0, 2.55, 0]} center distanceFactor={16} style={{ pointerEvents: "none" }} zIndexRange={[1, 10]}>
      <span className={`shrine-landmark-label ${WORLD_FLOAT_LABEL_CLASS} is-egg ${completed ? "is-done" : ""}`}>{label}</span>
    </Html>
  </group>;
}

function NodeRing({ point, state }: { point: NodePoint; state: "idle" | "current" | "done" | "near" }) {
  const ring = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!ring.current) return;
    const pulse = state === "near" ? 1 + Math.sin(clock.elapsedTime * 4.4) * 0.09 : 1;
    ring.current.scale.setScalar(pulse);
  });
  const material = RING_MATERIALS[state];
  return <group position={[point.x, 0, point.z]}>
    <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.07, 0]} material={material}>
      <ringGeometry args={[0.8, 1.05, 26]} />
    </mesh>
    {state === "near" && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.055, 0]} material={RING_MATERIALS.glow}>
      <circleGeometry args={[1.1, 26]} />
    </mesh>}
  </group>;
}

function StationMarker({ point }: { point: NodePoint }) {
  return <group position={[point.x, 0, point.z]}>
    <mesh position={[0, 3.3, 0]} rotation={[Math.PI, 0, 0]} material={M.gold}>
      <coneGeometry args={[0.32, 0.7, 5]} />
    </mesh>
    <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M.gold}>
      <ringGeometry args={[0.9, 1.05, 24]} />
    </mesh>
  </group>;
}

function NodeHitArea({ node, point, onSelect }: { node: ShrineRouteNodeId; point: NodePoint; onSelect: (node: ShrineRouteNodeId) => void }) {
  return <mesh
    position={[point.x, 1.6, point.z]}
    material={HIT_MATERIAL}
    onClick={(event) => {
      event.stopPropagation();
      onSelect(node);
    }}
  >
    <cylinderGeometry args={[point.radius * 0.72, point.radius * 0.72, 3.2, 10]} />
  </mesh>;
}

function ShrineGround({ palette }: { palette: ShrineGroundPalette }) {
  const materials = useMemo(() => ({
    ground: new THREE.MeshStandardMaterial({ color: palette.ground, roughness: 1, flatShading: true }),
    path: new THREE.MeshStandardMaterial({ color: palette.path, roughness: 0.95 }),
    edge: new THREE.MeshStandardMaterial({ color: palette.edge, roughness: 1, flatShading: true }),
  }), [palette]);

  if (palette.water) {
    return <group>
      <mesh position={[0, -0.22, -2]} material={materials.ground}>
        <boxGeometry args={[46, 0.44, 58]} />
      </mesh>
      <mesh position={[0, 0.28, 4]} material={M.lightWood}>
        <boxGeometry args={[7, 0.12, 30]} />
      </mesh>
    </group>;
  }

  return <group>
    <mesh position={[0, -0.22, -2]} material={materials.ground}>
      <boxGeometry args={[40, 0.44, 54]} />
    </mesh>
    <mesh position={[0, 0.01, -2]} material={M.moss}>
      <boxGeometry args={[9, 0.06, 48]} />
    </mesh>
    <mesh position={[0, 0.02, -2]} material={materials.path}>
      <boxGeometry args={[4.4, 0.1, 48]} />
    </mesh>
    {[-2.9, 2.9].map((x) => <mesh key={`gravel-${x}`} position={[x, 0.03, -2]} material={materials.edge}>
      <boxGeometry args={[1.4, 0.12, 48]} />
    </mesh>)}
    {Array.from({ length: 16 }, (_, index) => <mesh
      key={`slab-${index}`}
      position={[0, 0.075, 19 - index * 2.8]}
      material={materials.edge}
    >
      <boxGeometry args={[4.2, 0.02, 0.14]} />
    </mesh>)}
  </group>;
}

function ShrineActor({
  actor,
  moving,
  direction,
  appearance,
}: {
  actor: MutableRefObject<THREE.Vector3>;
  moving: MutableRefObject<boolean>;
  direction: MutableRefObject<number>;
  appearance: CharacterAppearance;
}) {
  const root = useRef<THREE.Group>(null);
  const state = useRef({ moving: false });
  useFrame(({ clock }) => {
    if (!root.current) return;
    state.current.moving = moving.current;
    root.current.position.copy(actor.current);
    root.current.rotation.y = moving.current ? direction.current : Math.sin(clock.elapsedTime * 0.35) * 0.12;
  });
  return <group ref={root}>
    <CharacterModel appearance={appearance} stateRef={state} showPet={false} />
  </group>;
}

function ShrineCameraRig({
  actor,
  focus,
  focusMode,
  mobile,
}: {
  actor: MutableRefObject<THREE.Vector3>;
  focus: MutableRefObject<[number, number, number] | null>;
  focusMode: MutableRefObject<"object" | "view" | null>;
  mobile: boolean;
}) {
  const { camera, gl } = useThree();
  const yaw = useRef(0);
  const pitch = useRef(0.62);
  const distance = useRef(mobile ? 18 : 15);
  const target = useRef(new THREE.Vector3(SPAWN[0], 1.1, SPAWN[1]));

  useEffect(() => {
    const element = gl.domElement;
    let drag: { id: number; x: number; y: number } | null = null;
    const onDown = (event: PointerEvent) => {
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
    };
    const onMove = (event: PointerEvent) => {
      if (!drag || drag.id !== event.pointerId) return;
      const deltaX = event.clientX - drag.x;
      const deltaY = event.clientY - drag.y;
      if (Math.abs(deltaX) + Math.abs(deltaY) < 4) return;
      yaw.current -= deltaX * 0.005;
      pitch.current = THREE.MathUtils.clamp(pitch.current + deltaY * 0.0035, 0.3, 1.12);
      drag.x = event.clientX;
      drag.y = event.clientY;
    };
    const onUp = () => { drag = null; };
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      distance.current = THREE.MathUtils.clamp(distance.current + event.deltaY * 0.01, 7, 26);
    };
    element.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      element.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      element.removeEventListener("wheel", onWheel);
    };
  }, [gl]);

  useFrame((_, delta) => {
    const current = actor.current;
    const focusPoint = focus.current;
    const desiredTarget = focusPoint
      ? new THREE.Vector3(focusPoint[0], focusPoint[1] + 1.2, focusPoint[2])
      : new THREE.Vector3(current.x, current.y + 1.05, current.z);
    target.current.lerp(desiredTarget, 1 - Math.exp(-delta * 4.5));

    const baseDistance = mobile ? 18 : 15;
    const mode = focusMode.current;
    const desiredDistance = focusPoint
      ? mode === "view" ? baseDistance + 2.5 : mode === "object" ? baseDistance - 6.5 : baseDistance - 5.5
      : baseDistance;
    distance.current = THREE.MathUtils.damp(distance.current, desiredDistance, 3.2, delta);

    const offset = new THREE.Vector3(
      Math.sin(yaw.current) * Math.cos(pitch.current),
      Math.sin(pitch.current),
      Math.cos(yaw.current) * Math.cos(pitch.current),
    ).multiplyScalar(distance.current);
    const desiredPosition = target.current.clone().add(offset);
    camera.position.lerp(desiredPosition, 1 - Math.exp(-delta * 6));
    camera.lookAt(target.current);
  });

  return null;
}

/** 各神社的步行碰撞盒（拜殿、社務所、手水舍等不可穿越的建築）。 */
function buildBlockedRects(shrineId: string) {
  const rects = [
    { x0: -3.7, x1: 3.7, z0: -8.8, z1: -3.6 },
    { x0: 2.4, x1: 7.8, z0: -18.6, z1: -13.2 },
    { x0: -6.9, x1: -2.4, z0: 2.4, z1: 5.6 },
  ];
  if (shrineId === "tsurugaoka-hachimangu") {
    rects[0] = { x0: -4.1, x1: 4.1, z0: -16.9, z1: -13.4 };
  }
  return rects;
}

function groundHeightFor(shrineId: string, x: number, z: number) {
  if (shrineId === "itsukushima") return 0.28;
  if (shrineId === "tsurugaoka-hachimangu" && Math.abs(x) < 2.9 && z < -8.2) {
    return Math.min(1.76, Math.max(0, (-z - 8.2) / 5.4) * 1.76);
  }
  // 下鴨的朱紅小橋橫跨御手洗川，走上橋面時把角色抬到橋板高度。
  if (shrineId === "shimogamo" && Math.abs(x) < 1.3 && Math.abs(z - 2.4) < 1.6) return 0.38;
  return 0;
}

function ShrineSceneContents({
  mobile,
  shrine,
  appearance,
  currentNode,
  completedNodeIds,
  teleport,
  onReachNode,
  onNearNodeChange,
  virtualMoveRef,
  emaWishes,
  onOpenEmaRack,
  onOpenEmaWish,
}: Omit<ShrineIslandSceneProps, "active">) {
  const palette = SHRINE_GROUND_PALETTES[shrine.scene.groundTheme];
  const points = useMemo(() => getShrineNodePoints(shrine), [shrine]);
  const blocked = useMemo(() => buildBlockedRects(shrine.id), [shrine.id]);
  const spawn = useMemo(() => new THREE.Vector3(SPAWN[0], groundHeightFor(shrine.id, SPAWN[0], SPAWN[1]), SPAWN[1]), [shrine.id]);
  const actor = useRef(spawn.clone());
  const moving = useRef(false);
  const direction = useRef(Math.PI);
  const keys = useRef(new Set<string>());
  const walkTarget = useRef<THREE.Vector3 | null>(null);
  const suppressNode = useRef<ShrineRouteNodeId | null>(null);
  const activeNode = useRef<ShrineRouteNodeId | null>(null);
  const focus = useRef<[number, number, number] | null>(null);
  const focusMode = useRef<"object" | "view" | null>(null);
  const reportedNear = useRef<ShrineRouteNodeId | null>(null);
  const [nearNode, setNearNode] = useState<ShrineRouteNodeId | null>(null);
  const lastAutoTrigger = useRef(0);

  const isBlocked = useCallback((x: number, z: number) => blocked.some(
    (rect) => x > rect.x0 && x < rect.x1 && z > rect.z0 && z < rect.z1,
  ), [blocked]);

  useEffect(() => {
    actor.current.copy(spawn);
    walkTarget.current = null;
    suppressNode.current = "torii";
    lastAutoTrigger.current = performance.now();
    direction.current = Math.PI;
  }, [spawn]);

  useEffect(() => {
    if (!teleport) return;
    const point = points[teleport.node];
    walkTarget.current = new THREE.Vector3(point.x, groundHeightFor(shrine.id, point.x, point.z), point.z);
    suppressNode.current = teleport.node;
    direction.current = Math.atan2(point.x - actor.current.x, point.z - actor.current.z) || Math.PI;
  }, [points, shrine.id, teleport]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (!["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) return;
      if (event.target instanceof HTMLElement && ["INPUT", "TEXTAREA"].includes(event.target.tagName)) return;
      event.preventDefault();
      keys.current.add(key);
    };
    const onKeyUp = (event: KeyboardEvent) => keys.current.delete(event.key.toLowerCase());
    const onBlur = () => keys.current.clear();
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, []);

  useFrame((_, delta) => {
    const analog = virtualMoveRef?.current ?? { x: 0, y: 0 };
    const analogActive = Math.hypot(analog.x, analog.y) > 0.02;
    const keyX = Number(keys.current.has("d") || keys.current.has("arrowright"))
      - Number(keys.current.has("a") || keys.current.has("arrowleft"));
    const keyY = Number(keys.current.has("s") || keys.current.has("arrowdown"))
      - Number(keys.current.has("w") || keys.current.has("arrowup"));
    const inputX = keyX + (analogActive ? analog.x : 0);
    const inputY = keyY + (analogActive ? analog.y : 0);

    let moveX = 0;
    let moveZ = 0;
    let running = false;

    if (Math.hypot(inputX, inputY) > 0.05) {
      walkTarget.current = null;
      const magnitude = Math.min(1, Math.hypot(inputX, inputY));
      moveX = (inputX / Math.hypot(inputX, inputY)) * magnitude;
      moveZ = (inputY / Math.hypot(inputX, inputY)) * magnitude;
    } else if (walkTarget.current) {
      const deltaX = walkTarget.current.x - actor.current.x;
      const deltaZ = walkTarget.current.z - actor.current.z;
      const distance = Math.hypot(deltaX, deltaZ);
      if (distance > 0.14) {
        moveX = deltaX / distance;
        moveZ = deltaZ / distance;
        running = true;
      } else {
        walkTarget.current = null;
      }
    }

    if (moveX || moveZ) {
      const speed = running ? 6.4 : 4.4;
      const nextX = THREE.MathUtils.clamp(actor.current.x + moveX * speed * delta, -WALK_LIMIT_X, WALK_LIMIT_X);
      const nextZ = THREE.MathUtils.clamp(actor.current.z + moveZ * speed * delta, WALK_MIN_Z, WALK_MAX_Z);
      let resolvedX = actor.current.x;
      let resolvedZ = actor.current.z;
      if (!isBlocked(nextX, nextZ)) {
        resolvedX = nextX;
        resolvedZ = nextZ;
      } else if (!isBlocked(actor.current.x, nextZ)) {
        resolvedZ = nextZ;
      } else if (!isBlocked(nextX, actor.current.z)) {
        resolvedX = nextX;
      }
      actor.current.set(resolvedX, groundHeightFor(shrine.id, resolvedX, resolvedZ), resolvedZ);
      direction.current = Math.atan2(moveX, moveZ);
      moving.current = true;
    } else {
      moving.current = false;
    }

    // 節點接近判定：靠近時地面亮起光圈、鏡頭平滑拉近，並觸發一次互動。
    let closest: ShrineRouteNodeId | null = null;
    let closestDistance = Number.POSITIVE_INFINITY;
    for (const node of Object.keys(points) as ShrineRouteNodeId[]) {
      const point = points[node];
      const distance = Math.hypot(actor.current.x - point.x, actor.current.z - point.z);
      if (distance < point.radius && distance < closestDistance) {
        closest = node;
        closestDistance = distance;
      }
    }

    if (closest !== activeNode.current) {
      activeNode.current = closest;
      focus.current = closest ? [points[closest].x, 0.2, points[closest].z] : null;
      focusMode.current = closest === "egg"
        ? VIEW_EGG_KINDS.has(shrine.scene.specialEgg.kind) ? "view" : "object"
        : null;
    }
    if (closest !== reportedNear.current) {
      reportedNear.current = closest;
      setNearNode(closest);
      onNearNodeChange?.(closest);
    }

    if (closest && closest !== suppressNode.current && performance.now() - lastAutoTrigger.current > 450) {
      lastAutoTrigger.current = performance.now();
      // 觸發後先壓住，等角色離開光圈才允許再次觸發，避免關閉 Modal 後立刻重開。
      suppressNode.current = closest;
      onReachNode(closest);
    }
    if (suppressNode.current) {
      const point = points[suppressNode.current];
      if (Math.hypot(actor.current.x - point.x, actor.current.z - point.z) > point.radius + 0.8) {
        suppressNode.current = null;
      }
    }
  });

  // 糺之森、河津櫻、古杉林由 landmarks 自己種樹，避免被預設常綠林遮住。
  const hasOwnGrove = shrine.scene.landmarks.some((id) => GROVE_LANDMARKS.has(id));

  return <>
    <color attach="background" args={[shrine.scene.skyTint]} />
    <ShrineCameraRig actor={actor} focus={focus} focusMode={focusMode} mobile={mobile} />
    <ambientLight intensity={0.62} />
    <hemisphereLight args={["#eef6ff", "#b9c2a4", 0.72]} />
    <directionalLight position={[12, 20, 10]} intensity={1.05} color="#fff4dd" />
    <directionalLight position={[-10, 12, -14]} intensity={0.32} color="#ffd9b0" />
    <pointLight position={[0, 2.6, 11]} intensity={16} distance={14} decay={2} color="#ffb765" />
    <pointLight position={[0, 2.6, 1]} intensity={14} distance={13} decay={2} color="#ffb765" />
    <pointLight position={[0, 2.6, -12]} intensity={14} distance={13} decay={2} color="#ffb765" />

    <ShrineGround palette={palette} />
    {!palette.water && !hasOwnGrove && <>
      <InstancedEvergreens trees={FOREST_LAYOUT.trees} palette={palette} />
      <InstancedShrubs shrubs={FOREST_LAYOUT.shrubs} palette={palette} />
    </>}

    <GreatTorii position={[0, 0, 18]} scale={0.95} />
    <InstancedLanterns positions={LANTERN_PAIRS} />
    <WoodLantern position={[-2.9, 0, -2.2]} />
    <WoodLantern position={[2.9, 0, -2.2]} />
    <Temizuya position={[-4.6, 0, 4]} />
    <Shamusho position={[5, 0, -16]} />
    <EmaRack emaWishes={emaWishes} onOpenEmaRack={onOpenEmaRack} onOpenEmaWish={onOpenEmaWish} />

    <ShrineLandmarks shrine={shrine} />
    <EggBeacon
      point={points.egg}
      label={shrine.scene.specialEgg.nameJa}
      completed={completedNodeIds.includes("egg")}
      onSelect={() => onReachNode("egg")}
    />

    {(Object.keys(points) as ShrineRouteNodeId[]).map((node) => <NodeRing
      key={`ring-${node}`}
      point={points[node]}
      state={node === nearNode ? "near" : node === currentNode ? "current" : completedNodeIds.includes(node) ? "done" : "idle"}
    />)}
    {(Object.keys(points) as ShrineRouteNodeId[]).map((node) => <NodeHitArea
      key={`hit-${node}`}
      node={node}
      point={points[node]}
      onSelect={onReachNode}
    />)}
    {currentNode && <StationMarker point={points[currentNode]} />}

    <ShrineActor actor={actor} moving={moving} direction={direction} appearance={appearance} />
  </>;
}

/**
 * 八社 3D 沉浸式參道。
 *
 * 以 shrine.scene 的 groundTheme／landmarks／specialEgg 驅動場景：
 * Q 版角色可自由走入（鍵盤或虛擬搖桿），也可由右側動線清單快速定位；
 * 靠近節點時地面光圈亮起、鏡頭平滑拉近，交給頁面開啟對應互動。
 */
export default function ShrineIslandScene({
  mobile,
  active,
  shrine,
  appearance,
  currentNode,
  completedNodeIds,
  teleport,
  onReachNode,
  onNearNodeChange,
  virtualMoveRef,
  emaWishes,
  onOpenEmaRack,
  onOpenEmaWish,
}: ShrineIslandSceneProps) {
  const pageHidden = usePageHidden();
  const camera = useMemo(() => ({
    position: (mobile ? [0, 18, 40] : [0, 14, 34]) as [number, number, number],
    fov: mobile ? 58 : 50,
  }), [mobile]);

  return <div className={`shrine-scene ${mobile ? "is-mobile" : ""}`}>
    <Canvas
      frameloop={active && !pageHidden ? "always" : "never"}
      dpr={canvasDpr(mobile)}
      gl={canvasGl(mobile)}
      onCreated={guardWebGLContext}
      camera={camera}
    >
      <SceneResourceCleanup keepMaterials={SHRINE_SHARED_MATERIALS} />
      <ShrineSceneContents
        mobile={mobile}
        shrine={shrine}
        appearance={appearance}
        currentNode={currentNode}
        completedNodeIds={completedNodeIds}
        teleport={teleport}
        onReachNode={onReachNode}
        onNearNodeChange={onNearNodeChange}
        virtualMoveRef={virtualMoveRef}
        emaWishes={emaWishes}
        onOpenEmaRack={onOpenEmaRack}
        onOpenEmaWish={onOpenEmaWish}
      />
    </Canvas>
    <SceneLoadingOverlay label="神社參道載入中…" hint="正在立起鳥居、鋪設石階與點亮燈籠" />
    <p className="shrine-scene-hint">拖曳畫面可環繞視角；用方向鍵或虛擬搖桿走入參道，靠近光圈即可互動。</p>
  </div>;
}

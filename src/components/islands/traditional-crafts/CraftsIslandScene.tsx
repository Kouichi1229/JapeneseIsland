"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { canvasDpr, canvasGl } from "@/utils/canvasQuality";
import { CRAFT_WORKSHOPS } from "@/data/culture/craftWorkshops";
import type { CraftId } from "@/features/culture/types";

export interface CraftsIslandSceneProps {
  mobile: boolean;
  /** 任一 2D 工坊 Modal 開啟時停用 render loop。 */
  active: boolean;
  selectedCraftId: CraftId | null;
  onSelectCraft: (craftId: CraftId) => void;
}

/**
 * 和風職人體驗島 Low-Poly 場景：竹林茶室、木造染坊、町家菓子屋。
 *
 * 全部使用 Box／Cylinder／Cone／Icosahedron 等低面數幾何與模組層級共用材質，
 * 不在 render loop 內建立材質或幾何；點擊以透明命中柱體 raycast，不攔截 2D UI。
 */
const MATERIALS = {
  ground: new THREE.MeshStandardMaterial({ color: "#cfd8b6", roughness: 1, flatShading: true }),
  path: new THREE.MeshStandardMaterial({ color: "#e6dfcd", roughness: 1 }),
  wood: new THREE.MeshStandardMaterial({ color: "#a9744b", roughness: 0.9, flatShading: true }),
  darkWood: new THREE.MeshStandardMaterial({ color: "#5c3f2b", roughness: 0.92, flatShading: true }),
  plaster: new THREE.MeshStandardMaterial({ color: "#f1e7d5", roughness: 0.95 }),
  roof: new THREE.MeshStandardMaterial({ color: "#3f4a46", roughness: 0.95, flatShading: true }),
  thatch: new THREE.MeshStandardMaterial({ color: "#b99356", roughness: 1, flatShading: true }),
  bamboo: new THREE.MeshStandardMaterial({ color: "#7fae63", roughness: 0.85, flatShading: true }),
  bambooLeaf: new THREE.MeshStandardMaterial({ color: "#a8cc86", roughness: 0.9, flatShading: true }),
  stone: new THREE.MeshStandardMaterial({ color: "#b4b0a3", roughness: 1, flatShading: true }),
  indigo: new THREE.MeshStandardMaterial({ color: "#2f5d8a", roughness: 0.85, flatShading: true }),
  indigoLight: new THREE.MeshStandardMaterial({ color: "#7aa9c9", roughness: 0.85, flatShading: true }),
  indigoDeep: new THREE.MeshStandardMaterial({ color: "#1d3f63", roughness: 0.85, flatShading: true }),
  noren: new THREE.MeshStandardMaterial({ color: "#33406b", roughness: 0.95 }),
  sakura: new THREE.MeshStandardMaterial({ color: "#f3b9c9", roughness: 0.95, flatShading: true }),
  matcha: new THREE.MeshStandardMaterial({ color: "#7fa05a", roughness: 0.8, flatShading: true }),
  wagashi: new THREE.MeshStandardMaterial({ color: "#f6c6d4", roughness: 0.85, flatShading: true }),
  gold: new THREE.MeshStandardMaterial({ color: "#d4a94a", roughness: 0.35, metalness: 0.5 }),
  glow: new THREE.MeshStandardMaterial({ color: "#ffe9bd", emissive: "#ffb347", emissiveIntensity: 1, roughness: 0.6 }),
};

const HIT_MATERIAL = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });

function BambooCluster({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  const stalks = [[-0.55, 0.1], [-0.1, -0.4], [0.42, 0.3], [0.8, -0.15], [0.15, 0.55]];
  return <group position={position} scale={scale}>
    {stalks.map(([x, z], index) => <group key={`bamboo-${x}-${z}`} position={[x, 0, z]}>
      <mesh position={[0, 1.5, 0]} material={MATERIALS.bamboo}>
        <cylinderGeometry args={[0.08, 0.1, 3, 6]} />
      </mesh>
      <mesh position={[0, 2.6, 0]} material={MATERIALS.bambooLeaf}>
        <icosahedronGeometry args={[0.5 + index * 0.04, 0]} />
      </mesh>
    </group>)}
  </group>;
}

function BambooTeaHouse({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    <mesh position={[0, 0.18, 0]} material={MATERIALS.stone}>
      <boxGeometry args={[5, 0.36, 4.2]} />
    </mesh>
    {[[-1.9, -1.5], [1.9, -1.5], [-1.9, 1.5], [1.9, 1.5]].map(([x, z]) => <mesh key={`tea-post-${x}-${z}`} position={[x, 1.5, z]} material={MATERIALS.wood}>
      <cylinderGeometry args={[0.12, 0.14, 2.4, 6]} />
    </mesh>)}
    <mesh position={[0, 1.35, -0.9]} material={MATERIALS.plaster}>
      <boxGeometry args={[3.6, 2, 2]} />
    </mesh>
    <mesh position={[0, 2.95, 0]} rotation={[0.05, 0, 0]} material={MATERIALS.thatch}>
      <coneGeometry args={[3.6, 1.5, 4]} />
    </mesh>
    <mesh position={[0, 0.62, 0.5]} material={MATERIALS.darkWood}>
      <boxGeometry args={[1.8, 0.14, 1]} />
    </mesh>
    <mesh position={[0, 0.78, 0.5]} material={MATERIALS.matcha}>
      <cylinderGeometry args={[0.26, 0.2, 0.2, 10]} />
    </mesh>
    <BambooCluster position={[-2.9, 0.1, 1.2]} />
    <BambooCluster position={[2.8, 0.1, -1.4]} scale={0.85} />
    <BambooCluster position={[2.4, 0.1, 2.2]} scale={0.7} />
  </group>;
}

function IndigoWorkshop({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    <mesh position={[0, 0.16, 0]} material={MATERIALS.stone}>
      <boxGeometry args={[6, 0.32, 4.4]} />
    </mesh>
    <mesh position={[0, 1.5, -0.6]} material={MATERIALS.plaster}>
      <boxGeometry args={[5, 2.2, 2.8]} />
    </mesh>
    {[-2.1, -0.7, 0.7, 2.1].map((x) => <mesh key={`dye-post-${x}`} position={[x, 1.5, 1]} material={MATERIALS.darkWood}>
      <boxGeometry args={[0.18, 2.4, 0.18]} />
    </mesh>)}
    <mesh position={[0, 2.75, -0.2]} rotation={[0.06, 0, 0]} material={MATERIALS.roof}>
      <boxGeometry args={[5.8, 0.2, 4]} />
    </mesh>
    <mesh position={[0, 3.05, -0.2]} material={MATERIALS.roof}>
      <boxGeometry args={[4.4, 0.18, 3]} />
    </mesh>

    {[[-1.7, 2.1], [0, 2.1], [1.7, 2.1]].map(([x, z], index) => <group key={`vat-${x}`} position={[x, 0.32, z]}>
      <mesh material={MATERIALS.darkWood}>
        <cylinderGeometry args={[0.55, 0.5, 0.8, 10]} />
      </mesh>
      <mesh position={[0, 0.42, 0]} material={index === 1 ? MATERIALS.indigoDeep : MATERIALS.indigo}>
        <cylinderGeometry args={[0.5, 0.5, 0.06, 10]} />
      </mesh>
    </group>)}

    {/* 晾布架：三條深淺不同的藍染布 */}
    <group position={[0, 0.3, 0.2]}>
      <mesh position={[-2.6, 1.4, 0]} material={MATERIALS.darkWood}>
        <cylinderGeometry args={[0.06, 0.06, 2.8, 5]} />
      </mesh>
      <mesh position={[2.6, 1.4, 0]} material={MATERIALS.darkWood}>
        <cylinderGeometry args={[0.06, 0.06, 2.8, 5]} />
      </mesh>
      <mesh position={[0, 2.75, 0]} rotation={[0, 0, Math.PI / 2]} material={MATERIALS.darkWood}>
        <cylinderGeometry args={[0.05, 0.05, 5.2, 5]} />
      </mesh>
      {[[-1.5, MATERIALS.indigo], [0, MATERIALS.indigoLight], [1.5, MATERIALS.indigoDeep]].map(([x, material], index) => <mesh
        key={`cloth-${index}`}
        position={[x as number, 1.95, 0]}
        material={material as THREE.Material}
      >
        <boxGeometry args={[0.9, 1.5, 0.05]} />
      </mesh>)}
    </group>
  </group>;
}

function WagashiShop({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    <mesh position={[0, 0.16, 0]} material={MATERIALS.stone}>
      <boxGeometry args={[5.2, 0.32, 4.2]} />
    </mesh>
    <mesh position={[0, 1.6, -0.4]} material={MATERIALS.darkWood}>
      <boxGeometry args={[4.4, 2.6, 3]} />
    </mesh>
    <mesh position={[0, 1.9, 1.12]} material={MATERIALS.plaster}>
      <boxGeometry args={[3.8, 1.4, 0.08]} />
    </mesh>
    {[-1.5, -0.5, 0.5, 1.5].map((x) => <mesh key={`koshi-${x}`} position={[x, 1.5, 1.18]} material={MATERIALS.darkWood}>
      <boxGeometry args={[0.09, 1.9, 0.09]} />
    </mesh>)}
    <mesh position={[0, 2.98, -0.3]} rotation={[0.05, 0, 0]} material={MATERIALS.roof}>
      <boxGeometry args={[5, 0.18, 4]} />
    </mesh>
    <mesh position={[0, 3.24, -0.3]} material={MATERIALS.roof}>
      <boxGeometry args={[4, 0.16, 3.2]} />
    </mesh>

    {/* 暖簾：三片深藍布 */}
    <group position={[0, 2.1, 1.22]}>
      {[-0.62, 0, 0.62].map((x) => <mesh key={`noren-${x}`} position={[x, 0, 0]} material={MATERIALS.noren}>
        <boxGeometry args={[0.56, 0.7, 0.04]} />
      </mesh>)}
    </group>

    {/* 展示櫃與四季練切 */}
    <mesh position={[0, 0.85, 1.5]} material={MATERIALS.wood}>
      <boxGeometry args={[2.8, 0.5, 0.6]} />
    </mesh>
    {[[-0.9, MATERIALS.sakura], [-0.3, MATERIALS.wagashi], [0.3, MATERIALS.matcha], [0.9, MATERIALS.gold]].map(([x, material], index) => <mesh
      key={`sweets-${index}`}
      position={[x as number, 1.2, 1.5]}
      material={material as THREE.Material}
    >
      <sphereGeometry args={[0.16, 8, 6]} />
    </mesh>)}

    {/* 招牌 */}
    <mesh position={[0, 3.7, 0.6]} material={MATERIALS.darkWood}>
      <boxGeometry args={[1.6, 0.5, 0.12]} />
    </mesh>
    <mesh position={[0, 3.7, 0.68]} material={MATERIALS.gold}>
      <boxGeometry args={[0.6, 0.24, 0.03]} />
    </mesh>
    <mesh position={[-2.4, 0.9, 1.6]} material={MATERIALS.sakura}>
      <icosahedronGeometry args={[0.7, 0]} />
    </mesh>
    <mesh position={[-2.4, 0.4, 1.6]} material={MATERIALS.wood}>
      <cylinderGeometry args={[0.1, 0.14, 0.8, 5]} />
    </mesh>
  </group>;
}

function WorkshopHitArea({
  craftId,
  position,
  radius,
  onSelect,
}: {
  craftId: CraftId;
  position: [number, number, number];
  radius: number;
  onSelect: (craftId: CraftId) => void;
}) {
  return <mesh
    position={position}
    material={HIT_MATERIAL}
    onClick={(event) => {
      event.stopPropagation();
      onSelect(craftId);
    }}
  >
    <cylinderGeometry args={[radius, radius, 4.4, 10]} />
  </mesh>;
}

function SelectedMarker({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    <mesh position={[0, 4.6, 0]} rotation={[Math.PI, 0, 0]} material={MATERIALS.gold}>
      <coneGeometry args={[0.3, 0.66, 5]} />
    </mesh>
    <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]} material={MATERIALS.gold}>
      <ringGeometry args={[1.3, 1.5, 28]} />
    </mesh>
  </group>;
}

export default function CraftsIslandScene({ mobile, active, selectedCraftId, onSelectCraft }: CraftsIslandSceneProps) {
  const camera = useMemo(() => ({
    position: (mobile ? [0, 15, 31] : [0, 13, 27]) as [number, number, number],
    fov: mobile ? 56 : 46,
  }), [mobile]);

  const selectedWorkshop = CRAFT_WORKSHOPS.find((workshop) => workshop.craftId === selectedCraftId);

  return <div className={`crafts-scene ${mobile ? "is-mobile" : ""}`}>
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={canvasDpr(mobile)}
      gl={canvasGl(mobile)}
      camera={camera}
    >
      <ambientLight intensity={0.85} />
      <hemisphereLight args={["#f8fbf2", "#c9c3a8", 0.75]} />
      <directionalLight position={[10, 18, 8]} intensity={1.1} />
      <directionalLight position={[-9, 11, -12]} intensity={0.32} color="#ffe0b8" />

      <mesh position={[0, -0.2, 0]} material={MATERIALS.ground}>
        <boxGeometry args={[26, 0.4, 26]} />
      </mesh>
      <mesh position={[0, 0.02, 0]} material={MATERIALS.path}>
        <boxGeometry args={[18, 0.1, 2.2]} />
      </mesh>
      <mesh position={[0, 0.03, -3]} material={MATERIALS.path}>
        <boxGeometry args={[2.2, 0.1, 12]} />
      </mesh>

      <BambooTeaHouse position={[-7.5, 0, 2]} />
      <IndigoWorkshop position={[0, 0, -8]} />
      <WagashiShop position={[7.5, 0, 2]} />

      {CRAFT_WORKSHOPS.map((workshop) => <WorkshopHitArea
        key={`hit-${workshop.craftId}`}
        craftId={workshop.craftId}
        position={[workshop.position[0], 1.8, workshop.position[2]]}
        radius={3.4}
        onSelect={onSelectCraft}
      />)}

      {selectedWorkshop && <SelectedMarker position={[selectedWorkshop.position[0], 0, selectedWorkshop.position[2]]} />}

      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.08}
        enablePan={false}
        minDistance={16}
        maxDistance={48}
        minPolarAngle={0.4}
        maxPolarAngle={Math.PI / 2.2}
        target={[0, 1.4, -2]}
      />
    </Canvas>
    <p className="crafts-scene-hint">🖱️ 拖曳旋轉視角，點擊竹林茶室、木造染坊或町家菓子屋進入工坊。</p>
  </div>;
}

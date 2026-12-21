"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { canvasDpr, canvasGl } from "@/utils/canvasQuality";
import { SceneResourceCleanup, guardWebGLContext } from "@/utils/threeResources";
import { usePageHidden } from "@/hooks/usePageVisibility";
import { CRAFT_WORKSHOPS } from "@/data/culture/craftWorkshops";
import type { CraftId } from "@/features/culture/types";
import {
  BambooTeaHouse,
  IndigoWorkshop,
  MATERIALS,
  StoneLantern,
  WagashiShop,
  CraftGardenPlatform,
} from "../../world/craftWorkshopModels";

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
 * 暖簾文字以 CanvasTexture 快取（每款暖簾只建立一次），藍染布匹僅在 useFrame 內微幅擺動。
 */
const HIT_MATERIAL = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });

/** 工坊模型與隱形命中區共用模組層級材質，卸載時保留。 */
const CRAFT_SHARED_MATERIALS: ReadonlySet<THREE.Material> = new Set<THREE.Material>([
  ...Object.values(MATERIALS),
  HIT_MATERIAL,
]);

const PATH_SLABS = [
  ...Array.from({ length: 15 }, (_, index) => ({
    x: index % 2 === 0 ? -0.14 : 0.16,
    z: 10.6 - index * 1.55,
    rot: ((index % 3) - 1) * 0.07,
    width: 1.45,
    depth: 1.24,
  })),
  ...Array.from({ length: 6 }, (_, index) => ({
    x: -2.6 - index * 1.2,
    z: 5.4 + (index % 2 === 0 ? 0.1 : -0.1),
    rot: 0.5 + ((index % 3) - 1) * 0.08,
    width: 1.16,
    depth: 1.08,
  })),
  ...Array.from({ length: 6 }, (_, index) => ({
    x: 2.6 + index * 1.2,
    z: 5.4 + (index % 2 === 0 ? -0.1 : 0.1),
    rot: -0.5 + ((index % 3) - 1) * 0.08,
    width: 1.16,
    depth: 1.08,
  })),
];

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
  const pageHidden = usePageHidden();
  const camera = useMemo(() => ({
    position: (mobile ? [0, 16, 34] : [0, 14, 30]) as [number, number, number],
    fov: mobile ? 56 : 46,
  }), [mobile]);

  const selectedWorkshop = CRAFT_WORKSHOPS.find((workshop) => workshop.craftId === selectedCraftId);

  const platformSizes: Record<CraftId, { width: number; depth: number }> = {
    matcha: { width: 6.2, depth: 5.2 },
    indigo: { width: 7.2, depth: 5.8 },
    wagashi: { width: 6.4, depth: 5.2 },
  };
  const platformHeight = 0.45;

  return <div className={`crafts-scene ${mobile ? "is-mobile" : ""}`}>
    <Canvas
      frameloop={active && !pageHidden ? "always" : "never"}
      dpr={canvasDpr(mobile)}
      gl={canvasGl(mobile)}
      onCreated={guardWebGLContext}
      camera={camera}
    >
      <SceneResourceCleanup keepMaterials={CRAFT_SHARED_MATERIALS} />
      <ambientLight intensity={0.85} />
      <hemisphereLight args={["#f8fbf2", "#c9c3a8", 0.75]} />
      <directionalLight position={[10, 18, 8]} intensity={1.1} />
      <directionalLight position={[-9, 11, -12]} intensity={0.32} color="#ffe0b8" />

      <mesh position={[0, -0.2, 0]} material={MATERIALS.ground}>
        <boxGeometry args={[26, 0.4, 26]} />
      </mesh>

      {PATH_SLABS.map((slab, index) => <mesh
        key={`slab-${index}`}
        position={[slab.x, 0.05, slab.z]}
        rotation={[0, slab.rot, 0]}
        material={index % 3 === 0 ? MATERIALS.pathDark : MATERIALS.path}
      >
        <boxGeometry args={[slab.width, 0.1, slab.depth]} />
      </mesh>)}

      <StoneLantern position={[-2.1, 0, 6.6]} />
      <StoneLantern position={[2.1, 0, 4.4]} scale={0.9} />
      <StoneLantern position={[-2.3, 0, -1.6]} scale={0.85} />

      {CRAFT_WORKSHOPS.map((workshop) => {
        const size = platformSizes[workshop.craftId];
        return <CraftGardenPlatform
          key={`platform-${workshop.craftId}`}
          position={[workshop.position[0], 0, workshop.position[2]]}
          width={size.width}
          depth={size.depth}
          height={platformHeight}
          lanternScale={0.9}
        >
          <group position={[0, platformHeight, 0]}>
            {workshop.craftId === "matcha" && <BambooTeaHouse position={[0, 0, 0]} />}
            {workshop.craftId === "indigo" && <IndigoWorkshop position={[0, 0, 0]} rackPosition={[2.0, 0, 2.2]} />}
            {workshop.craftId === "wagashi" && <WagashiShop position={[0, 0, 0]} />}
          </group>
        </CraftGardenPlatform>;
      })}

      {CRAFT_WORKSHOPS.map((workshop) => <WorkshopHitArea
        key={`hit-${workshop.craftId}`}
        craftId={workshop.craftId}
        position={[workshop.position[0], platformHeight + 1.8, workshop.position[2]]}
        radius={3.4}
        onSelect={onSelectCraft}
      />)}

      {selectedWorkshop && <SelectedMarker position={[selectedWorkshop.position[0], platformHeight, selectedWorkshop.position[2]]} />}

      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.08}
        enablePan={false}
        minDistance={16}
        maxDistance={48}
        minPolarAngle={0.4}
        maxPolarAngle={Math.PI / 2.2}
        target={[0, 1.8, -2]}
      />
    </Canvas>
    <p className="crafts-scene-hint">🖱️ 拖曳旋轉視角，點擊竹林茶室、木造染坊或町家菓子屋進入工坊。</p>
  </div>;
}

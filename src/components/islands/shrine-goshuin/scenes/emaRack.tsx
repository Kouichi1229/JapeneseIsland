"use client";

import { Html } from "@react-three/drei";
import type { EmaMotif, EmaWish } from "@/features/culture/types";
import { EMA_RACK_DISPLAY_LIMIT } from "@/data/culture/emaWishes";
import { EmaPlaqueMesh } from "../emaPlaqueModel";
import { SHRINE_MATERIALS as M } from "../shrineSceneMaterials";
import { WORLD_FLOAT_LABEL_CLASS } from "@/components/world/WorldFloatLabel";
import { HIT_MATERIAL } from "./sceneResources";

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

export default function EmaRack({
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

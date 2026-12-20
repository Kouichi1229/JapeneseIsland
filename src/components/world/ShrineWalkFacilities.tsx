"use client";

import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { GameIcon } from "../ui/GameIcons";
import type { EmaWish, OmikujiTie } from "@/features/culture/types";
import { EMA_RACK_DISPLAY_LIMIT } from "@/data/culture/emaWishes";
import { OMIKUJI_TIE_DISPLAY_LIMIT } from "@/data/culture/omikuji";
import {
  SHRINE_EMA_RACK_POSITION,
  SHRINE_OMIKUJI_POSITION,
  SHRINE_SHAMUSHO_POSITION,
  getShrineTerrainHeight,
} from "./islandLayout";
import { EmaPlaqueMesh } from "@/components/islands/shrine-goshuin/emaPlaqueModel";

const MATERIALS = {
  wood: new THREE.MeshStandardMaterial({ color: "#8b5e3c", roughness: 0.9, flatShading: true }),
  darkWood: new THREE.MeshStandardMaterial({ color: "#5b3f2c", roughness: 0.92, flatShading: true }),
  lightWood: new THREE.MeshStandardMaterial({ color: "#b98b5e", roughness: 0.9, flatShading: true }),
  roof: new THREE.MeshStandardMaterial({ color: "#4a5a52", roughness: 0.95, flatShading: true }),
  stone: new THREE.MeshStandardMaterial({ color: "#a9a79c", roughness: 1, flatShading: true }),
  bamboo: new THREE.MeshStandardMaterial({ color: "#a8bd72", roughness: 0.82, flatShading: true }),
  bambooDark: new THREE.MeshStandardMaterial({ color: "#6d8044", roughness: 0.9, flatShading: true }),
  gold: new THREE.MeshStandardMaterial({ color: "#d4a94a", roughness: 0.35, metalness: 0.5 }),
  paper: new THREE.MeshStandardMaterial({ color: "#fdfaf2", roughness: 0.88, flatShading: true }),
  ink: new THREE.MeshStandardMaterial({ color: "#4a3a2c", roughness: 0.9 }),
  rope: new THREE.MeshStandardMaterial({ color: "#d8c08a", roughness: 1, flatShading: true }),
  vermilion: new THREE.MeshStandardMaterial({ color: "#c0392b", roughness: 0.78, flatShading: true }),
  cream: new THREE.MeshStandardMaterial({ color: "#f2e6c8", roughness: 0.92, flatShading: true }),
};

const EMA_USER_SLOTS = [-1.02, -0.61, -0.2, 0.2, 0.61, 1.02];
const EMA_DEFAULT_PLAQUES = [
  { x: -0.86, motif: "torii" as const, seed: 1.3 },
  { x: 0, motif: "sakura" as const, seed: 2.6 },
  { x: 0.86, motif: "fox" as const, seed: 4.1 },
];
const TIE_SLOTS = [-0.42, -0.3, -0.18, -0.06, 0.06, 0.18, 0.3, 0.42];

function GroundGlowRing({ radius, color = "#8ceaff" }: { radius: number; color?: string }) {
  const ring = useRef<THREE.Mesh>(null);
  const material = useMemo(() => new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.5,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }), [color]);

  useEffect(() => () => material.dispose(), [material]);

  useFrame((state) => {
    if (!ring.current) return;
    const pulse = (Math.sin(state.clock.elapsedTime * 2.1) + 1) / 2;
    ring.current.scale.setScalar(0.96 + pulse * 0.06);
    material.opacity = 0.32 + pulse * 0.24;
  });

  return <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, 0]} material={material}>
    <ringGeometry args={[radius * 0.78, radius, 40]} />
  </mesh>;
}

function EmaRack({
  wishes,
  onOpenRack,
  onOpenWish,
}: {
  wishes: EmaWish[];
  onOpenRack: () => void;
  onOpenWish: (wishId: string) => void;
}) {
  const [x, z] = SHRINE_EMA_RACK_POSITION;
  const y = getShrineTerrainHeight(x, z);
  const userWishes = wishes.slice(-EMA_RACK_DISPLAY_LIMIT);

  return <group position={[x, y, z]} rotation={[0, -0.55, 0]}>
    <GroundGlowRing radius={1.55} color="#ffe2a6" />
    {[-1.25, 1.25].map((postX) => <group key={`walk-ema-post-${postX}`}>
      <mesh position={[postX, 1.15, 0]} material={MATERIALS.wood} castShadow>
        <boxGeometry args={[0.16, 2.3, 0.16]} />
      </mesh>
      <mesh position={[postX, 0.08, 0]} material={MATERIALS.stone} castShadow>
        <boxGeometry args={[0.4, 0.16, 0.4]} />
      </mesh>
    </group>)}
    <mesh position={[0, 2.0, 0]} material={MATERIALS.darkWood} castShadow>
      <boxGeometry args={[2.8, 0.12, 0.16]} />
    </mesh>
    <mesh position={[0, 1.5, 0]} material={MATERIALS.darkWood} castShadow>
      <boxGeometry args={[2.8, 0.1, 0.14]} />
    </mesh>
    <mesh position={[0, 2.52, 0]} material={MATERIALS.roof} castShadow>
      <boxGeometry args={[3.15, 0.08, 0.98]} />
    </mesh>
    {[-0.24, 0.24].map((roofZ) => <mesh key={`walk-ema-roof-${roofZ}`} position={[0, 2.45, roofZ]} rotation={[roofZ > 0 ? -0.3 : 0.3, 0, 0]} material={MATERIALS.roof} castShadow>
      <boxGeometry args={[3.15, 0.06, 0.68]} />
    </mesh>)}
    <mesh position={[0, 2.34, 0.12]} material={MATERIALS.darkWood}>
      <boxGeometry args={[1.1, 0.32, 0.06]} />
    </mesh>
    <mesh position={[0, 2.34, 0.16]} material={MATERIALS.gold}>
      <boxGeometry args={[0.86, 0.17, 0.02]} />
    </mesh>

    {EMA_DEFAULT_PLAQUES.map((plaque) => <group key={`walk-ema-default-${plaque.x}`} position={[plaque.x, 2.0, 0]}>
      <EmaPlaqueMesh motif={plaque.motif} seed={plaque.seed} scale={0.82} onSelect={onOpenRack} />
    </group>)}
    {userWishes.map((wish, index) => <group key={wish.id} position={[EMA_USER_SLOTS[index] ?? 0, 1.5, 0]}>
      <EmaPlaqueMesh
        motif={wish.motif}
        userWish={wish}
        seed={6.2 + index * 1.3}
        scale={0.78}
        onSelect={() => onOpenWish(wish.id)}
      />
    </group>)}

    <mesh
      position={[0, 1.25, -0.2]}
      onClick={(event) => { event.stopPropagation(); onOpenRack(); }}
    >
      <boxGeometry args={[3.1, 2.6, 0.24]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>

    <Html position={[0, 2.95, 0]} center distanceFactor={14} style={{ pointerEvents: "auto" }} zIndexRange={[1, 10]}>
      <button type="button" className="shrine-walk-label is-ema" onClick={(event) => { event.stopPropagation(); onOpenRack(); }}><GameIcon name="sprout" size={12} /><span className="shrine-walk-label-text">繪馬掛所</span></button>
    </Html>
  </group>;
}

function OmikujiBooth({
  ties,
  onOpen,
}: {
  ties: OmikujiTie[];
  onOpen: () => void;
}) {
  const [x, z] = SHRINE_OMIKUJI_POSITION;
  const y = getShrineTerrainHeight(x, z);
  const shownTies = ties.slice(-OMIKUJI_TIE_DISPLAY_LIMIT);

  return <group position={[x, y, z]} rotation={[0, 0.55, 0]}>
    <GroundGlowRing radius={1.6} color="#a9e6ff" />

    <group position={[-0.95, 0, 0]} onClick={(event) => { event.stopPropagation(); onOpen(); }}>
      <mesh position={[0, 0.48, 0]} material={MATERIALS.wood} castShadow>
        <boxGeometry args={[2.0, 0.96, 0.86]} />
      </mesh>
      <mesh position={[0, 0.99, 0]} material={MATERIALS.lightWood} castShadow>
        <boxGeometry args={[2.16, 0.08, 0.98]} />
      </mesh>
      <mesh position={[0, 1.42, -0.38]} material={MATERIALS.cream} castShadow>
        <boxGeometry args={[2.0, 1.0, 0.1]} />
      </mesh>
      {[-0.95, 0.95].map((postX) => <mesh key={`omikuji-post-${postX}`} position={[postX, 1.3, -0.36]} material={MATERIALS.darkWood} castShadow>
        <boxGeometry args={[0.12, 1.7, 0.12]} />
      </mesh>)}
      <mesh position={[0, 2.2, 0]} material={MATERIALS.roof} castShadow>
        <boxGeometry args={[2.55, 0.08, 1.15]} />
      </mesh>
      {[-0.28, 0.28].map((roofZ) => <mesh key={`omikuji-roof-${roofZ}`} position={[0, 2.12, roofZ]} rotation={[roofZ > 0 ? -0.32 : 0.32, 0, 0]} material={MATERIALS.roof} castShadow>
        <boxGeometry args={[2.55, 0.06, 0.8]} />
      </mesh>)}
      <mesh position={[0, 1.92, 0.05]} material={MATERIALS.darkWood}>
        <boxGeometry args={[1.0, 0.3, 0.06]} />
      </mesh>
      <mesh position={[0, 1.92, 0.09]} material={MATERIALS.gold}>
        <boxGeometry args={[0.78, 0.16, 0.02]} />
      </mesh>

      {/* 六角木製籤筒：搖動後抽出神籤 */}
      <group position={[0, 1.05, 0.1]} rotation={[0.08, 0, -0.05]}>
        <mesh position={[0, 0.32, 0]} material={MATERIALS.bamboo} castShadow>
          <cylinderGeometry args={[0.23, 0.25, 0.78, 6]} />
        </mesh>
        <mesh position={[0, 0.72, 0]} rotation={[0, 0, 0]} material={MATERIALS.bambooDark}>
          <cylinderGeometry args={[0.19, 0.23, 0.1, 6]} />
        </mesh>
        <mesh position={[0, 0.78, 0]} material={MATERIALS.ink}>
          <cylinderGeometry args={[0.12, 0.12, 0.03, 6]} />
        </mesh>
        {[0, 1, 2].map((index) => <mesh key={`omikuji-stick-${index}`} position={[Math.cos(index * 2.1) * 0.06, 0.86, Math.sin(index * 2.1) * 0.06]} rotation={[0.1, index, 0.08]} material={MATERIALS.cream}>
          <boxGeometry args={[0.035, 0.34, 0.02]} />
        </mesh>)}
      </group>

      <Html position={[0, 2.62, 0]} center distanceFactor={14} style={{ pointerEvents: "auto" }} zIndexRange={[1, 10]}>
        <button type="button" className="shrine-walk-label is-omikuji" onClick={(event) => { event.stopPropagation(); onOpen(); }}><GameIcon name="sprout" size={12} /><span className="shrine-walk-label-text">御神籤</span></button>
      </Html>
    </group>

    {/* 白色綁籤木架（おみくじ結び所）：綁上的紙籤會即時出現在這裡 */}
    <group position={[1.35, 0, 0]}>
      {[-0.58, 0.58].map((postX) => <group key={`tie-post-${postX}`}>
        <mesh position={[postX, 0.9, 0]} material={MATERIALS.lightWood} castShadow>
          <boxGeometry args={[0.12, 1.8, 0.12]} />
        </mesh>
        <mesh position={[postX, 0.07, 0]} material={MATERIALS.stone}>
          <boxGeometry args={[0.3, 0.14, 0.3]} />
        </mesh>
      </group>)}
      {[1.66, 1.3, 0.94].map((barY) => <mesh key={`tie-bar-${barY}`} position={[0, barY, 0]} material={MATERIALS.darkWood} castShadow>
        <boxGeometry args={[1.3, 0.06, 0.07]} />
      </mesh>)}
      <mesh position={[0, 1.78, 0]} rotation={[0, 0, Math.PI / 2]} material={MATERIALS.rope}>
        <cylinderGeometry args={[0.03, 0.03, 1.36, 6]} />
      </mesh>

      {shownTies.map((tie, index) => {
        const slot = TIE_SLOTS[index] ?? 0;
        return <group key={tie.id} position={[slot, 1.6, 0]}>
          <mesh position={[0, -0.02, 0]} material={MATERIALS.rope}>
            <cylinderGeometry args={[0.01, 0.01, 0.12, 5]} />
          </mesh>
          <mesh position={[0, -0.06, 0]} rotation={[0, 0, Math.PI / 2]} material={MATERIALS.paper}>
            <torusGeometry args={[0.045, 0.012, 5, 10]} />
          </mesh>
          <mesh position={[0, -0.34, 0]} rotation={[0.02, 0, (index % 2 ? 1 : -1) * 0.08]} material={MATERIALS.paper}>
            <boxGeometry args={[0.11, 0.5, 0.014]} />
          </mesh>
          <mesh position={[0, -0.24, 0.011]} material={MATERIALS.ink}>
            <boxGeometry args={[0.07, 0.05, 0.004]} />
          </mesh>
        </group>;
      })}

      <Html position={[0, 2.05, 0]} center distanceFactor={14} style={{ pointerEvents: "none" }} zIndexRange={[1, 10]}>
        <span className="shrine-walk-label is-tie"><GameIcon name="heart" size={11} /><span className="shrine-walk-label-text">綁籤架</span></span>
      </Html>
    </group>

    <mesh position={[0, 0.8, 0]} onClick={(event) => { event.stopPropagation(); onOpen(); }}>
      <boxGeometry args={[3.4, 1.8, 1.0]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>
  </group>;
}

function ShamushoStall({ onOpen }: { onOpen: () => void }) {
  const [x, z] = SHRINE_SHAMUSHO_POSITION;
  const y = getShrineTerrainHeight(x, z);

  return <group position={[x, y, z]} rotation={[0, -0.9, 0]} onClick={(event) => { event.stopPropagation(); onOpen(); }}>
    <GroundGlowRing radius={1.45} color="#ffd7a0" />
    <mesh position={[0, 0.46, 0]} material={MATERIALS.wood} castShadow>
      <boxGeometry args={[1.9, 0.92, 0.78]} />
    </mesh>
    <mesh position={[0, 0.95, 0]} material={MATERIALS.lightWood} castShadow>
      <boxGeometry args={[2.06, 0.08, 0.9]} />
    </mesh>
    <mesh position={[0, 1.35, -0.32]} material={MATERIALS.cream} castShadow>
      <boxGeometry args={[1.9, 0.9, 0.1]} />
    </mesh>
    <mesh position={[0, 1.35, -0.26]} material={MATERIALS.vermilion}>
      <boxGeometry args={[1.9, 0.16, 0.02]} />
    </mesh>
    <mesh position={[0, 2.05, 0]} material={MATERIALS.roof} castShadow>
      <boxGeometry args={[2.3, 0.08, 1.0]} />
    </mesh>
    {[-0.24, 0.24].map((roofZ) => <mesh key={`shamusho-roof-${roofZ}`} position={[0, 1.98, roofZ]} rotation={[roofZ > 0 ? -0.3 : 0.3, 0, 0]} material={MATERIALS.roof} castShadow>
      <boxGeometry args={[2.3, 0.06, 0.7]} />
    </mesh>)}
    <mesh position={[0, 1.78, 0.06]} material={MATERIALS.darkWood}>
      <boxGeometry args={[1.0, 0.3, 0.06]} />
    </mesh>
    <mesh position={[0, 1.78, 0.1]} material={MATERIALS.gold}>
      <boxGeometry args={[0.78, 0.16, 0.02]} />
    </mesh>
    {[-0.62, 0, 0.62].map((chipX) => <mesh key={`shamusho-omamori-${chipX}`} position={[chipX, 1.12, 0.22]} material={chipX === 0 ? MATERIALS.vermilion : MATERIALS.gold}>
      <boxGeometry args={[0.18, 0.26, 0.04]} />
    </mesh>)}
    <Html position={[0, 2.45, 0]} center distanceFactor={14} style={{ pointerEvents: "auto" }} zIndexRange={[1, 10]}>
      <button type="button" className="shrine-walk-label is-shamusho" onClick={(event) => { event.stopPropagation(); onOpen(); }}><GameIcon name="torii" size={12} /><span className="shrine-walk-label-text">社務所</span></button>
    </Html>
  </group>;
}

export interface ShrineWalkFacilitiesProps {
  /** 觀光場景的整體放大倍率（IslandWalkScene SCALE）。 */
  scale: number;
  /** 玩家角色的世界座標。 */
  actor: MutableRefObject<THREE.Vector3>;
  emaWishes: EmaWish[];
  omikujiTies: OmikujiTie[];
  modalOpen: boolean;
  onOpenEmaRack: () => void;
  onOpenEmaWish: (wishId: string) => void;
  onOpenOmikuji: () => void;
  onOpenOmamori: () => void;
}

/**
 * 外部 3D 神社島的互動設施：繪馬掛所、籤詩亭＋綁籤架與社務所御守授與處。
 *
 * 玩家走進地面光圈或點擊建築即開啟對應 Modal；已掛上的繪馬與白色紙籤
 * 直接由 `jli-progress` 的資料驅動，許願或綁籤後會在場景中即時出現。
 */
export default function ShrineWalkFacilities({
  scale,
  actor,
  emaWishes,
  omikujiTies,
  modalOpen,
  onOpenEmaRack,
  onOpenEmaWish,
  onOpenOmikuji,
  onOpenOmamori,
}: ShrineWalkFacilitiesProps) {
  const status = useRef({ ema: false, omikuji: false, shamusho: false });

  useFrame(() => {
    const localX = actor.current.x / scale;
    const localZ = actor.current.z / scale;
    const check = (
      key: keyof typeof status.current,
      position: [number, number],
      radius: number,
      open: () => void,
    ) => {
      const near = Math.hypot(localX - position[0], localZ - position[1]) < radius;
      if (near && !status.current[key] && !modalOpen) open();
      status.current[key] = near;
    };
    check("ema", SHRINE_EMA_RACK_POSITION, 1.6, onOpenEmaRack);
    check("omikuji", SHRINE_OMIKUJI_POSITION, 1.65, onOpenOmikuji);
    check("shamusho", SHRINE_SHAMUSHO_POSITION, 1.5, onOpenOmamori);
  });

  return <group scale={scale}>
    <EmaRack wishes={emaWishes} onOpenRack={onOpenEmaRack} onOpenWish={onOpenEmaWish} />
    <OmikujiBooth ties={omikujiTies} onOpen={onOpenOmikuji} />
    <ShamushoStall onOpen={onOpenOmamori} />
  </group>;
}


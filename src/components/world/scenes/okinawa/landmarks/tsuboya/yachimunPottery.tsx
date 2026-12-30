'use client';

import { useMemo } from 'react';
import * as THREE from 'three';
import {
  potteryProfile,
  potteryProfileBounds,
  stackedBowlOffset,
  type PotteryProfileName,
} from '../../../../../../features/okinawa/engine/yachimunPotteryProfiles';
import { YACHIMUN_COLORS, YACHIMUN_FINISHES } from './yachimunPalette';

const SPECIES: PotteryProfileName[] = ['wideJar', 'narrowVase', 'yachimunCup', 'deepPlate', 'bowl'];

/** 以 LatheGeometry 車削的單件陶器；釉色與粗糙度決定素坯或上釉成品。 */
export function LatheVessel({
  profile,
  position,
  color,
  roughness,
  metalness = 0,
  scale = 1,
  yaw = 0,
}: {
  profile: PotteryProfileName;
  position: [number, number, number];
  color: string;
  roughness: number;
  metalness?: number;
  scale?: number;
  yaw?: number;
}) {
  const points = useMemo(
    () => potteryProfile(profile).map(([radius, height]) => new THREE.Vector2(radius, height)),
    [profile],
  );
  return <mesh position={position} rotation={[0, yaw, 0]} scale={scale} castShadow receiveShadow>
    <latheGeometry args={[points, 28]} />
    <meshStandardMaterial color={color} roughness={roughness} metalness={metalness} side={THREE.DoubleSide} />
  </mesh>;
}

/** 一疊碗：下層大碗、上層小碗，用輪廓高度算出堆疊間距。 */
function BowlStack({
  position,
  finishIndex,
}: {
  position: [number, number, number];
  finishIndex: number;
}) {
  const finish = YACHIMUN_FINISHES[finishIndex % YACHIMUN_FINISHES.length];
  const rise = stackedBowlOffset(potteryProfile('bowl'), 0.55);
  return <group position={position}>
    {[1, 0.85, 0.7].map((scale, index) => <LatheVessel
      key={`bowl-stack-${index}`}
      profile="bowl"
      position={[0, rise * index, 0]}
      color={finish.color}
      roughness={finish.roughness}
      metalness={finish.metalness}
      scale={0.55 * scale}
      yaw={index * 0.6}
    />)}
  </group>;
}

/** 陰乾展示木架：多層原木架，素坯與三種釉色成品錯落擺放。 */
export function PotteryRack({
  x,
  z,
  baseY,
  width,
  depth,
  tiers,
  seed = 0,
}: {
  x: number;
  z: number;
  baseY: number;
  width: number;
  depth: number;
  tiers: number;
  seed?: number;
}) {
  const shelfYs = useMemo(
    () => Array.from({ length: tiers }, (_, index) => 0.36 + index * 0.5),
    [tiers],
  );
  const postHeight = shelfYs[shelfYs.length - 1] + 0.34;
  const columns = [-width * 0.3, 0, width * 0.3];
  const posts = [-width / 2 + 0.05, width / 2 - 0.05].flatMap((px) => (
    [-depth / 2 + 0.05, depth / 2 - 0.05].map((pz) => [px, pz] as const)
  ));

  return <group position={[x, baseY, z]}>
    {posts.map(([px, pz]) => <mesh key={`rack-post-${px}-${pz}`} position={[px, postHeight / 2, pz]} castShadow>
      <boxGeometry args={[0.07, postHeight, 0.07]} />
      <meshStandardMaterial color={YACHIMUN_COLORS.woodPost} roughness={0.9} />
    </mesh>)}

    {shelfYs.map((shelfY, tier) => <group key={`rack-shelf-${tier}`}>
      <mesh position={[0, shelfY, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, 0.06, depth]} />
        <meshStandardMaterial color={YACHIMUN_COLORS.woodShelf} roughness={0.88} />
      </mesh>
      {columns.map((columnX, column) => {
        const itemIndex = tier * columns.length + column + seed;
        const finish = YACHIMUN_FINISHES[itemIndex % YACHIMUN_FINISHES.length];
        const species = SPECIES[itemIndex % SPECIES.length];
        const potScale = species === 'wideJar' ? 0.56 : species === 'narrowVase' ? 0.66 : 0.74;
        const base: [number, number, number] = [columnX, shelfY + 0.03, 0];
        if (species === 'bowl') {
          return <BowlStack key={`rack-bowls-${tier}-${column}`} position={base} finishIndex={itemIndex} />;
        }
        return <LatheVessel
          key={`rack-pot-${tier}-${column}`}
          profile={species}
          position={base}
          color={finish.color}
          roughness={finish.roughness}
          metalness={finish.metalness}
          scale={potScale}
          yaw={(itemIndex % 4) * 0.35}
        />;
      })}
    </group>)}
  </group>;
}

/** 地面木箱：裝著等待陰乾的素坯，箱板之間留通風縫。 */
export function PotteryCrate({
  x,
  z,
  baseY,
  profile,
  finishIndex,
}: {
  x: number;
  z: number;
  baseY: number;
  profile: PotteryProfileName;
  finishIndex: number;
}) {
  const finish = YACHIMUN_FINISHES[finishIndex % YACHIMUN_FINISHES.length];
  const bounds = potteryProfileBounds(potteryProfile(profile));
  const potScale = Math.min(0.62, 0.4 / bounds.maxRadius);
  return <group position={[x, baseY, z]} rotation={[0, 0.22, 0]}>
    <mesh position={[0, 0.03, 0]} receiveShadow>
      <boxGeometry args={[0.5, 0.06, 0.42]} />
      <meshStandardMaterial color={YACHIMUN_COLORS.woodShelf} roughness={0.9} />
    </mesh>
    {[-1, 1].map((side) => <group key={`crate-side-${side}`}>
      <mesh position={[side * 0.22, 0.15, 0]} castShadow>
        <boxGeometry args={[0.04, 0.26, 0.36]} />
        <meshStandardMaterial color={YACHIMUN_COLORS.woodBeam} roughness={0.92} />
      </mesh>
      <mesh position={[0, 0.15, side * 0.18]} castShadow>
        <boxGeometry args={[0.48, 0.26, 0.04]} />
        <meshStandardMaterial color={YACHIMUN_COLORS.woodPost} roughness={0.92} />
      </mesh>
    </group>)}
    <LatheVessel
      profile={profile}
      position={[0, 0.06, 0]}
      color={finish.color}
      roughness={finish.roughness}
      metalness={finish.metalness}
      scale={potScale}
    />
  </group>;
}

/** 修坯工作桌：木板上放幾塊待揉的濕陶土磚與木製修坯工具。 */
export function PotteryWorkbench({ x, z, baseY }: { x: number; z: number; baseY: number }) {
  return <group position={[x, baseY, z]}>
    {[-0.34, 0.34].flatMap((dx) => [-0.16, 0.16].map((dz) => <mesh key={`bench-leg-${dx}-${dz}`} position={[dx, 0.14, dz]} castShadow>
      <cylinderGeometry args={[0.035, 0.04, 0.28, 8]} />
      <meshStandardMaterial color={YACHIMUN_COLORS.woodPost} roughness={0.9} />
    </mesh>))}
    <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
      <boxGeometry args={[0.86, 0.06, 0.46]} />
      <meshStandardMaterial color={YACHIMUN_COLORS.woodDeck} roughness={0.85} />
    </mesh>
    {[[-0.2, 0.35, -0.06], [-0.02, 0.35, -0.04], [0.16, 0.35, -0.07], [0.05, 0.42, 0.03]].map(([bx, by, bz], index) => (
      <mesh key={`clay-brick-${index}`} position={[bx, by, bz]} rotation={[0, index * 0.2, 0]} castShadow>
        <boxGeometry args={[0.2, 0.09, 0.13]} />
        <meshStandardMaterial color={YACHIMUN_COLORS.unfiredClay} roughness={0.97} />
      </mesh>
    ))}
    {[0, 1].map((index) => <mesh key={`trim-tool-${index}`} position={[0.22 + index * 0.06, 0.35, 0.12]} rotation={[0.1, index * 0.4, 0]} castShadow>
      <boxGeometry args={[0.035, 0.02, 0.26]} />
      <meshStandardMaterial color={YACHIMUN_COLORS.firewood} roughness={0.8} />
    </mesh>)}
    <mesh position={[-0.32, 0.34, 0.12]} castShadow>
      <cylinderGeometry args={[0.07, 0.06, 0.05, 12]} />
      <meshStandardMaterial color={YACHIMUN_COLORS.seaGlaze} roughness={0.3} />
    </mesh>
  </group>;
}

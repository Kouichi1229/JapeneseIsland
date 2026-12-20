'use client';

import { useCallback, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { DailyTreasureSpot } from '../../utils/dailyTreasure';

export type TreasureBurstMark = { key: number; position: [number, number, number] };

const GOLD = '#ffd76a';
const GOLD_LIGHT = '#fff3c4';

function TreasureOrb({
  spot,
  groundHeight,
  onCollect,
}: {
  spot: DailyTreasureSpot;
  groundHeight: (x: number, z: number) => number;
  onCollect: (spot: DailyTreasureSpot) => void;
}) {
  const baseY = useMemo(() => groundHeight(spot.x, spot.z), [groundHeight, spot.x, spot.z]);
  const group = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Group>(null);
  const ringA = useRef<THREE.Mesh>(null);
  const ringB = useRef<THREE.Mesh>(null);
  const core = useRef<THREE.MeshStandardMaterial>(null);
  const beam = useRef<THREE.MeshBasicMaterial>(null);
  const sparks = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    if (group.current) {
      group.current.position.y = baseY + 0.92 + Math.sin(time * 1.6 + spot.x) * 0.12;
      group.current.rotation.y = time * 0.6;
    }
    if (inner.current) inner.current.rotation.y = -time * 1.1;
    if (ringA.current) ringA.current.rotation.z = time * 1.4;
    if (ringB.current) ringB.current.rotation.x = Math.PI / 2.6 + Math.sin(time * 0.9) * 0.35;
    if (core.current) core.current.emissiveIntensity = 2.1 + Math.sin(time * 3.2) * 0.55;
    if (beam.current) beam.current.opacity = 0.14 + Math.sin(time * 2.1) * 0.05;
    if (sparks.current) sparks.current.rotation.y = time * 0.85;
  });

  return <group
    ref={group}
    position={[spot.x, baseY + 0.92, spot.z]}
    onClick={(event) => { event.stopPropagation(); onCollect(spot); }}
    onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
    onPointerOut={() => { document.body.style.cursor = 'auto'; }}
  >
    <mesh>
      <sphereGeometry args={[0.34, 16, 12]} />
      <meshBasicMaterial color={GOLD} transparent opacity={0.16} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </mesh>
    <mesh ref={ringA}>
      <torusGeometry args={[0.46, 0.022, 8, 40]} />
      <meshBasicMaterial color={GOLD_LIGHT} transparent opacity={0.85} depthWrite={false} toneMapped={false} />
    </mesh>
    <mesh ref={ringB} rotation={[Math.PI / 2.6, 0, 0]}>
      <torusGeometry args={[0.38, 0.016, 8, 36]} />
      <meshBasicMaterial color={GOLD} transparent opacity={0.6} depthWrite={false} toneMapped={false} />
    </mesh>
    <group ref={inner}>
      <mesh>
        <icosahedronGeometry args={[0.2, 0]} />
        <meshStandardMaterial ref={core} color={GOLD_LIGHT} emissive={GOLD} emissiveIntensity={2.1} roughness={0.3} metalness={0.15} toneMapped={false} />
      </mesh>
    </group>
    <mesh position={[0, 1.45, 0]}>
      <cylinderGeometry args={[0.05, 0.14, 2.9, 10, 1, true]} />
      <meshBasicMaterial ref={beam} color={GOLD} transparent opacity={0.14} depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} toneMapped={false} />
    </mesh>
    <group ref={sparks}>
      {Array.from({ length: 6 }, (_, index) => {
        const angle = (index / 6) * Math.PI * 2;
        return <mesh key={index} position={[Math.cos(angle) * 0.52, Math.sin(index * 1.7) * 0.22, Math.sin(angle) * 0.52]}>
          <sphereGeometry args={[0.035, 6, 5]} />
          <meshBasicMaterial color={GOLD_LIGHT} transparent opacity={0.85} depthWrite={false} toneMapped={false} />
        </mesh>;
      })}
    </group>
    <pointLight color={GOLD} intensity={0.85} distance={5.5} decay={2} />
  </group>;
}

function TreasureBurst({ position }: { position: [number, number, number] }) {
  const group = useRef<THREE.Group>(null);
  const started = useRef<number | null>(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    if (started.current === null) started.current = clock.elapsedTime;
    const progress = Math.min(1, (clock.elapsedTime - started.current) / 0.9);
    group.current.visible = progress < 1;
    group.current.scale.setScalar(0.4 + progress * 2.4);
    group.current.position.y = position[1] + progress * 0.9;
    group.current.children.forEach((child) => {
      const material = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
      material.opacity = 0.85 * (1 - progress);
    });
  });
  return <group ref={group} position={position}>
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.3, 0.44, 32]} />
      <meshBasicMaterial color={GOLD_LIGHT} transparent opacity={0.85} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </mesh>
    <mesh>
      <sphereGeometry args={[0.26, 12, 10]} />
      <meshBasicMaterial color={GOLD_LIGHT} transparent opacity={0.8} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.16, 0.24, 24]} />
      <meshBasicMaterial color="#ffffff" transparent opacity={0.75} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </mesh>
  </group>;
}

/**
 * 每日尋寶光點：渲染未撿取的光點、處理走近自動撿取與點擊撿取，
 * 並播放金色光環爆散特效。實際獎勵與持久化由外層頁面統一處理。
 */
export default function TreasureField({
  spots,
  actor,
  groundHeight,
  onCollect,
  bursts = [],
  pickupRadius = 1.6,
}: {
  spots: DailyTreasureSpot[];
  actor: React.MutableRefObject<THREE.Vector3>;
  groundHeight: (x: number, z: number) => number;
  onCollect: (spot: DailyTreasureSpot) => void;
  bursts?: TreasureBurstMark[];
  pickupRadius?: number;
}) {
  const claimed = useRef(new Set<string>());
  const collect = useCallback((spot: DailyTreasureSpot) => {
    if (claimed.current.has(spot.id)) return;
    claimed.current.add(spot.id);
    onCollect(spot);
  }, [onCollect]);

  useFrame(() => {
    for (const spot of spots) {
      if (claimed.current.has(spot.id)) continue;
      if (Math.hypot(actor.current.x - spot.x, actor.current.z - spot.z) < pickupRadius) {
        collect(spot);
        break;
      }
    }
  });

  return <>
    {spots.map((spot) => <TreasureOrb key={spot.id} spot={spot} groundHeight={groundHeight} onCollect={collect} />)}
    {bursts.map((burst) => <TreasureBurst key={burst.key} position={burst.position} />)}
  </>;
}

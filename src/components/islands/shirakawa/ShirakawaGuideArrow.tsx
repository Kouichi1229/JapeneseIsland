'use client';

/**
 * 當前主線站點 NPC 頭頂的懸浮金色向下箭頭（▼）。
 *
 * 只有主線目標會掛箭頭，上下平滑浮動；點箭頭與點 NPC 一樣都會開啟寒暄確認框。
 */
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ShirakawaNpc } from '../../../data/shirakawa/npcs';
import {
  SHIRAKAWA_GUIDE_ARROW,
  shirakawaGuideArrowOffset,
} from '../../../features/shirakawa/engine/shirakawaGuideArrow';
import { shirakawaNpcGroundY } from '../../../features/shirakawa/engine/shirakawaNpcPlacement';

export default function ShirakawaGuideArrow({
  npc,
  onSelect,
}: {
  npc: ShirakawaNpc;
  onSelect?: (npc: ShirakawaNpc) => void;
}) {
  const bob = useRef<THREE.Group>(null);
  const baseY = npc.height + SHIRAKAWA_GUIDE_ARROW.baseOffsetY;

  useFrame(({ clock }) => {
    if (bob.current) bob.current.position.y = baseY + shirakawaGuideArrowOffset(clock.elapsedTime);
  });

  const tap = onSelect ? (event: { stopPropagation: () => void }) => { event.stopPropagation(); onSelect(npc); } : undefined;
  const hover = onSelect ? () => { document.body.style.cursor = 'pointer'; } : undefined;
  const leave = onSelect ? () => { document.body.style.cursor = 'auto'; } : undefined;
  const { radius, height, shaftRadius, shaftHeight, color, emissive, emissiveIntensity } = SHIRAKAWA_GUIDE_ARROW;

  return <group position={[npc.x, shirakawaNpcGroundY(npc), npc.z]} onClick={tap} onPointerOver={hover} onPointerOut={leave}>
    <group ref={bob} position={[0, baseY, 0]}>
      <mesh position={[0, height * 0.5 + shaftHeight * 0.5, 0]} rotation={[Math.PI, 0, 0]} castShadow>
        <coneGeometry args={[radius, height, 4, 1]} />
        <meshStandardMaterial color={color} emissive={emissive} emissiveIntensity={emissiveIntensity} metalness={0.55} roughness={0.32} flatShading />
      </mesh>
      <mesh position={[0, shaftHeight * 0.5, 0]}>
        <cylinderGeometry args={[shaftRadius, shaftRadius * 1.15, shaftHeight, 6]} />
        <meshStandardMaterial color={color} emissive={emissive} emissiveIntensity={emissiveIntensity * 0.8} metalness={0.55} roughness={0.36} />
      </mesh>
    </group>
  </group>;
}

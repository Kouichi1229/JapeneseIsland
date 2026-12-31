'use client';

/**
 * 當前「見習進度」目標店舖門前的懸浮金色 ▼ 箭頭。
 * 只顯示目標那一間，其餘店面不掛箭頭；點箭頭同樣會進店。
 */
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { TeaStreetStationId } from '../../../features/world/engine/teaStreetLayout';
import {
  TEA_STREET_GUIDE_ARROW,
  guideArrowAnchor,
  guideArrowOffset,
  guideArrowStation,
} from '../../../features/world/engine/teaStreetGuideArrow';

export default function TeaStreetGuideArrow({ stationId, onEnterShop }: {
  stationId: TeaStreetStationId | null;
  onEnterShop?: (stationId: TeaStreetStationId) => void;
}) {
  const target = guideArrowStation(stationId);
  const bob = useRef<THREE.Group>(null);
  const anchor = target ? guideArrowAnchor(target) : null;

  useFrame(({ clock }) => {
    if (!bob.current) return;
    bob.current.position.y = TEA_STREET_GUIDE_ARROW.baseY + guideArrowOffset(clock.elapsedTime);
  });

  if (!target || !anchor) return null;
  const { radius, height, shaftRadius, shaftHeight, color, emissive, emissiveIntensity } = TEA_STREET_GUIDE_ARROW;
  return <group
    position={[anchor[0], 0, anchor[2]]}
    onClick={onEnterShop ? (event) => { event.stopPropagation(); onEnterShop(target); } : undefined}
    onPointerOver={onEnterShop ? () => { document.body.style.cursor = 'pointer'; } : undefined}
    onPointerOut={onEnterShop ? () => { document.body.style.cursor = 'auto'; } : undefined}
  >
    <group ref={bob} position={[0, TEA_STREET_GUIDE_ARROW.baseY, 0]}>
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

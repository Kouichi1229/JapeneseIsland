'use client';

/**
 * 和田家室內門口的出口：地面金色光圈＋上下浮動的金色 ▼ 箭頭。
 *
 * 點擊光圈、箭頭或左上角「走出和田家」主按鈕都能走出屋；
 * 踩進光圈的判定在 `shirakawaInteriorExitReached`，與光圈共用同一個出口動作。
 */
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SHIRAKAWA_INTERIOR_EXIT } from '../../../data/shirakawa/portal';
import { shirakawaInteriorExitArrowOffset } from '../../../features/shirakawa/engine/shirakawaInteriorExit';

export default function ShirakawaInteriorExit({ onExit }: { onExit?: () => void }) {
  const arrow = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  const { x, z } = SHIRAKAWA_INTERIOR_EXIT;

  useFrame(({ clock }) => {
    const elapsed = clock.elapsedTime;
    if (arrow.current) arrow.current.position.y = SHIRAKAWA_INTERIOR_EXIT.arrowBaseY + shirakawaInteriorExitArrowOffset(elapsed);
    if (ring.current) ring.current.scale.setScalar(1 + Math.sin(elapsed * 2.2) * 0.06);
  });

  const tap = onExit ? (event: { stopPropagation: () => void }) => { event.stopPropagation(); onExit(); } : undefined;
  const hover = onExit ? () => { document.body.style.cursor = 'pointer'; } : undefined;
  const leave = onExit ? () => { document.body.style.cursor = 'auto'; } : undefined;

  return <group position={[x, 0, z]}>
    <mesh ref={ring} position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]} onClick={tap} onPointerOver={hover} onPointerOut={leave}>
      <ringGeometry args={[SHIRAKAWA_INTERIOR_EXIT.ringInner, SHIRAKAWA_INTERIOR_EXIT.ringOuter, 36]} />
      <meshBasicMaterial color={SHIRAKAWA_INTERIOR_EXIT.color} transparent opacity={0.66} depthWrite={false} toneMapped={false} />
    </mesh>
    <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[SHIRAKAWA_INTERIOR_EXIT.triggerRadius, 30]} />
      <meshBasicMaterial color={SHIRAKAWA_INTERIOR_EXIT.color} transparent opacity={0.14} depthWrite={false} toneMapped={false} />
    </mesh>
    <mesh position={[0, 0.55, 0]} onClick={tap} onPointerOver={hover} onPointerOut={leave}>
      <cylinderGeometry args={[SHIRAKAWA_INTERIOR_EXIT.ringOuter, SHIRAKAWA_INTERIOR_EXIT.ringOuter, 1.1, 12]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>
    <group ref={arrow} position={[0, SHIRAKAWA_INTERIOR_EXIT.arrowBaseY, 0]} onClick={tap} onPointerOver={hover} onPointerOut={leave}>
      <mesh position={[0, 0.28, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.16, 0.3, 4]} />
        <meshStandardMaterial color={SHIRAKAWA_INTERIOR_EXIT.color} emissive={SHIRAKAWA_INTERIOR_EXIT.emissive} emissiveIntensity={SHIRAKAWA_INTERIOR_EXIT.emissiveIntensity} roughness={0.35} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[0.045, 0.045, 0.18, 8]} />
        <meshStandardMaterial color={SHIRAKAWA_INTERIOR_EXIT.color} emissive={SHIRAKAWA_INTERIOR_EXIT.emissive} emissiveIntensity={SHIRAKAWA_INTERIOR_EXIT.emissiveIntensity * 0.7} roughness={0.4} metalness={0.2} />
      </mesh>
    </group>
  </group>;
}

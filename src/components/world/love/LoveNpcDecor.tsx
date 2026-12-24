'use client';

import { useRef } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { LoveNpcSpec } from '../../../data/love/npcs';
import { useI18n } from '../../../i18n';

export function PlaceholderMarker({ npc, failed, night }: { npc: LoveNpcSpec; failed: boolean; night: boolean }) {
  const { t } = useI18n();
  return <group>
    <mesh position={[0, 0.18, 0]} castShadow>
      <cylinderGeometry args={[0.42, 0.5, 0.36, 12]} />
      <meshStandardMaterial color={npc.palette.accent} roughness={0.7} />
    </mesh>
    <mesh position={[0, 1.0, 0]} castShadow>
      <cylinderGeometry args={[0.3, 0.38, 1.15, 10]} />
      <meshStandardMaterial color={npc.palette.primary} roughness={0.75} />
    </mesh>
    <mesh position={[0, 1.78, 0]} castShadow>
      <sphereGeometry args={[0.31, 14, 12]} />
      <meshStandardMaterial color={npc.palette.primary} roughness={0.7} />
    </mesh>
    <mesh position={[0, 1.94, -0.02]} castShadow>
      <sphereGeometry args={[0.32, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
      <meshStandardMaterial color={npc.palette.hair} roughness={0.8} />
    </mesh>
    <mesh position={[0, 1.28, 0.32]}>
      <planeGeometry args={[0.5, 0.3]} />
      <meshStandardMaterial color={night ? '#ffd79a' : '#fff6ea'} emissive={night ? '#ffb066' : '#000000'} emissiveIntensity={night ? 0.6 : 0} />
    </mesh>
    <Html position={[0, 0.62, 0.55]} center distanceFactor={12} zIndexRange={[15, 0]} style={{ pointerEvents: 'none' }}>
      <span className={`love-npc-badge ${night ? 'is-night' : ''}`} style={{ ['--npc-accent' as string]: npc.palette.accent }}>
        {failed ? t('模型待上傳 ·') : t('模型載入中 ·')} {npc.name}
      </span>
    </Html>
  </group>;
}

export function FloatingHearts({ geometry, palette, night }: {
  geometry: THREE.BufferGeometry;
  palette: LoveNpcSpec['palette'];
  night: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    group.current.children.forEach((child, index) => {
      const phase = clock.elapsedTime * 0.9 + index * 1.7;
      child.position.y = 1.4 + index * 0.42 + Math.sin(phase) * 0.14;
      child.position.x = Math.sin(phase * 0.7) * (0.3 + index * 0.08);
      child.rotation.y = Math.sin(phase * 0.5) * 0.5;
    });
  });
  return <group ref={group}>
    {[0, 1, 2].map((index) => <mesh key={index} geometry={geometry} scale={0.26 - index * 0.04}>
      <meshStandardMaterial
        color={index % 2 ? '#ff9fba' : palette.accent}
        emissive={night ? '#ff7fa8' : '#e0607f'}
        emissiveIntensity={night ? 0.9 : 0.35}
        transparent
        opacity={0.9}
        roughness={0.4}
      />
    </mesh>)}
  </group>;
}

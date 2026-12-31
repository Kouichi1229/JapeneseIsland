'use client';

/** 茶街的兩個小道具：返回群島的傳送門與點地板的漣漪。 */
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { playPortalWarp } from '../../../utils/soundEffects';
import { TEA_STREET_RETURN_PORTAL, teaStreetHeightAt } from '../../../features/world/engine/teaStreetLayout';
import { WORLD_FLOAT_LABEL_CLASS } from '../WorldFloatLabel';

export function ReturnPortal({ onBack, showLabel, label }: { onBack: () => void; showLabel: boolean; label: string }) {
  const ring = useRef<THREE.Group>(null);
  const [x, z] = TEA_STREET_RETURN_PORTAL;
  useFrame(({ clock }, delta) => {
    if (!ring.current) return;
    ring.current.rotation.y += delta * 0.55;
    ring.current.position.y = 1.2 + Math.sin(clock.elapsedTime * 1.4) * 0.05;
  });
  return <group position={[x, teaStreetHeightAt(), z]}
    onClick={(event) => { event.stopPropagation(); playPortalWarp(); onBack(); }}
    onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
    onPointerOut={() => { document.body.style.cursor = 'auto'; }}>
    <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.62, 0.86, 34]} />
      <meshBasicMaterial color="#ffe0b0" transparent opacity={0.6} depthWrite={false} toneMapped={false} />
    </mesh>
    <group ref={ring} position={[0, 1.2, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.74, 0.045, 6, 36]} /><meshStandardMaterial color="#fff0cc" emissive="#ffb347" emissiveIntensity={2.0} toneMapped={false} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.5, 0.025, 5, 28]} /><meshStandardMaterial color="#fffbe8" emissive="#ffcf7a" emissiveIntensity={1.5} toneMapped={false} /></mesh>
    </group>
    {showLabel && <Html position={[0, 1.82, 0]} center distanceFactor={18} zIndexRange={[1, 10]} style={{ pointerEvents: 'none' }}>
      <span className={`portal-label ${WORLD_FLOAT_LABEL_CLASS}`}>{label}</span>
    </Html>}
  </group>;
}

export function ClickRipple({ position }: { position: [number, number, number] }) {
  const group = useRef<THREE.Group>(null);
  const started = useRef<number | null>(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    if (started.current === null) started.current = clock.elapsedTime;
    const progress = Math.min(1, (clock.elapsedTime - started.current) / 0.7);
    group.current.visible = progress < 1;
    group.current.scale.setScalar(0.5 + progress * 1.8);
    group.current.children.forEach((child) => {
      const material = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
      material.opacity = 0.6 * (1 - progress);
    });
  });
  return <group ref={group} position={position}>
    <mesh rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.28, 0.4, 26]} /><meshBasicMaterial color="#ffd79a" transparent opacity={0.6} depthWrite={false} toneMapped={false} /></mesh>
  </group>;
}

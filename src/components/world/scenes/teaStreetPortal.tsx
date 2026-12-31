'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { ISLAND_SURFACE_Y, KANAZAWA_TEA_STREET_PORTAL } from '../islandLayout';
import { playPortalWarp } from '../../../utils/soundEffects';
import { GameIcon } from '../../ui/GameIcons';
import { GlowOrb } from './worldDecor';
import { WORLD_FLOAT_LABEL_CLASS } from '../WorldFloatLabel';

/**
 * 金澤敬語島・東茶屋街町家前的茶屋街實境體驗傳送點。
 * 燈籠掛在木柱橫臂上，「茶街へ」標牌貼齊柱面，不懸空也不斜插。
 */
export default function TeaStreetPortal({ modalOpen, onEnter, english }: {
  modalOpen: boolean;
  onEnter: () => void;
  english: boolean;
}) {
  const halo = useRef<THREE.Group>(null);
  const [x, z] = KANAZAWA_TEA_STREET_PORTAL;
  useFrame(({ clock }, delta) => {
    if (!halo.current) return;
    halo.current.rotation.y += delta * 0.55;
    halo.current.position.y = 1.15 + Math.sin(clock.elapsedTime * 1.5) * 0.05;
  });
  const enter = () => { playPortalWarp(); onEnter(); };
  return <group position={[x, ISLAND_SURFACE_Y, z]}
    onClick={(event) => { event.stopPropagation(); enter(); }}
    onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
    onPointerOut={() => { document.body.style.cursor = 'auto'; }}>
    <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.66, 0.9, 34]} />
      <meshBasicMaterial color="#ffd9a0" transparent opacity={0.62} depthWrite={false} toneMapped={false} />
    </mesh>
    <group ref={halo} position={[0, 1.15, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.8, 0.05, 6, 38]} /><meshStandardMaterial color="#ffe6b0" emissive="#ffab3d" emissiveIntensity={2.1} toneMapped={false} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.56, 0.028, 5, 30]} /><meshStandardMaterial color="#fff6d8" emissive="#ffd27a" emissiveIntensity={1.6} toneMapped={false} /></mesh>
    </group>
    <GlowOrb position={[0, 1.15, 0]} color="#ffc46b" size={0.42} />
    {/* 木柱與貼齊柱面的標牌 */}
    {[-0.56, 0.56].map((dz) => <mesh key={`post-${dz}`} position={[0, 0.82, dz]} castShadow>
      <boxGeometry args={[0.09, 1.64, 0.09]} />
      <meshStandardMaterial color="#3a2a1d" roughness={0.9} />
    </mesh>)}
    <mesh position={[-0.02, 1.26, 0]} castShadow>
      <boxGeometry args={[0.06, 0.58, 1.24]} />
      <meshStandardMaterial color="#5a3d28" roughness={0.9} />
    </mesh>
    <mesh position={[-0.055, 1.26, 0]}>
      <boxGeometry args={[0.012, 0.48, 1.1]} />
      <meshStandardMaterial color="#f4dfae" emissive="#ffc46b" emissiveIntensity={0.55} />
    </mesh>
    <Html position={[-0.07, 1.26, 0]} center zIndexRange={[1, 9]} style={{ pointerEvents: 'none' }}>
      <div className={`tea-street-sign${english ? ' is-en' : ''}`} lang={english ? 'en' : 'ja'}>
        <strong>{english ? <>TEA<br />STREET</> : '茶街へ'}</strong>
        <small>{english ? 'CHAYA' : 'TEA STREET'}</small>
      </div>
    </Html>
    {/* 提燈掛在柱側橫臂 */}
    <mesh position={[0.16, 1.72, 0.56]} rotation={[0, 0, Math.PI / 2]}>
      <boxGeometry args={[0.04, 0.42, 0.04]} />
      <meshStandardMaterial color="#3a2a1d" />
    </mesh>
    <group position={[0.36, 1.42, 0.56]}>
      <mesh position={[0, 0.16, 0]}><boxGeometry args={[0.26, 0.32, 0.26]} /><meshStandardMaterial color="#f6d9a2" emissive="#ffb45a" emissiveIntensity={1.5} /></mesh>
      <mesh position={[0, 0.34, 0]}><boxGeometry args={[0.3, 0.05, 0.3]} /><meshStandardMaterial color="#2b2118" /></mesh>
      <mesh position={[0, -0.02, 0]}><boxGeometry args={[0.3, 0.05, 0.3]} /><meshStandardMaterial color="#2b2118" /></mesh>
    </group>
    <Html position={[0, 2.55, 0]} center distanceFactor={17} zIndexRange={[1, 10]} style={{ pointerEvents: modalOpen ? 'none' : 'auto' }}>
      <button type="button" className={`portal-label portal-trigger ${WORLD_FLOAT_LABEL_CLASS}`} onClick={(event) => { event.stopPropagation(); enter(); }}>
        <GameIcon name="torii" size={14} /> {english ? 'Chaya District' : '茶屋街實境體驗'}
      </button>
    </Html>
  </group>;
}

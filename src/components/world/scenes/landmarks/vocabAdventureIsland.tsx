'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { GlowOrb, Roof, Torii } from '../worldDecor';

/** 單字冒險島：八角青石靈脈、青藍言靈法陣、朱紅鳥居石階與三層言靈天守閣。 */
export default function VocabAdventureIslandLandmark({ hovered = false }: { hovered?: boolean }) {
  const rune = useRef<THREE.Group>(null);
  const crystal = useRef<THREE.Mesh>(null);
  const glow = hovered ? 2.1 : 1.3;
  useFrame(({ clock }) => {
    if (rune.current) rune.current.rotation.y = clock.elapsedTime * 0.45;
    if (crystal.current) {
      crystal.current.rotation.y = clock.elapsedTime * 0.9;
      crystal.current.position.y = 3.05 + Math.sin(clock.elapsedTime * 1.4) * 0.09;
    }
  });

  return <group scale={1.05}>
    {/* 八角青石靈脈岩盤 */}
    <mesh position={[0, 0.62, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[2.35, 2.65, 0.42, 8]} />
      <meshStandardMaterial color="#3f7f86" roughness={0.82} flatShading />
    </mesh>
    <mesh position={[0, 0.85, 0]} receiveShadow>
      <cylinderGeometry args={[2.0, 2.2, 0.12, 8]} />
      <meshStandardMaterial color="#7fd3d6" roughness={0.55} flatShading />
    </mesh>
    {/* 青藍色言靈法陣光環 */}
    <group ref={rune} position={[0, 0.94, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.45, 1.78, 48]} />
        <meshBasicMaterial color="#5ff0ff" transparent opacity={0.55} side={THREE.DoubleSide} toneMapped={false} depthWrite={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.18, 0.035, 5, 48]} />
        <meshStandardMaterial color="#9cf7ff" emissive="#20d8ef" emissiveIntensity={glow} toneMapped={false} />
      </mesh>
      {[0, Math.PI / 3, (Math.PI * 2) / 3, Math.PI, (Math.PI * 4) / 3, (Math.PI * 5) / 3].map((angle) => (
        <mesh key={angle} position={[Math.cos(angle) * 1.3, 0.02, Math.sin(angle) * 1.3]}>
          <boxGeometry args={[0.26, 0.02, 0.05]} />
          <meshBasicMaterial color="#c9fbff" toneMapped={false} />
        </mesh>
      ))}
    </group>
    {/* 朱紅鳥居石階 */}
    <Torii position={[0, 0.98, 2.0]} scale={0.82} />
    {[0, 1, 2].map((step) => (
      <mesh key={`step-${step}`} position={[0, 0.9 + step * 0.05, 1.05 + step * 0.24]} receiveShadow>
        <boxGeometry args={[1.35 - step * 0.12, 0.08, 0.26]} />
        <meshStandardMaterial color="#c9c2b4" roughness={0.94} flatShading />
      </mesh>
    ))}
    {/* 中央三層和風言靈天守閣 */}
    {[0, 1, 2].map((tier) => (
      <group key={`keep-${tier}`} position={[0, 1.02 + tier * 0.62, -0.15]}>
        <mesh position={[0, 0.3, 0]} castShadow>
          <boxGeometry args={[1.75 - tier * 0.42, 0.56, 1.5 - tier * 0.36]} />
          <meshStandardMaterial color={tier === 0 ? '#eef4f2' : '#fffaf0'} roughness={0.8} flatShading />
        </mesh>
        <Roof position={[0, 0.74, 0]} width={1.35 - tier * 0.3} color="#2f4a5a" />
        <mesh position={[0, 0.38, (1.5 - tier * 0.36) / 2 + 0.01]}>
          <boxGeometry args={[0.3, 0.26, 0.03]} />
          <meshStandardMaterial color="#ffe6a8" emissive="#ffc65a" emissiveIntensity={glow * 0.6} toneMapped={false} />
        </mesh>
      </group>
    ))}
    {/* 屋頂懸浮金色言靈水晶 */}
    <mesh ref={crystal} position={[0, 3.05, -0.15]}>
      <octahedronGeometry args={[0.26, 0]} />
      <meshStandardMaterial color="#ffe08a" emissive="#ffb937" emissiveIntensity={glow + 0.8} metalness={0.5} roughness={0.2} toneMapped={false} />
    </mesh>
    <GlowOrb position={[0, 1.0, 0]} color="#5ff0ff" size={0.4} />
  </group>;
}

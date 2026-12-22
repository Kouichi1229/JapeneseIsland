'use client';

import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Island } from '../../types';
import { pickIslandEasterEggs, type EasterEggCharacter } from '../../data/easterEggNpcs';
import NpcSpeechBubble from './NpcSpeechBubble';
import { easterEggEn } from '../../i18n/content/npc.en';
import { useI18n } from '../../i18n';

export type EasterEggSlot = { x: number; z: number };

const SKIN = '#f4cba7';
const INK = '#241d22';

function Limb({ position, rotation, color, length = 0.24, radius = 0.055 }: {
  position: [number, number, number];
  rotation?: [number, number, number];
  color: string;
  length?: number;
  radius?: number;
}) {
  return <mesh position={position} rotation={rotation} castShadow>
    <capsuleGeometry args={[radius, length, 3, 6]} />
    <meshStandardMaterial color={color} roughness={0.85} flatShading />
  </mesh>;
}

function Eyes({ y, z, spacing = 0.1, size = 0.038, color = INK }: { y: number; z: number; spacing?: number; size?: number; color?: string }) {
  return <>{[-spacing, spacing].map((x) => <mesh key={`eye-${x}`} position={[x, y, z]}>
    <sphereGeometry args={[size, 8, 6]} />
    <meshStandardMaterial color={color} roughness={0.4} />
  </mesh>)}</>;
}

function Cheeks({ y, z, spacing = 0.18, color = '#e8735a', size = 0.055 }: { y: number; z: number; spacing?: number; color?: string; size?: number }) {
  return <>{[-spacing, spacing].map((x) => <mesh key={`cheek-${x}`} position={[x, y, z]} scale={[1, 0.62, 0.5]}>
    <sphereGeometry args={[size, 10, 8]} />
    <meshStandardMaterial color={color} roughness={0.75} />
  </mesh>)}</>;
}

/** 8 位致敬角色的幾何造型（不含對話氣泡） */
function EasterEggFigure({ character, wave }: { character: EasterEggCharacter; wave: boolean }) {
  const arm = useRef<THREE.Group>(null);
  const propeller = useRef<THREE.Group>(null);
  const soot = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    if (arm.current) arm.current.rotation.z = wave ? -2.0 + Math.sin(time * 7) * 0.35 : -0.2;
    if (propeller.current) propeller.current.rotation.y = time * 9;
    if (soot.current) soot.current.position.y = 0.2 + Math.sin(time * 2.6) * 0.06;
  });

  const waveArm = <group ref={arm} position={[0.26, 0.82, 0]}>
    <Limb position={[0, 0.16, 0]} color={character.primary} />
  </group>;

  if (character.kind === 'cat') {
    return <>
      <mesh position={[0, 0.52, 0]} castShadow scale={[1, 0.94, 1]}>
        <sphereGeometry args={[0.42, 16, 14]} />
        <meshStandardMaterial color={character.primary} roughness={0.55} metalness={0.12} flatShading />
      </mesh>
      <mesh position={[0, 0.46, 0.26]} scale={[0.66, 0.7, 0.5]}>
        <sphereGeometry args={[0.34, 14, 12]} />
        <meshStandardMaterial color={character.secondary} roughness={0.7} flatShading />
      </mesh>
      <mesh position={[0, 1.02, 0]} castShadow>
        <sphereGeometry args={[0.36, 16, 14]} />
        <meshStandardMaterial color="#5b9bf0" roughness={0.5} flatShading />
      </mesh>
      <mesh position={[0, 0.98, 0.26]} scale={[0.8, 0.8, 0.45]}>
        <sphereGeometry args={[0.26, 14, 12]} />
        <meshStandardMaterial color="#ffffff" roughness={0.7} flatShading />
      </mesh>
      {[-0.2, 0.2].map((x) => <mesh key={`ear-${x}`} position={[x, 1.34, -0.02]} rotation={[0, 0, x > 0 ? -0.34 : 0.34]}>
        <coneGeometry args={[0.11, 0.24, 4]} />
        <meshStandardMaterial color={character.primary} roughness={0.6} flatShading />
      </mesh>)}
      <Eyes y={1.05} z={0.42} spacing={0.12} size={0.045} />
      <mesh position={[0, 0.94, 0.46]}>
        <sphereGeometry args={[0.05, 8, 6]} />
        <meshStandardMaterial color={character.accent} />
      </mesh>
      <mesh position={[0, 0.78, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.29, 0.045, 6, 20]} />
        <meshStandardMaterial color="#d93a3a" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.66, 0.28]}>
        <sphereGeometry args={[0.1, 10, 8]} />
        <meshStandardMaterial color="#f6cf5a" metalness={0.7} roughness={0.25} emissive="#a97a17" emissiveIntensity={0.4} />
      </mesh>
      <mesh position={[0, 1.38, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 0.16, 5]} />
        <meshStandardMaterial color="#8a8f9e" metalness={0.6} roughness={0.4} />
      </mesh>
      <group ref={propeller} position={[0, 1.5, 0]}>
        <mesh><boxGeometry args={[0.44, 0.02, 0.07]} /><meshStandardMaterial color="#f2d35c" /></mesh>
        <mesh rotation={[0, Math.PI / 2, 0]}><boxGeometry args={[0.44, 0.02, 0.07]} /><meshStandardMaterial color="#f2d35c" /></mesh>
      </group>
      <group position={[0.5, 0.36, 0.24]}>
        <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.13, 0.13, 0.05, 14]} /><meshStandardMaterial color="#a9712f" roughness={0.7} /></mesh>
        <mesh position={[0, 0.06, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.13, 0.13, 0.04, 14]} /><meshStandardMaterial color="#8f5a22" roughness={0.75} /></mesh>
        <mesh position={[0, 0.03, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.11, 0.11, 0.03, 14]} /><meshStandardMaterial color="#7a2f2a" roughness={0.6} /></mesh>
      </group>
      {waveArm}
    </>;
  }

  if (character.kind === 'tiger') {
    return <>
      <mesh position={[0, 0.56, 0]} castShadow>
        <capsuleGeometry args={[0.26, 0.4, 4, 10]} />
        <meshStandardMaterial color={character.primary} roughness={0.85} flatShading />
      </mesh>
      <mesh position={[0, 0.54, 0.2]} scale={[0.75, 0.8, 0.4]}>
        <sphereGeometry args={[0.24, 12, 10]} />
        <meshStandardMaterial color={character.secondary} roughness={0.85} flatShading />
      </mesh>
      <mesh position={[0, 0.62, 0.02]}>
        <cylinderGeometry args={[0.28, 0.3, 0.42, 12]} />
        <meshStandardMaterial color="#d94a4a" roughness={0.85} flatShading />
      </mesh>
      <mesh position={[0, 0.62, 0.26]}>
        <boxGeometry args={[0.1, 0.36, 0.02]} />
        <meshStandardMaterial color="#f8f4ea" roughness={0.9} />
      </mesh>
      {[-0.13, 0.13].map((x) => <mesh key={`stripe-${x}`} position={[x, 0.66, 0.22]} rotation={[0, 0, x > 0 ? -0.4 : 0.4]}>
        <boxGeometry args={[0.05, 0.16, 0.02]} />
        <meshStandardMaterial color="#3a2a1e" />
      </mesh>)}
      <mesh position={[0, 1.06, 0]} castShadow>
        <sphereGeometry args={[0.3, 16, 14]} />
        <meshStandardMaterial color="#f6c25c" roughness={0.8} flatShading />
      </mesh>
      {[-0.24, 0.24].map((x) => <group key={`ear-${x}`} position={[x, 1.3, -0.02]}>
        <mesh rotation={[0, 0, x > 0 ? -0.3 : 0.3]}>
          <sphereGeometry args={[0.11, 10, 8]} />
          <meshStandardMaterial color={character.primary} roughness={0.85} flatShading />
        </mesh>
        <mesh position={[0, 0, 0.05]} scale={[0.6, 0.6, 0.4]}>
          <sphereGeometry args={[0.08, 8, 6]} />
          <meshStandardMaterial color={character.secondary} />
        </mesh>
      </group>)}
      <Eyes y={1.1} z={0.28} spacing={0.1} size={0.035} />
      <mesh position={[0, 1.0, 0.29]}>
        <sphereGeometry args={[0.045, 8, 6]} />
        <meshStandardMaterial color="#2b1e1a" />
      </mesh>
      <mesh position={[0, 0.42, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.26, 0.04, 6, 18]} />
        <meshStandardMaterial color="#d94a4a" />
      </mesh>
      {waveArm}
    </>;
  }

  if (character.kind === 'detective') {
    return <>
      <mesh position={[0, 0.56, 0]} castShadow>
        <boxGeometry args={[0.5, 0.62, 0.34]} />
        <meshStandardMaterial color={character.primary} roughness={0.8} flatShading />
      </mesh>
      <mesh position={[0, 0.58, 0.18]}>
        <boxGeometry args={[0.3, 0.44, 0.04]} />
        <meshStandardMaterial color={character.secondary} roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.92, 0.19]}>
        <boxGeometry args={[0.24, 0.14, 0.06]} />
        <meshStandardMaterial color={character.accent} roughness={0.7} />
      </mesh>
      {[-0.1, 0.1].map((x) => <mesh key={`bow-${x}`} position={[x, 0.92, 0.21]} rotation={[0, 0, x > 0 ? 0.6 : -0.6]}>
        <coneGeometry args={[0.07, 0.14, 4]} />
        <meshStandardMaterial color="#c62828" roughness={0.7} flatShading />
      </mesh>)}
      <mesh position={[0, 1.3, 0]} castShadow>
        <sphereGeometry args={[0.29, 16, 14]} />
        <meshStandardMaterial color={SKIN} roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.4, -0.02]}>
        <sphereGeometry args={[0.31, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
        <meshStandardMaterial color="#1f1c28" roughness={0.8} flatShading />
      </mesh>
      <mesh position={[0.06, 1.66, -0.04]} rotation={[0.3, 0, 0.25]}>
        <cylinderGeometry args={[0.012, 0.012, 0.22, 5]} />
        <meshStandardMaterial color="#1f1c28" />
      </mesh>
      {[-0.12, 0.12].map((x) => <mesh key={`glass-${x}`} position={[x, 1.32, 0.27]}>
        <torusGeometry args={[0.085, 0.014, 6, 18]} />
        <meshStandardMaterial color="#e8eef8" metalness={0.6} roughness={0.25} />
      </mesh>)}
      <mesh position={[0, 1.32, 0.28]}>
        <boxGeometry args={[0.08, 0.012, 0.012]} />
        <meshStandardMaterial color="#c9d2e0" />
      </mesh>
      {waveArm}
    </>;
  }

  if (character.kind === 'bread') {
    return <>
      {[-0.13, 0.13].map((x) => <Limb key={`leg-${x}`} position={[x, 0.18, 0]} color={character.primary} length={0.18} radius={0.075} />)}
      <mesh position={[0, 0.56, 0]} castShadow scale={[1, 1.02, 0.92]}>
        <sphereGeometry args={[0.36, 16, 14]} />
        <meshStandardMaterial color={character.primary} roughness={0.82} flatShading />
      </mesh>
      <mesh position={[0, 0.62, 0.24]} scale={[0.62, 0.66, 0.4]}>
        <sphereGeometry args={[0.24, 12, 10]} />
        <meshStandardMaterial color={character.accent} roughness={0.8} flatShading />
      </mesh>
      <group position={[0, 0.66, -0.26]} rotation={[0.32, 0, 0]}>
        <mesh castShadow scale={[1, 1, 0.3]}>
          <sphereGeometry args={[0.34, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
          <meshStandardMaterial color={character.secondary} roughness={0.55} metalness={0.18} side={THREE.DoubleSide} flatShading />
        </mesh>
      </group>
      <mesh position={[0, 1.16, 0]} castShadow>
        <sphereGeometry args={[0.4, 18, 16]} />
        <meshStandardMaterial color="#f0c39a" roughness={0.72} flatShading />
      </mesh>
      <mesh position={[0, 1.22, 0.36]} scale={[0.6, 0.32, 0.3]}>
        <sphereGeometry args={[0.2, 12, 10]} />
        <meshStandardMaterial color="#e8735a" roughness={0.7} />
      </mesh>
      <Cheeks y={1.12} z={0.32} spacing={0.2} size={0.07} color="#e05a4a" />
      <Eyes y={1.24} z={0.37} spacing={0.13} size={0.05} />
      <mesh position={[0, 1.08, 0.37]} rotation={[0, 0, Math.PI]} scale={[0.6, 0.4, 0.4]}>
        <torusGeometry args={[0.1, 0.022, 6, 14, Math.PI]} />
        <meshStandardMaterial color="#8c3a2a" />
      </mesh>
      <mesh position={[0, 0.86, 0.02]}>
        <cylinderGeometry args={[0.34, 0.34, 0.06, 18]} />
        <meshStandardMaterial color="#f4e2b0" roughness={0.7} />
      </mesh>
      {waveArm}
    </>;
  }

  if (character.kind === 'slayer') {
    return <>
      {[-0.12, 0.12].map((x) => <Limb key={`leg-${x}`} position={[x, 0.2, 0]} color="#232a2c" length={0.24} radius={0.07} />)}
      <mesh position={[0, 0.6, 0]} castShadow>
        <boxGeometry args={[0.46, 0.56, 0.3]} />
        <meshStandardMaterial color={character.primary} roughness={0.86} flatShading />
      </mesh>
      {[[-0.16, 0.72], [0.16, 0.72], [0, 0.56], [-0.16, 0.42], [0.16, 0.42]].map(([x, y]) => <mesh key={`check-${x}-${y}`} position={[x, y, 0.16]}>
        <boxGeometry args={[0.14, 0.14, 0.02]} />
        <meshStandardMaterial color={character.secondary} roughness={0.9} />
      </mesh>)}
      <mesh position={[0, 0.6, 0.17]}>
        <boxGeometry args={[0.1, 0.5, 0.02]} />
        <meshStandardMaterial color="#f2efe6" roughness={0.9} />
      </mesh>
      <mesh position={[0.3, 0.66, -0.02]} rotation={[0.2, 0, -0.4]} castShadow>
        <cylinderGeometry args={[0.03, 0.03, 0.9, 8]} />
        <meshStandardMaterial color="#2c2f33" roughness={0.5} metalness={0.4} />
      </mesh>
      <mesh position={[0, 1.2, 0]} castShadow>
        <sphereGeometry args={[0.28, 16, 14]} />
        <meshStandardMaterial color={SKIN} roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.3, -0.02]}>
        <sphereGeometry args={[0.3, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
        <meshStandardMaterial color={character.accent} roughness={0.82} flatShading />
      </mesh>
      {[-0.14, 0, 0.14].map((x) => <mesh key={`bang-${x}`} position={[x, 1.36, 0.22]} rotation={[0.5, 0, 0]}>
        <coneGeometry args={[0.07, 0.2, 4]} />
        <meshStandardMaterial color={character.accent} roughness={0.82} flatShading />
      </mesh>)}
      <Eyes y={1.2} z={0.26} spacing={0.1} size={0.038} />
      <Cheeks y={1.12} z={0.25} spacing={0.15} size={0.045} color="#d97a63" />
      {[-0.29, 0.29].map((x) => <mesh key={`earring-${x}`} position={[x, 1.12, 0]} rotation={[0, 0, Math.PI / 4]}>
        <boxGeometry args={[0.09, 0.09, 0.02]} />
        <meshStandardMaterial color="#f2efe6" roughness={0.6} />
      </mesh>)}
      {waveArm}
    </>;
  }

  if (character.kind === 'student') {
    return <>
      {[-0.11, 0.11].map((x) => <group key={`leg-${x}`}>
        <Limb position={[x, 0.18, 0]} color="#f4f1e8" length={0.2} radius={0.06} />
        <mesh position={[x, 0.04, 0.02]}>
          <boxGeometry args={[0.13, 0.08, 0.2]} />
          <meshStandardMaterial color="#2f2a28" roughness={0.8} />
        </mesh>
      </group>)}
      <mesh position={[0, 0.46, 0]} castShadow>
        <coneGeometry args={[0.32, 0.34, 14, 1, true]} />
        <meshStandardMaterial color={character.secondary} roughness={0.85} side={THREE.DoubleSide} flatShading />
      </mesh>
      {Array.from({ length: 8 }, (_, index) => {
        const angle = (index / 8) * Math.PI * 2;
        return <mesh key={`pleat-${index}`} position={[Math.cos(angle) * 0.27, 0.44, Math.sin(angle) * 0.27]} rotation={[0, -angle, 0]}>
          <boxGeometry args={[0.03, 0.3, 0.02]} />
          <meshStandardMaterial color="#b32b2b" roughness={0.9} />
        </mesh>;
      })}
      <mesh position={[0, 0.78, 0]} castShadow>
        <capsuleGeometry args={[0.19, 0.24, 4, 10]} />
        <meshStandardMaterial color={character.primary} roughness={0.88} flatShading />
      </mesh>
      {[-0.11, 0.11].map((x) => <mesh key={`strap-${x}`} position={[x, 0.8, 0.18]}>
        <boxGeometry args={[0.05, 0.34, 0.02]} />
        <meshStandardMaterial color={character.secondary} roughness={0.88} />
      </mesh>)}
      <mesh position={[0, 0.78, 0.2]}>
        <boxGeometry args={[0.18, 0.12, 0.02]} />
        <meshStandardMaterial color="#fdfbf4" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.16, 0]} castShadow>
        <sphereGeometry args={[0.27, 16, 14]} />
        <meshStandardMaterial color={SKIN} roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.26, -0.02]}>
        <sphereGeometry args={[0.29, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
        <meshStandardMaterial color={character.accent} roughness={0.85} flatShading />
      </mesh>
      {[-0.18, -0.06, 0.06, 0.18].map((x) => <mesh key={`saw-${x}`} position={[x, 1.24, 0.22]} rotation={[0.4, 0, 0]}>
        <coneGeometry args={[0.055, 0.14, 4]} />
        <meshStandardMaterial color={character.accent} roughness={0.85} flatShading />
      </mesh>)}
      <Eyes y={1.14} z={0.25} spacing={0.1} size={0.036} />
      <mesh position={[0, 1.07, 0.26]}>
        <sphereGeometry args={[0.035, 8, 6]} />
        <meshStandardMaterial color="#c9776a" />
      </mesh>
      <Cheeks y={1.08} z={0.23} spacing={0.16} size={0.05} color="#ef8f86" />
      {waveArm}
    </>;
  }

  if (character.kind === 'forest') {
    return <>
      <mesh position={[0, 0.56, 0]} castShadow scale={[1, 0.96, 0.94]}>
        <sphereGeometry args={[0.5, 18, 16]} />
        <meshStandardMaterial color={character.primary} roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, 0.5, 0.28]} scale={[0.72, 0.78, 0.42]}>
        <sphereGeometry args={[0.36, 16, 14]} />
        <meshStandardMaterial color={character.secondary} roughness={0.92} flatShading />
      </mesh>
      {[-0.4, 0.4].map((x) => <mesh key={`stripe-${x}`} position={[x, 0.62, 0.2]} rotation={[0, 0, x > 0 ? -0.5 : 0.5]}>
        <boxGeometry args={[0.05, 0.2, 0.03]} />
        <meshStandardMaterial color="#8f8c84" roughness={0.9} />
      </mesh>)}
      <mesh position={[0, 1.12, 0]} castShadow>
        <sphereGeometry args={[0.34, 16, 14]} />
        <meshStandardMaterial color={character.primary} roughness={0.9} flatShading />
      </mesh>
      {[-0.2, 0.2].map((x) => <mesh key={`ear-${x}`} position={[x, 1.44, -0.02]} rotation={[0, 0, x > 0 ? -0.28 : 0.28]}>
        <coneGeometry args={[0.11, 0.24, 4]} />
        <meshStandardMaterial color={character.primary} roughness={0.9} flatShading />
      </mesh>)}
      <Eyes y={1.2} z={0.29} spacing={0.13} size={0.055} />
      <mesh position={[0, 1.1, 0.32]}>
        <sphereGeometry args={[0.05, 8, 6]} />
        <meshStandardMaterial color={INK} />
      </mesh>
      {[-1, 1].map((side) => <group key={`whisker-${side}`}>
        <mesh position={[side * 0.2, 1.12, 0.28]} rotation={[0, 0, side * 0.25]}>
          <cylinderGeometry args={[0.006, 0.006, 0.24, 4]} />
          <meshStandardMaterial color="#f2efe6" />
        </mesh>
        <mesh position={[side * 0.2, 1.05, 0.28]} rotation={[0, 0, side * 0.45]}>
          <cylinderGeometry args={[0.006, 0.006, 0.22, 4]} />
          <meshStandardMaterial color="#f2efe6" />
        </mesh>
      </group>)}
      <mesh position={[0.02, 1.5, 0.02]} rotation={[0.4, 0, 0.5]}>
        <coneGeometry args={[0.08, 0.24, 4]} />
        <meshStandardMaterial color={character.accent} roughness={0.8} flatShading />
      </mesh>
      <group ref={soot} position={[0.46, 0.2, 0.22]}>
        <mesh castShadow>
          <sphereGeometry args={[0.11, 10, 8]} />
          <meshStandardMaterial color="#22201f" roughness={0.95} />
        </mesh>
        <Eyes y={0.02} z={0.1} spacing={0.04} size={0.026} color="#f6f2e8" />
      </group>
      {waveArm}
    </>;
  }

  return <>
    {[-0.12, 0.12].map((x) => <group key={`leg-${x}`}>
      <Limb position={[x, 0.2, 0]} color={SKIN} length={0.22} radius={0.06} />
      <mesh position={[x, 0.06, 0.02]}>
        <boxGeometry args={[0.12, 0.12, 0.2]} />
        <meshStandardMaterial color="#f4f7ff" roughness={0.6} />
      </mesh>
    </group>)}
    <mesh position={[0, 0.46, 0]} castShadow>
      <coneGeometry args={[0.3, 0.32, 14, 1, true]} />
      <meshStandardMaterial color={character.secondary} roughness={0.8} side={THREE.DoubleSide} flatShading />
    </mesh>
    <mesh position={[0, 0.78, 0]} castShadow>
      <capsuleGeometry args={[0.19, 0.24, 4, 10]} />
      <meshStandardMaterial color={character.primary} roughness={0.75} flatShading />
    </mesh>
    <mesh position={[0, 0.9, 0.16]} scale={[1, 0.6, 0.6]}>
      <sphereGeometry args={[0.17, 12, 10]} />
      <meshStandardMaterial color={character.secondary} roughness={0.7} flatShading />
    </mesh>
    {[-0.08, 0.08].map((x) => <mesh key={`bow-${x}`} position={[x, 0.9, 0.24]} rotation={[0, 0, x > 0 ? 0.7 : -0.7]}>
      <coneGeometry args={[0.07, 0.14, 4]} />
      <meshStandardMaterial color="#d93a3a" roughness={0.7} flatShading />
    </mesh>)}
    <mesh position={[0, 1.18, 0]} castShadow>
      <sphereGeometry args={[0.27, 16, 14]} />
      <meshStandardMaterial color={SKIN} roughness={0.78} />
    </mesh>
    <mesh position={[0, 1.28, -0.02]}>
      <sphereGeometry args={[0.29, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
      <meshStandardMaterial color={character.accent} roughness={0.62} metalness={0.2} flatShading />
    </mesh>
    {[-0.3, 0.3].map((x) => <group key={`tail-${x}`} position={[x, 1.2, -0.06]}>
      <mesh rotation={[0, 0, x > 0 ? -0.5 : 0.5]} castShadow>
        <capsuleGeometry args={[0.09, 0.5, 4, 8]} />
        <meshStandardMaterial color={character.accent} roughness={0.62} metalness={0.2} flatShading />
      </mesh>
      <mesh position={[x * 0.5, -0.3, 0]}>
        <sphereGeometry args={[0.11, 10, 8]} />
        <meshStandardMaterial color={character.accent} roughness={0.62} metalness={0.2} flatShading />
      </mesh>
    </group>)}
    <mesh position={[0, 1.36, 0.08]} rotation={[0.12, 0, 0]}>
      <torusGeometry args={[0.26, 0.045, 6, 20, Math.PI * 1.1]} />
      <meshStandardMaterial color="#d93a3a" roughness={0.7} />
    </mesh>
    {[-0.14, 0, 0.14].map((x) => <mesh key={`band-${x}`} position={[x, 1.36, 0.3]}>
      <boxGeometry args={[0.06, 0.08, 0.03]} />
      <meshStandardMaterial color="#fff7fb" roughness={0.6} />
    </mesh>)}
    <mesh position={[0, 1.34, 0.26]} rotation={[0, 0, -0.5]}>
      <torusGeometry args={[0.07, 0.018, 6, 12, Math.PI * 1.4]} />
      <meshStandardMaterial color="#f2d35c" metalness={0.7} roughness={0.25} emissive="#a97a17" emissiveIntensity={0.6} />
    </mesh>
    <Eyes y={1.2} z={0.25} spacing={0.1} size={0.036} color="#2b3fa8" />
    <mesh position={[0, 1.11, 0.26]} rotation={[0, 0, Math.PI]} scale={[0.5, 0.4, 0.4]}>
      <torusGeometry args={[0.07, 0.016, 6, 12, Math.PI]} />
      <meshStandardMaterial color="#c9526a" />
    </mesh>
    {waveArm}
  </>;
}

function EasterEggNpc({ character, slot, groundY, near, distanceFactor }: {
  character: EasterEggCharacter;
  slot: EasterEggSlot;
  groundY: number;
  near: boolean;
  distanceFactor: number;
}) {
  const { locale } = useI18n();
  const group = useRef<THREE.Group>(null);
  const halo = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    if (group.current) group.current.position.y = groundY + Math.sin(time * 1.8 + slot.x) * 0.025;
    if (halo.current) {
      const material = halo.current.material as THREE.MeshBasicMaterial;
      material.opacity = 0.28 + Math.sin(time * 2.2 + slot.z) * 0.12;
    }
  });
  return <group ref={group} position={[slot.x, groundY, slot.z]}>
    <mesh ref={halo} position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.52, 0.72, 28]} />
      <meshBasicMaterial color={character.accent} transparent opacity={0.3} depthWrite={false} toneMapped={false} />
    </mesh>
    <EasterEggFigure character={character} wave={near} />
    {near && <NpcSpeechBubble tone="easter" distanceFactor={distanceFactor}>
      <span className="mr-1">{character.emoji}</span>{locale === 'en' ? easterEggEn[character.id]?.line ?? character.line : character.line}
    </NpcSpeechBubble>}
  </group>;
}

/**
 * 每座島嶼登島時隨機抽 1～2 位致敬角色，站在步道或景點旁。
 * 走近 2.4 公尺內會亮起對話氣泡，並把台詞送到 HUD。
 */
export default function EasterEggCast({
  islandId,
  slots,
  player,
  groundY = 0,
  groundHeight,
  onNpcMessage,
  bubbleDistance = 2.4,
  distanceFactor = 12,
}: {
  islandId: string;
  slots: EasterEggSlot[];
  player: React.MutableRefObject<THREE.Vector3>;
  groundY?: number;
  /** 斜坡島嶼用：依角色所在座標取得實際站立高度。 */
  groundHeight?: (x: number, z: number) => number;
  onNpcMessage?: (message: string) => void;
  bubbleDistance?: number;
  distanceFactor?: number;
}) {
  const cast = useMemo(() => pickIslandEasterEggs(islandId), [islandId]);
  const [nearId, setNearId] = useState<string | null>(null);
  const nearRef = useRef<string | null>(null);

  useFrame(() => {
    let nearestId: string | null = null;
    let nearestLine = '';
    let nearestDistance = Infinity;
    for (let index = 0; index < cast.length; index += 1) {
      const slot = slots[index % slots.length];
      if (!slot) continue;
      const distance = Math.hypot(player.current.x - slot.x, player.current.z - slot.z);
      if (distance < bubbleDistance && distance < nearestDistance) {
        nearestId = cast[index].id;
        nearestLine = cast[index].line;
        nearestDistance = distance;
      }
    }
    if (nearestId !== nearRef.current) {
      nearRef.current = nearestId;
      setNearId(nearestId);
      if (nearestId) onNpcMessage?.(nearestLine);
    }
  });

  if (!slots.length) return null;

  return <>{cast.map((character, index) => {
    const slot = slots[index % slots.length];
    return <EasterEggNpc
      key={`${islandId}-${character.id}`}
      character={character}
      slot={slot}
      groundY={groundHeight ? groundHeight(slot.x, slot.z) : groundY}
      near={nearId === character.id}
      distanceFactor={distanceFactor}
    />;
  })}</>;
}

/** 學習島：優先在景點旁安排站位，不足時補上入口廣場兩側 */
export function easterEggSlotsForIsland(island: Island, scale = 1): EasterEggSlot[] {
  const radius = island.radius ?? 3.5;
  const limit = radius * 0.82;
  const clamp = (x: number, z: number) => {
    const distance = Math.hypot(x, z);
    if (distance <= limit || distance === 0) return { x, z };
    return { x: (x / distance) * limit, z: (z / distance) * limit };
  };
  const slots: EasterEggSlot[] = island.spots.slice(0, 3).map((spot) => clamp(spot.offset[0] * 1.2, spot.offset[1] * 1.2));
  slots.push(clamp(radius * 0.62, radius * 0.52));
  slots.push(clamp(-radius * 0.62, radius * 0.52));
  return slots.map((slot) => ({ x: slot.x * scale, z: slot.z * scale }));
}

'use client';

/**
 * 8 位「致敬」彩蛋角色的幾何造型（不含對話氣泡與站位）。
 *
 * 只以經典幾何配色與特徵致敬，不使用任何正版名稱與圖像。
 * 站位一律由 `features/world/engine/npcSafeSpawn` 依當下地形動態算出。
 */
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { EasterEggCharacter } from '../../../data/easterEggNpcs';
import { Cheeks, Eyes, INK, Limb, SKIN, WaveArm, type FigureProps } from './figureKit';

/** 藍白圓潤的貓型旅人：紅項圈金鈴鐺與迷你竹蜻蜓。 */
export function CatFigure({ character, wave }: FigureProps) {
  const propeller = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (propeller.current) propeller.current.rotation.y = clock.elapsedTime * 9;
  });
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
    <WaveArm color={character.primary} wave={wave} />
  </>;
}

/** 黃紅條紋元氣小老虎：紅白上衣與圓滾滾的大肚子。 */
export function TigerFigure({ character, wave }: FigureProps) {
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
    <WaveArm color={character.primary} wave={wave} />
  </>;
}

/** 森林灰白大肚皮精靈：頭頂小綠葉與小黑炭球跟班。 */
export function ForestFigure({ character, wave }: FigureProps) {
  const soot = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (soot.current) soot.current.position.y = 0.2 + Math.sin(clock.elapsedTime * 2.6) * 0.06;
  });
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
    <WaveArm color={character.primary} wave={wave} />
  </>;
}

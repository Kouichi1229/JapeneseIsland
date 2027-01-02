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

/** 藍西裝紅領結眼鏡小偵探：黑髮呆毛與圓框眼鏡。 */
export function DetectiveFigure({ character, wave }: FigureProps) {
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
    <WaveArm color={character.primary} wave={wave} />
  </>;
}

/** 紅衣金黃披風紅臉頰圓麵包：飄逸金黃色小披風。 */
export function BreadFigure({ character, wave }: FigureProps) {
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
    <WaveArm color={character.primary} wave={wave} />
  </>;
}

/** 綠黑市松格紋羽織劍士：黑紅碎髮與方形耳飾。 */
export function SlayerFigure({ character, wave }: FigureProps) {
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
    <WaveArm color={character.primary} wave={wave} />
  </>;
}

/** 藍衣白圍裙橘髮學生：鋸齒短劉海與紅色百褶吊帶裙。 */
export function StudentFigure({ character, wave }: FigureProps) {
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
    <WaveArm color={character.primary} wave={wave} />
  </>;
}

/** 紅白波浪髮帶水手服月光戰士：金髮雙馬尾與金色新月。 */
export function MoonFigure({ character, wave }: FigureProps) {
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
  <WaveArm color={character.primary} wave={wave} />
</>;
}

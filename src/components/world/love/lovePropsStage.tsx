'use client';

import { useMemo } from 'react';
import * as THREE from 'three';
import { StringLights } from './lovePropsCore';
import { GlowOrb, LOVE_GEO, LoveInstanced, loveGlowMaterial, loveStandardMaterial, type LoveInstance } from './loveInstancing';

type Vec3 = [number, number, number];

export function StarStage({ position, night = false }: { position: Vec3; night?: boolean }) {
  const plankPositions = useMemo(() => Array.from({ length: 9 }, (_, index) => -0.5 + index / 8), []);
  const planks = useMemo((): LoveInstance[] => plankPositions.map((t, index) => ({
    position: [Math.sin(t * Math.PI) * 5.4, 0.4, Math.cos(t * Math.PI) * 5.4],
    rotation: [0, t * Math.PI, 0],
    scale: [0.6, 0.06, 1.0],
    color: index % 2 ? '#b98559' : '#a9744f',
  })), [plankPositions]);
  return <group position={position}>
    {/* 半圓朝 +Z 觀眾側（thetaStart = -π/2）；半徑與表面高度必須對齊
        data/love/island.ts 的 LOVE_STAGE_STEP（頂面 0.74）與 LOVE_STAGE_PLATFORM（頂面 0.87）。 */}
    <mesh position={[0, 0.08, 0]} receiveShadow><cylinderGeometry args={[7.2, 7.4, 0.32, 32, 1, false, -Math.PI / 2, Math.PI]} /><meshStandardMaterial color="#c99a6a" roughness={0.9} /></mesh>
    <mesh position={[0, 0.28, 0]} receiveShadow><cylinderGeometry args={[6.4, 6.6, 0.18, 32, 1, false, -Math.PI / 2, Math.PI]} /><meshStandardMaterial color={night ? '#9a6f58' : '#d8b08c'} roughness={0.85} /></mesh>
    <LoveInstanced geometry={LOVE_GEO.box} material={loveStandardMaterial('#ffffff', { vertexColors: true, roughness: 0.9 })} instances={planks} />
    {[-6.8, 6.8].map((x) => <mesh key={x} position={[x, 2.0, -0.6]} castShadow><cylinderGeometry args={[0.1, 0.12, 3.8, 8]} /><meshStandardMaterial color="#4a3f46" roughness={0.8} /></mesh>)}
    <mesh position={[0, 3.8, -0.6]}><boxGeometry args={[13.8, 0.16, 0.2]} /><meshStandardMaterial color="#4a3f46" roughness={0.8} /></mesh>
    <mesh position={[0, 2.5, -1.3]}><boxGeometry args={[12.4, 2.2, 0.12]} /><meshStandardMaterial color={night ? '#1f2436' : '#3f4658'} roughness={0.85} /></mesh>
    <StringLights from={[-6.4, 3.4, -1.0]} to={[6.4, 3.4, -1.0]} count={13} night={night} sag={0.5} />
    <StringLights from={[-6.0, 2.9, -0.9]} to={[6.0, 2.9, -0.9]} count={11} night={night} sag={0.35} />
    <group position={[-0.85, 0.5, 2.0]} rotation={[0, 0.25, 0]}>
      <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.32, 0.38, 0.06, 12]} /><meshStandardMaterial color="#3a3138" roughness={0.8} /></mesh>
      <mesh position={[0, 0.72, 0]}><cylinderGeometry args={[0.035, 0.045, 1.4, 6]} /><meshStandardMaterial color="#2f2a33" roughness={0.7} /></mesh>
      <mesh position={[0, 1.46, 0]}><sphereGeometry args={[0.09, 8, 6]} /><meshStandardMaterial color="#c9c2d8" metalness={0.5} roughness={0.3} /></mesh>
    </group>
    {[-4.2, 4.2].map((x) => <group key={x} position={[x, 0.5, 1.8]}>
      <mesh position={[0, 0.8, 0]} castShadow><boxGeometry args={[0.8, 1.5, 0.7]} /><meshStandardMaterial color="#2f2a33" roughness={0.85} /></mesh>
      {[-0.22, 0.22].map((offset) => <mesh key={offset} position={[offset, 0.75, 0.36]}><cylinderGeometry args={[0.16, 0.16, 0.04, 12]} /><meshStandardMaterial color={night ? '#ffd79a' : '#6b5a6a'} emissive={night ? '#ffb066' : '#000000'} emissiveIntensity={night ? 0.4 : 0} /></mesh>)}
    </group>)}
    <group position={[2.4, 0.5, 2.0]} rotation={[0, -0.3, 0.12]}>
      <mesh position={[0, 0.7, 0]}><cylinderGeometry args={[0.04, 0.05, 1.4, 5]} /><meshStandardMaterial color="#6b4634" roughness={0.9} /></mesh>
      <mesh position={[0, 0.15, 0]} rotation={[0, 0, 1.2]}><boxGeometry args={[0.1, 0.9, 0.06]} /><meshStandardMaterial color="#3a2f28" roughness={0.8} /></mesh>
    </group>
    {/* 舞台燈改為純視覺光暈球，不再建立 PointLight，避免手機每幀多算兩盞動態光源。 */}
    {night && <GlowOrb position={[0, 3.0, 1.2]} color="#a9c6ff" size={0.9} opacity={0.26} />}
    {night && <GlowOrb position={[0, 1.0, 3.0]} color="#ffbf72" size={0.7} opacity={0.3} />}
  </group>;
}

export function AudienceBenches({ position, night = false }: { position: Vec3; night?: boolean }) {
  return <group position={position}>
    {[0, 1, 2].map((tier) => {
      const z = tier * 2.6;
      const y = tier * 0.42;
      return <group key={tier} position={[0, y, z]}>
        <mesh position={[0, 0.22, 0]} castShadow><boxGeometry args={[13 - tier * 1.2, 0.42, 1.1]} /><meshStandardMaterial color={tier % 2 ? '#a9744f' : '#b98559'} roughness={0.9} /></mesh>
        {[-5.4, -2.7, 0, 2.7, 5.4].map((x) => <mesh key={x} position={[x, 0.62, -0.45]} castShadow><boxGeometry args={[0.1, 0.5, 0.1]} /><meshStandardMaterial color="#7b4f35" roughness={0.9} /></mesh>)}
      </group>;
    })}
  </group>;
}

export function BayWater({ night = false }: { night?: boolean }) {
  const rings = useMemo((): LoveInstance[] => Array.from({ length: 7 }, (_, index) => ({
    position: [22 + (index % 3) * 9, -0.36, -46 - Math.floor(index / 3) * 3.2],
    rotation: [-Math.PI / 2, 0, 0],
    scale: 0.8 + (index % 4) * 0.25,
  })), []);
  return <group>
    <mesh position={[40, -0.4, -50]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[52, 22]} /><meshStandardMaterial color={night ? '#1d3458' : '#8fc6d6'} emissive={night ? '#14284a' : '#1d4d60'} emissiveIntensity={night ? 0.5 : 0.1} roughness={0.2} metalness={0.15} /></mesh>
    <LoveInstanced
      geometry={LOVE_GEO.ring}
      material={loveGlowMaterial(night ? '#9fc2f0' : '#e8f6fb', 0.45)}
      instances={rings}
    />
  </group>;
}

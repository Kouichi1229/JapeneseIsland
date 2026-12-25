'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { StringLights } from './lovePropsCore';
import { GlowOrb, LOVE_GEO, LoveInstanced, loveGlowMaterial, loveStandardMaterial, type LoveInstance } from './loveInstancing';

type Vec3 = [number, number, number];

/** 舞台半徑需與 data/love/island.ts 的 LOVE_STAGE_PLATFORM 一致。 */
export const STAGE_PLATFORM_RADIUS = 6.4;
/** 沿舞台弧形邊緣排列的節奏律動地燈數量（全部 emissive，不新增動態光源）。 */
export const STAGE_RIM_LIGHT_COUNT = 11;

const NEON_VIOLET = '#8f7be8';
const NEON_MAGENTA = '#ff9de2';

/** 律動地燈的弧形座標：只鋪觀眾側 +Z 半圓，與木台邊緣對齊。 */
export function stageRimLightPositions(radius = STAGE_PLATFORM_RADIUS + 0.45): Vec3[] {
  return Array.from({ length: STAGE_RIM_LIGHT_COUNT }, (_, index) => {
    const angle = -Math.PI / 2 + (index / (STAGE_RIM_LIGHT_COUNT - 1)) * Math.PI;
    return [Math.cos(angle) * radius, 0.5, Math.sin(angle) * radius];
  });
}

/**
 * 舞臺弧形邊緣的節奏律動地燈：以縮放與上下浮動模擬燈光跟拍，
 * 材質是模組層級快取的 emissive 材質，不動態建立光源也不每幀改材質。
 */
function StageRimLights({ night, live }: { night: boolean; live: boolean }) {
  const positions = useMemo(() => stageRimLightPositions(), []);
  const bulbs = useRef<(THREE.Mesh | null)[]>([]);
  const material = loveStandardMaterial(night ? '#f3d7ff' : '#e6d9f6', {
    emissive: night ? NEON_VIOLET : '#c9b6ff',
    emissiveIntensity: night ? 1.35 : 0.55,
    roughness: 0.35,
  });
  useFrame(({ clock }) => {
    const beat = clock.elapsedTime * (live ? 5.4 : 1.6);
    bulbs.current.forEach((mesh, index) => {
      if (!mesh) return;
      const pulse = Math.sin(beat + index * 0.55) * 0.5 + 0.5;
      const scale = 0.72 + pulse * (live ? 0.85 : 0.32);
      mesh.scale.setScalar(scale);
      mesh.position.y = 0.56 + pulse * (live ? 0.16 : 0.05);
    });
  });
  return <group>
    {positions.map((position, index) => <mesh
      key={index}
      ref={(node) => { bulbs.current[index] = node; }}
      position={position}
      material={material}
      dispose={null}
    >
      <sphereGeometry args={[0.16, 10, 8]} />
    </mesh>)}
  </group>;
}

/** 舞臺後方的紫羅蘭星光霓虹拱門燈架：半圓燈管＋立柱，全為 emissive 材質。 */
function NeonArch({ night, live }: { night: boolean; live: boolean }) {
  const archMaterial = loveStandardMaterial(NEON_VIOLET, {
    emissive: NEON_VIOLET,
    emissiveIntensity: night ? 1.5 : 0.7,
    roughness: 0.3,
    metalness: 0.2,
  });
  const frameMaterial = loveStandardMaterial('#3a3350', { roughness: 0.75, metalness: 0.25 });
  return <group position={[0, 0.5, -1.9]}>
    <mesh position={[0, 2.6, 0]} material={archMaterial} dispose={null}>
      <torusGeometry args={[5.1, 0.09, 8, 32, Math.PI]} />
    </mesh>
    <mesh position={[0, 2.35, -0.12]} material={frameMaterial}>
      <torusGeometry args={[5.35, 0.05, 6, 28, Math.PI]} />
    </mesh>
    {[-5.1, 5.1].map((x) => <mesh key={x} position={[x, 1.3, 0]} material={archMaterial} dispose={null}>
      <cylinderGeometry args={[0.09, 0.11, 2.6, 8]} />
    </mesh>)}
    {[-5.1, 0, 5.1].map((x, index) => <GlowOrb
      key={x}
      position={[x, index === 1 ? 7.7 : 2.6, 0]}
      color={index === 1 ? NEON_MAGENTA : NEON_VIOLET}
      size={live ? 0.5 : 0.34}
      opacity={night ? 0.34 : 0.2}
    />)}
  </group>;
}

/** 舞臺左右兩側的雙層音箱堆疊：下層低音、上層高音，網罩在夜色中自發光。 */
function SpeakerStack({ position, night, live }: { position: Vec3; night: boolean; live: boolean }) {
  const cabinet = loveStandardMaterial('#241f2e', { roughness: 0.82 });
  const cone = loveStandardMaterial(night ? '#4b3f6b' : '#6b5a6a', {
    emissive: night ? '#9d7bff' : '#000000',
    emissiveIntensity: night ? (live ? 0.95 : 0.5) : 0,
    roughness: 0.5,
  });
  return <group position={position}>
    <mesh position={[0, 0.75, 0]} castShadow material={cabinet}>
      <boxGeometry args={[1.0, 1.5, 0.82]} />
    </mesh>
    <mesh position={[0, 1.85, 0]} castShadow material={cabinet}>
      <boxGeometry args={[0.82, 0.7, 0.7]} />
    </mesh>
    {[0.44, 1.06].map((y) => <mesh key={y} position={[0, y, 0.42]} material={cone} dispose={null}>
      <cylinderGeometry args={[0.24, 0.24, 0.05, 14]} />
    </mesh>)}
    <mesh position={[0, 1.85, 0.36]} material={cone} dispose={null}>
      <cylinderGeometry args={[0.17, 0.17, 0.05, 12]} />
    </mesh>
    <mesh position={[0, 2.22, 0]} material={cabinet}>
      <boxGeometry args={[0.86, 0.06, 0.74]} />
    </mesh>
  </group>;
}

/** 立式搖滾麥克風架：底座、可調斜桿與自發光麥克風頭。 */
function RockMicStand({ night, live }: { night: boolean; live: boolean }) {
  const metal = loveStandardMaterial('#2f2a33', { roughness: 0.6, metalness: 0.35 });
  const head = loveStandardMaterial(night ? '#f6e7ff' : '#c9c2d8', {
    emissive: night ? NEON_MAGENTA : '#000000',
    emissiveIntensity: night ? (live ? 1.3 : 0.6) : 0,
    roughness: 0.3,
    metalness: 0.4,
  });
  return <group position={[-0.85, 0.5, 2.0]} rotation={[0, 0.25, 0]}>
    <mesh position={[0, 0.02, 0]} material={metal}><cylinderGeometry args={[0.32, 0.38, 0.06, 12]} /></mesh>
    <mesh position={[0, 0.72, 0]} material={metal}><cylinderGeometry args={[0.035, 0.045, 1.4, 6]} /></mesh>
    <mesh position={[0, 1.46, 0]} material={head} dispose={null}><sphereGeometry args={[0.09, 10, 8]} /></mesh>
    {/* 斜向收音桿，讓歌姬可以靠上麥克風演唱。 */}
    <mesh position={[0.12, 1.4, 0.06]} rotation={[0, 0, -0.5]} material={metal}>
      <cylinderGeometry args={[0.028, 0.032, 0.34, 6]} />
    </mesh>
    {night && <GlowOrb position={[0, 1.46, 0]} color={NEON_MAGENTA} size={0.24} opacity={0.32} />}
  </group>;
}

export function StarStage({ position, night = false, live = false }: { position: Vec3; night?: boolean; live?: boolean }) {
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
    {/* 兩排串燈的兩端都綁在舞台兩側的實體立柱（x=±6.8, z=-0.6）上，不再浮空。 */}
    <StringLights from={[-6.8, 3.55, -0.6]} to={[6.8, 3.55, -0.6]} count={13} night={night} sag={0.5} />
    <StringLights from={[-6.8, 2.95, -0.6]} to={[6.8, 2.95, -0.6]} count={11} night={night} sag={0.35} />

    {/* Live 演唱硬體：紫羅蘭霓虹拱門、立式麥克風架、雙層音箱與弧形律動地燈。 */}
    <NeonArch night={night} live={live} />
    <RockMicStand night={night} live={live} />
    <SpeakerStack position={[-4.6, 0.5, 1.2]} night={night} live={live} />
    <SpeakerStack position={[4.6, 0.5, 1.2]} night={night} live={live} />
    <StageRimLights night={night} live={live} />

    <group position={[2.4, 0.5, 2.0]} rotation={[0, -0.3, 0.12]}>
      <mesh position={[0, 0.7, 0]}><cylinderGeometry args={[0.04, 0.05, 1.4, 5]} /><meshStandardMaterial color="#6b4634" roughness={0.9} /></mesh>
      <mesh position={[0, 0.15, 0]} rotation={[0, 0, 1.2]}><boxGeometry args={[0.1, 0.9, 0.06]} /><meshStandardMaterial color="#3a2f28" roughness={0.8} /></mesh>
    </group>
    {/* 舞台燈改為純視覺光暈球，不再建立 PointLight，避免手機每幀多算兩盞動態光源。 */}
    {night && <GlowOrb position={[0, 3.0, 1.2]} color="#a9c6ff" size={live ? 1.15 : 0.9} opacity={0.26} />}
    {night && <GlowOrb position={[0, 1.0, 3.0]} color="#ffbf72" size={0.7} opacity={0.3} />}
    {live && <GlowOrb position={[0, 2.2, -1.4]} color={NEON_VIOLET} size={1.35} opacity={0.22} />}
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

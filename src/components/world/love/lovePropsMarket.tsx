'use client';

import { useMemo } from 'react';
import * as THREE from 'three';
import { LOVE_CANAL_LAYERS } from '../../../data/love/island';
import { Lantern } from './lovePropsCore';
import { WoodenLanternPost } from './loveLanternPosts';

type Vec3 = [number, number, number];
type StallVariant = 'takoyaki' | 'goldfish' | 'apple' | 'glass';

const STALL_THEME: Record<StallVariant, { roof: string; banner: string; ware: string }> = {
  takoyaki: { roof: '#b8564f', banner: '#ffe1b8', ware: '#c98a4a' },
  goldfish: { roof: '#4f7fa8', banner: '#d9ecf7', ware: '#e46a6a' },
  apple: { roof: '#c8474f', banner: '#ffd6de', ware: '#d8434d' },
  glass: { roof: '#8a6aa8', banner: '#e9d8f0', ware: '#a8d8e8' },
};

export function YataiStall({ position, rotation = 0, variant, night = false }: {
  position: Vec3; rotation?: number; variant: StallVariant; night?: boolean;
}) {
  const theme = STALL_THEME[variant];
  return <group position={position} rotation={[0, rotation, 0]}>
    <mesh position={[0, 0.72, 0]} castShadow><boxGeometry args={[3.0, 1.4, 1.7]} /><meshStandardMaterial color="#a9744f" roughness={0.9} /></mesh>
    <mesh position={[0, 1.47, 0]} castShadow><boxGeometry args={[3.3, 0.12, 2.0]} /><meshStandardMaterial color="#d9b98e" roughness={0.9} /></mesh>
    <mesh position={[0, 1.2, 0.9]}><boxGeometry args={[2.8, 0.5, 0.08]} /><meshStandardMaterial color={theme.banner} emissive={night ? '#ffcf8a' : '#000000'} emissiveIntensity={night ? 0.2 : 0} roughness={0.9} /></mesh>
    {[-1.45, 1.45].map((x) => <mesh key={x} position={[x, 1.95, 0]} castShadow><cylinderGeometry args={[0.07, 0.08, 2.1, 7]} /><meshStandardMaterial color="#6b4634" roughness={0.9} /></mesh>)}
    <mesh position={[0, 2.95, 0]} rotation={[0, 0, 0.03]} castShadow><boxGeometry args={[3.8, 0.14, 2.3]} /><meshStandardMaterial color={theme.roof} roughness={0.85} /></mesh>
    <mesh position={[0, 3.08, 0]} rotation={[0, 0, 0.03]}><boxGeometry args={[3.9, 0.08, 2.36]} /><meshStandardMaterial color={night ? '#e8d7c0' : '#fff3e2'} roughness={0.8} /></mesh>
    {/* 屋簷木椽與暖簾 */}
    {[-1.5, -0.5, 0.5, 1.5].map((x) => (
      <mesh key={`rafter-${x}`} position={[x, 2.86, 0.95]} rotation={[0.1, 0, 0]}>
        <boxGeometry args={[0.1, 0.08, 0.45]} />
        <meshStandardMaterial color="#6b4634" roughness={0.9} />
      </mesh>
    ))}
    {[-1.05, -0.35, 0.35, 1.05].map((x) => (
      <mesh key={`noren-${x}`} position={[x, 2.52, 0.88]}>
        <boxGeometry args={[0.56, 0.38, 0.04]} />
        <meshStandardMaterial color={theme.banner} roughness={0.88} />
      </mesh>
    ))}
    {/* 屋簷垂掛燈籠與吊繩 */}
    {[-1.3, -0.45, 0.45, 1.3].map((x) => <group key={`eave-${x}`}>
      <mesh position={[x, 2.72, 1.08]}><cylinderGeometry args={[0.015, 0.015, 0.28, 4]} /><meshStandardMaterial color="#4a382c" roughness={0.9} /></mesh>
      <Lantern position={[x, 2.2, 1.08]} night={night} color={variant === 'glass' ? '#e8d7f0' : '#d9544f'} scale={0.58} />
    </group>)}
    {variant === 'takoyaki' && <>
      <mesh position={[0, 1.57, 0.15]}><boxGeometry args={[1.5, 0.12, 0.9]} /><meshStandardMaterial color="#3a3138" roughness={0.8} /></mesh>
      {Array.from({ length: 8 }, (_, index) => <mesh key={index} position={[-0.5 + (index % 4) * 0.34, 1.66, -0.1 + Math.floor(index / 4) * 0.34]}><sphereGeometry args={[0.1, 8, 6]} /><meshStandardMaterial color={theme.ware} roughness={0.8} /></mesh>)}
    </>}
    {variant === 'goldfish' && <>
      <mesh position={[0, 1.6, 0.15]}><boxGeometry args={[1.8, 0.34, 0.9]} /><meshStandardMaterial color="#bfe3ef" transparent opacity={0.6} roughness={0.15} /></mesh>
      {[-0.5, 0, 0.5].map((x, index) => <mesh key={x} position={[x, 1.62, 0.15]} scale={[0.9, 0.5, 0.4]}><sphereGeometry args={[0.14, 8, 6]} /><meshStandardMaterial color={index === 1 ? '#f2b05c' : theme.ware} emissive="#ff8a5c" emissiveIntensity={0.2} /></mesh>)}
    </>}
    {variant === 'apple' && <>
      {[-0.55, 0, 0.55].map((x, index) => <group key={x} position={[x, 1.72, 0.2]}>
        <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.025, 0.025, 0.5, 5]} /><meshStandardMaterial color="#e8d7c0" /></mesh>
        <mesh position={[0, 0.52, 0]}><sphereGeometry args={[0.16, 10, 8]} /><meshStandardMaterial color={index === 1 ? '#f2c04a' : theme.ware} roughness={0.4} /></mesh>
      </group>)}
    </>}
    {variant === 'glass' && <>
      {[-0.6, -0.2, 0.2, 0.6].map((x, index) => <mesh key={x} position={[x, 2.0 - (index % 2) * 0.12, 0.3]} rotation={[0, 0, index % 2 ? 0.1 : -0.1]}><cylinderGeometry args={[0.11, 0.08, 0.32, 8]} /><meshStandardMaterial color={['#cfe8f2', '#f7c6d6', '#e9d8f0', '#c9f0d8'][index]} transparent opacity={0.8} roughness={0.1} metalness={0.1} emissive={night ? '#bfe8ff' : '#000000'} emissiveIntensity={night ? 0.8 : 0} /></mesh>)}
    </>}
  </group>;
}

export function BookstoreTownhouse({ position, rotation = 0, night = false }: {
  position: Vec3; rotation?: number; night?: boolean;
}) {
  return <group position={position} rotation={[0, rotation, 0]}>
    <mesh position={[0, 2.0, 0]} castShadow><boxGeometry args={[5.0, 4.0, 3.4]} /><meshStandardMaterial color={night ? '#cdbba6' : '#f0ddc2'} roughness={0.92} /></mesh>
    <mesh position={[0, 4.25, 0]} rotation={[0, Math.PI / 4, 0]} castShadow><boxGeometry args={[4.4, 0.5, 4.4]} /><meshStandardMaterial color={night ? '#3a3a50' : '#5a5560'} roughness={0.9} /></mesh>
    <mesh position={[0, 1.25, 1.75]}><boxGeometry args={[3.2, 1.9, 0.1]} /><meshStandardMaterial color={night ? '#4a3f56' : '#8a5a3c'} roughness={0.9} /></mesh>
    <mesh position={[0, 3.2, 1.78]}><boxGeometry args={[4.4, 0.9, 0.12]} /><meshStandardMaterial color={night ? '#3b3550' : '#7b4f35'} roughness={0.9} /></mesh>
    {[-1.3, 0, 1.3].map((x) => <mesh key={x} position={[x, 3.2, 1.86]}><boxGeometry args={[0.9, 0.55, 0.04]} /><meshStandardMaterial color={night ? '#ffd79a' : '#d9eef2'} emissive={night ? '#ffb066' : '#000000'} emissiveIntensity={night ? 0.55 : 0} roughness={0.3} /></mesh>)}
    {[-1.9, 1.9].map((x) => <group key={x}>
      <mesh position={[x, 0.5, 1.9]}><boxGeometry args={[1.3, 1.0, 0.08]} /><meshStandardMaterial color={night ? '#2f2a3a' : '#6b4a3a'} roughness={0.9} /></mesh>
      {[0.35, 0.65, 0.95].map((y) => <mesh key={y} position={[x, y, 1.95]}><boxGeometry args={[1.1, 0.06, 0.05]} /><meshStandardMaterial color="#b98559" roughness={0.9} /></mesh>)}
    </group>)}
    <mesh position={[0, 4.85, 0]}><boxGeometry args={[3.2, 0.5, 0.12]} /><meshStandardMaterial color={night ? '#ffe3b0' : '#f6ead7'} emissive={night ? '#ffbf72' : '#000000'} emissiveIntensity={night ? 0.5 : 0} /></mesh>
  </group>;
}

export function LanternCanopy({ night = false }: { night?: boolean }) {
  /** 兩排燈籠天幕的實體木柱：z 兩端與電線端點完全一致，燈串不再懸空。 */
  const postZ = [-4, 33.2];
  const postX = [27, 35];
  const wireY = 5.0;
  const lanterns = useMemo(() => {
    const rows: { x: number; z: number; color: string; scale: number }[] = [];
    for (let row = 0; row < 2; row++) {
      for (let index = 0; index < 7; index++) {
        rows.push({
          x: 27 + row * 8,
          z: -4 + index * 6.2,
          color: (row + index) % 2 ? '#f6ead7' : '#d9544f',
          scale: 0.7,
        });
      }
    }
    return rows;
  }, []);
  return <group>
    {lanterns.map((lantern, index) => <group key={index}>
      {/* 吊繩：從電線（y=5.0）精準接到燈籠頂端。 */}
      <mesh position={[lantern.x, wireY - 0.07, lantern.z]}>
        <cylinderGeometry args={[0.012, 0.012, 0.14, 4]} />
        <meshStandardMaterial color="#4a382c" roughness={0.9} />
      </mesh>
      <Lantern position={[lantern.x, wireY - 0.64, lantern.z]} night={night} color={lantern.color} scale={lantern.scale} />
    </group>)}
    {postX.map((x) => <mesh key={`wire-${x}`} position={[x, wireY, 14.6]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.02, 0.02, 37.2, 4]} />
      <meshStandardMaterial color="#5a4a3a" roughness={0.9} />
    </mesh>)}
    {postX.flatMap((x) => postZ.map((z) => <WoodenLanternPost
      key={`canopy-post-${x}-${z}`}
      position={[x, 0, z]}
      night={night}
      height={wireY + 0.05}
      lantern={false}
    />))}
  </group>;
}

export function CanalWater({ night = false }: { night?: boolean }) {
  const layer = LOVE_CANAL_LAYERS;
  const curve = useMemo(() => {
    const points = [
      [30, 34], [35, 26], [33, 18], [37, 10], [34, 2], [39, -6], [37, -14],
    ].map(([x, z]) => new THREE.Vector3(x, layer.bedCenterY, z));
    return new THREE.CatmullRomCurve3(points);
  }, [layer.bedCenterY]);
  const geometry = useMemo(() => new THREE.TubeGeometry(curve, 60, 3.0, 8, false), [curve]);
  const bankGeometry = useMemo(() => new THREE.TubeGeometry(curve, 60, 3.72, 8, false), [curve]);
  const innerTrimGeometry = useMemo(() => new THREE.TubeGeometry(curve, 60, 3.24, 8, false), [curve]);
  const ripplePoints = useMemo(() => Array.from({ length: 10 }, (_, index) => {
    const p = curve.getPoint((index + 0.5) / 10);
    return { x: p.x, z: p.z };
  }), [curve]);
  return <group>
    {/* 木棧運河岸緣、內緣與水體：每層保持 1cm 以上的高度差，不與水面共面 */}
    <mesh geometry={bankGeometry} scale={[1, layer.bankFlatten, 1]} position={[0, layer.bankCenterY, 0]} receiveShadow>
      <meshStandardMaterial color={night ? '#6e584a' : '#b98559'} roughness={0.9} />
    </mesh>
    <mesh geometry={innerTrimGeometry} scale={[1, layer.trimFlatten, 1]} position={[0, layer.trimCenterY, 0]} receiveShadow>
      <meshStandardMaterial color={night ? '#5a463a' : '#8a5c3e'} roughness={0.92} />
    </mesh>
    {/* 運河水體與水波光澤 */}
    <mesh geometry={geometry} scale={[1, layer.waterFlatten, 1]} position={[0, layer.waterCenterY, 0]}>
      <meshStandardMaterial
        color={night ? '#26466e' : '#74c2da'}
        emissive={night ? '#1a3b68' : '#2b6d84'}
        emissiveIntensity={night ? 0.65 : 0.16}
        roughness={0.08}
        metalness={0.32}
      />
    </mesh>
    <mesh geometry={geometry} scale={[1, layer.sheenFlatten, 1]} position={[0, layer.sheenCenterY, 0]}>
      <meshBasicMaterial color={night ? '#7faee4' : '#eefaff'} transparent opacity={0.26} depthWrite={false} />
    </mesh>
    {ripplePoints.map((pt, index) => (
      <mesh key={index} position={[pt.x, layer.rippleY, pt.z]} rotation={[-Math.PI / 2, 0, index * 0.4]}>
        <ringGeometry args={[0.45 + (index % 2) * 0.2, 0.56 + (index % 2) * 0.2, 14]} />
        <meshBasicMaterial color={night ? '#a8cff8' : '#ffffff'} transparent opacity={night ? 0.25 : 0.38} depthWrite={false} />
      </mesh>
    ))}
  </group>;
}

export function CanalBridge({ point, rotation = 0, night = false }: {
  point: { x: number; z: number }; rotation?: number; night?: boolean;
}) {
  const planks = useMemo(() => Array.from({ length: 13 }, (_, index) => {
    const t = index / 12;
    const along = (t - 0.5) * 7.2;
    return { along, y: 0.16 + Math.cos((along / 3.6) * Math.PI * 0.5) * 0.52 };
  }), []);
  return <group position={[point.x, 0, point.z]} rotation={[0, rotation, 0]}>
    {planks.map((plank, index) => <mesh key={index} position={[0, plank.y, plank.along]} castShadow>
      <boxGeometry args={[4.0, 0.14, 0.62]} />
      <meshStandardMaterial color={index % 2 ? '#b8564f' : '#c96a5f'} roughness={0.85} />
    </mesh>)}
    {[-1.92, 1.92].map((x) => <group key={x}>
      {planks.map((plank, index) => <mesh key={`rail-${index}`} position={[x, plank.y + 0.62, plank.along]}><boxGeometry args={[0.1, 0.1, 0.64]} /><meshStandardMaterial color="#a94335" roughness={0.85} /></mesh>)}
      {[-3.4, -1.7, 0, 1.7, 3.4].map((along) => {
        const y = 0.16 + Math.cos((along / 3.6) * Math.PI * 0.5) * 0.52;
        return <mesh key={along} position={[x, y + 0.32, along]}><cylinderGeometry args={[0.06, 0.07, 0.64, 6]} /><meshStandardMaterial color="#a94335" roughness={0.85} /></mesh>;
      })}
    </group>)}
  </group>;
}

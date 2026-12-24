'use client';

import { useMemo } from 'react';
import * as THREE from 'three';

type Vec3 = [number, number, number];

const WOOD = '#a9744f';
const WOOD_DARK = '#7b4f35';
const VERMILION = '#c8464f';
const CREAM = '#f6ead7';

export function ToriiGate({ position, rotation = 0, scale = 1, night = false }: {
  position: Vec3; rotation?: number; scale?: number; night?: boolean;
}) {
  const glow = night ? '#ffb27a' : '#e6c9a4';
  return <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    {[-1.15, 1.15].map((x) => <mesh key={x} position={[x, 1.55, 0]} castShadow>
      <cylinderGeometry args={[0.16, 0.2, 3.1, 10]} />
      <meshStandardMaterial color={VERMILION} roughness={0.7} />
    </mesh>)}
    <mesh position={[0, 3.16, 0]} castShadow>
      <boxGeometry args={[3.15, 0.18, 0.26]} />
      <meshStandardMaterial color={VERMILION} roughness={0.68} />
    </mesh>
    <mesh position={[0, 2.55, 0]} castShadow>
      <boxGeometry args={[2.35, 0.14, 0.2]} />
      <meshStandardMaterial color={VERMILION} roughness={0.68} />
    </mesh>
    <mesh position={[0, 2.82, 0]}>
      <boxGeometry args={[0.56, 0.4, 0.14]} />
      <meshStandardMaterial color={glow} emissive={night ? '#ff9d5c' : '#000000'} emissiveIntensity={night ? 0.5 : 0} roughness={0.6} />
    </mesh>
    {[-1.15, 1.15].map((x) => <mesh key={`base-${x}`} position={[x, 0.12, 0]} castShadow>
      <cylinderGeometry args={[0.26, 0.3, 0.24, 10]} />
      <meshStandardMaterial color="#5f3a2c" roughness={0.9} />
    </mesh>)}
  </group>;
}

export function Lantern({ position, night = false, color = '#d9544f', scale = 1 }: {
  position: Vec3; night?: boolean; color?: string; scale?: number;
}) {
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.42, 0]} castShadow>
      <cylinderGeometry args={[0.22, 0.18, 0.5, 10]} />
      <meshStandardMaterial color={color} emissive={night ? '#ffb35c' : '#2a1010'} emissiveIntensity={night ? 1.5 : 0.08} roughness={0.65} />
    </mesh>
    <mesh position={[0, 0.72, 0]}>
      <cylinderGeometry args={[0.16, 0.22, 0.08, 10]} />
      <meshStandardMaterial color="#6b3b2a" roughness={0.8} />
    </mesh>
    <mesh position={[0, 0.14, 0]}>
      <cylinderGeometry args={[0.18, 0.16, 0.08, 10]} />
      <meshStandardMaterial color="#6b3b2a" roughness={0.8} />
    </mesh>
  </group>;
}

export function StoneLantern({ position, night = false, scale = 1 }: {
  position: Vec3; night?: boolean; scale?: number;
}) {
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.1, 0]} castShadow><boxGeometry args={[0.52, 0.2, 0.52]} /><meshStandardMaterial color="#8d8a80" roughness={0.95} /></mesh>
    <mesh position={[0, 0.58, 0]} castShadow><cylinderGeometry args={[0.13, 0.16, 0.76, 8]} /><meshStandardMaterial color="#9a978c" roughness={0.95} /></mesh>
    <mesh position={[0, 1.04, 0]} castShadow><boxGeometry args={[0.46, 0.34, 0.46]} /><meshStandardMaterial color="#b9b3a4" emissive={night ? '#ffd79a' : '#000000'} emissiveIntensity={night ? 0.9 : 0} roughness={0.85} /></mesh>
    <mesh position={[0, 1.28, 0]} castShadow><coneGeometry args={[0.42, 0.26, 4]} /><meshStandardMaterial color="#8d8a80" roughness={0.95} /></mesh>
  </group>;
}

export function StringLights({ from, to, count = 9, night = false, sag = 0.8 }: {
  from: Vec3; to: Vec3; count?: number; night?: boolean; sag?: number;
}) {
  const points = useMemo(() => {
    const start = new THREE.Vector3(...from);
    const end = new THREE.Vector3(...to);
    return Array.from({ length: count }, (_, index) => {
      const t = (index + 0.5) / count;
      const point = start.clone().lerp(end, t);
      point.y -= Math.sin(Math.PI * t) * sag;
      return point;
    });
  }, [from, to, count, sag]);
  const wire = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(...from), ...points, new THREE.Vector3(...to)]);
    return new THREE.TubeGeometry(curve, 20, 0.018, 4, false);
  }, [from, to, points]);
  return <group>
    <mesh geometry={wire}><meshStandardMaterial color="#5a4a3a" roughness={0.9} /></mesh>
    {points.map((point, index) => <mesh key={index} position={point}>
      <sphereGeometry args={[0.075, 8, 6]} />
      <meshStandardMaterial color={night ? '#ffe4a3' : '#f4e6cf'} emissive={night ? '#ffcf72' : '#000000'} emissiveIntensity={night ? 1.8 : 0} toneMapped={false} />
    </mesh>)}
  </group>;
}

export function Bench({ position, rotation = 0, color = WOOD }: {
  position: Vec3; rotation?: number; color?: string;
}) {
  return <group position={position} rotation={[0, rotation, 0]}>
    <mesh position={[0, 0.46, 0]} castShadow><boxGeometry args={[1.9, 0.12, 0.52]} /><meshStandardMaterial color={color} roughness={0.9} /></mesh>
    <mesh position={[0, 0.82, -0.21]} rotation={[-0.12, 0, 0]} castShadow><boxGeometry args={[1.9, 0.42, 0.1]} /><meshStandardMaterial color={color} roughness={0.9} /></mesh>
    {[-0.72, 0.72].map((x) => <mesh key={x} position={[x, 0.23, 0]} castShadow><boxGeometry args={[0.1, 0.46, 0.42]} /><meshStandardMaterial color={WOOD_DARK} roughness={0.9} /></mesh>)}
  </group>;
}

export function SakuraTree({ position, scale = 1, night = false }: {
  position: Vec3; scale?: number; night?: boolean;
}) {
  const blossoms = useMemo(() => [
    [0, 3.1, 0, 1.35], [-0.9, 2.6, 0.3, 0.9], [0.85, 2.7, -0.2, 0.95],
    [0.2, 3.5, 0.7, 0.8], [-0.4, 3.3, -0.75, 0.75], [1.3, 2.2, 0.5, 0.7],
    [-1.25, 2.3, -0.4, 0.68],
  ], []);
  return <group position={position} scale={scale}>
    <mesh position={[0, 1.7, 0]} castShadow><cylinderGeometry args={[0.22, 0.42, 3.4, 9]} /><meshStandardMaterial color="#6b4634" roughness={0.95} /></mesh>
    {[[-0.55, 2.55, 0.15, 0.55], [0.5, 2.4, -0.2, -0.5], [0.1, 2.9, 0.5, 0.2]].map(([x, y, z, rot], index) => <mesh key={index} position={[x, y, z]} rotation={[0.5, rot, 0.7]} castShadow>
      <cylinderGeometry args={[0.08, 0.16, 1.5, 7]} /><meshStandardMaterial color="#7a5140" roughness={0.95} />
    </mesh>)}
    {blossoms.map(([x, y, z, r], index) => <mesh key={`blossom-${index}`} position={[x, y, z]} castShadow>
      <icosahedronGeometry args={[r, 1]} />
      <meshStandardMaterial color={index % 2 ? '#f7c6d6' : '#fbe0e8'} emissive={night ? '#8f5b78' : '#000000'} emissiveIntensity={night ? 0.22 : 0} roughness={0.9} flatShading />
    </mesh>)}
    <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[2.1, 20]} /><meshStandardMaterial color={night ? '#3b2b3a' : '#d9c3a0'} roughness={1} /></mesh>
  </group>;
}

export function Fountain({ position, night = false }: { position: Vec3; night?: boolean }) {
  return <group position={position}>
    <mesh position={[0, 0.22, 0]} receiveShadow><cylinderGeometry args={[3.1, 3.3, 0.44, 28]} /><meshStandardMaterial color="#d8c7ad" roughness={0.85} /></mesh>
    <mesh position={[0, 0.47, 0]}><cylinderGeometry args={[2.85, 2.85, 0.08, 28]} /><meshStandardMaterial color={night ? '#4c6f96' : '#8fc6d6'} emissive={night ? '#2e5b8a' : '#0b2a3a'} emissiveIntensity={night ? 0.5 : 0.08} roughness={0.25} metalness={0.15} /></mesh>
    <mesh position={[0, 0.95, 0]} castShadow><cylinderGeometry args={[0.32, 0.48, 1.0, 12]} /><meshStandardMaterial color="#e6d6bd" roughness={0.8} /></mesh>
    <mesh position={[0, 1.48, 0]}><cylinderGeometry args={[1.15, 1.25, 0.16, 20]} /><meshStandardMaterial color="#e6d6bd" roughness={0.8} /></mesh>
    <mesh position={[0, 1.58, 0]}><cylinderGeometry args={[1.02, 1.02, 0.05, 20]} /><meshStandardMaterial color={night ? '#5b82ad' : '#a6d8e4'} roughness={0.25} /></mesh>
    <mesh position={[0, 2.05, 0]}><sphereGeometry args={[0.2, 12, 10]} /><meshStandardMaterial color="#f2e6d2" emissive={night ? '#ffcf8a' : '#000000'} emissiveIntensity={night ? 0.9 : 0} /></mesh>
    {[0, 1, 2, 3].map((index) => {
      const angle = (index / 4) * Math.PI * 2;
      return <mesh key={index} position={[Math.cos(angle) * 1.9, 1.0, Math.sin(angle) * 1.9]} rotation={[0, -angle, 0]}>
        <boxGeometry args={[0.12, 0.8, 0.12]} />
        <meshStandardMaterial color="#cfe7ec" transparent opacity={0.5} roughness={0.2} />
      </mesh>;
    })}
  </group>;
}

export function DockBoardwalk({ night = false }: { night?: boolean }) {
  const planks = useMemo(() => Array.from({ length: 18 }, (_, index) => 35.4 + index * 0.94), []);
  return <group>
    {planks.map((z, index) => <mesh key={z} position={[0, 0.06, z]} receiveShadow>
      <boxGeometry args={[6, 0.14, 0.88]} />
      <meshStandardMaterial color={index % 2 ? '#b98559' : '#a9744f'} roughness={0.92} />
    </mesh>)}
    {[-3, 3].flatMap((x) => [35.8, 39, 42.2, 45.4, 48.6, 51.6].map((z) => <group key={`${x}-${z}`}>
      <mesh position={[x, 0.65, z]} castShadow><cylinderGeometry args={[0.09, 0.11, 1.3, 8]} /><meshStandardMaterial color={WOOD_DARK} roughness={0.95} /></mesh>
      <mesh position={[x, 1.22, z]}><sphereGeometry args={[0.11, 8, 6]} /><meshStandardMaterial color={night ? '#ffc98a' : '#e8cba4'} emissive={night ? '#ffb066' : '#000000'} emissiveIntensity={night ? 1.2 : 0} /></mesh>
    </group>))}
    <group position={[0, 0, 51.2]}>
      {[-2.9, 2.9].map((x) => <mesh key={x} position={[x, 1.55, 0]} castShadow><cylinderGeometry args={[0.12, 0.14, 3.1, 8]} /><meshStandardMaterial color={VERMILION} roughness={0.75} /></mesh>)}
      <mesh position={[0, 3.0, 0]} castShadow><boxGeometry args={[6.5, 0.26, 0.3]} /><meshStandardMaterial color={VERMILION} roughness={0.7} /></mesh>
      <mesh position={[0, 3.38, 0]}><boxGeometry args={[3.4, 0.5, 0.12]} /><meshStandardMaterial color={CREAM} emissive={night ? '#ffd9a0' : '#000000'} emissiveIntensity={night ? 0.6 : 0} roughness={0.7} /></mesh>
    </group>
  </group>;
}

export function BulletinBoard({ position, rotation = 0, onOpen, night = false }: {
  position: Vec3; rotation?: number; onOpen: () => void; night?: boolean;
}) {
  return <group position={position} rotation={[0, rotation, 0]} onClick={(event) => { event.stopPropagation(); onOpen(); }} onPointerOver={() => { document.body.style.cursor = 'pointer'; }} onPointerOut={() => { document.body.style.cursor = ''; }}>
    {[-0.9, 0.9].map((x) => <mesh key={x} position={[x, 0.8, 0]} castShadow><cylinderGeometry args={[0.09, 0.11, 1.6, 8]} /><meshStandardMaterial color={WOOD_DARK} roughness={0.95} /></mesh>)}
    <mesh position={[0, 1.75, 0]} castShadow><boxGeometry args={[2.5, 1.5, 0.16]} /><meshStandardMaterial color="#c99a6a" roughness={0.9} /></mesh>
    <mesh position={[0, 1.75, 0.1]}><boxGeometry args={[2.25, 1.26, 0.03]} /><meshStandardMaterial color={night ? '#3b3550' : '#f4e6cf'} emissive={night ? '#ffcf8a' : '#000000'} emissiveIntensity={night ? 0.25 : 0} roughness={0.9} /></mesh>
    {[[-0.65, 1.98, '#f7b9c8'], [0.15, 2.08, '#ffe6a8'], [0.65, 1.82, '#bfe3ef'], [-0.25, 1.55, '#f9d7b0']].map(([x, y, color], index) => <mesh key={index} position={[Number(x), Number(y), 0.13]} rotation={[0, 0, index % 2 ? 0.1 : -0.08]}>
      <planeGeometry args={[0.62, 0.44]} />
      <meshStandardMaterial color={String(color)} roughness={0.9} />
    </mesh>)}
    <mesh position={[0, 2.62, 0]} castShadow><boxGeometry args={[2.85, 0.3, 0.24]} /><meshStandardMaterial color={VERMILION} roughness={0.8} /></mesh>
  </group>;
}

export function ArcBench({ position, rotation = 0 }: { position: Vec3; rotation?: number }) {
  return <group position={position} rotation={[0, rotation, 0]}>
    {/* 椅座（三條實木橫板） */}
    {[-0.16, 0, 0.16].map((z) => (
      <mesh key={`seat-${z}`} position={[0, 0.44, z]} castShadow receiveShadow>
        <boxGeometry args={[2.0, 0.06, 0.13]} />
        <meshStandardMaterial color={WOOD} roughness={0.88} />
      </mesh>
    ))}
    {/* 椅背（兩條實木橫板 + 兩根椅背立柱） */}
    {[0.68, 0.88].map((y) => (
      <mesh key={`back-${y}`} position={[0, y, -0.22]} rotation={[-0.12, 0, 0]} castShadow>
        <boxGeometry args={[2.0, 0.12, 0.06]} />
        <meshStandardMaterial color={WOOD} roughness={0.88} />
      </mesh>
    ))}
    {[-0.78, 0.78].map((x) => (
      <group key={`leg-${x}`}>
        <mesh position={[x, 0.21, 0.16]} castShadow>
          <boxGeometry args={[0.1, 0.42, 0.1]} />
          <meshStandardMaterial color={WOOD_DARK} roughness={0.92} />
        </mesh>
        <mesh position={[x, 0.48, -0.2]} castShadow>
          <boxGeometry args={[0.1, 0.96, 0.1]} />
          <meshStandardMaterial color={WOOD_DARK} roughness={0.92} />
        </mesh>
      </group>
    ))}
  </group>;
}

export function WelcomeArch({ position, rotation = 0, night = false }: { position: Vec3; rotation?: number; night?: boolean }) {
  return <group position={position} rotation={[0, rotation, 0]}>
    {[-2.6, 2.6].map((x) => <mesh key={x} position={[x, 1.4, 0]} castShadow><cylinderGeometry args={[0.14, 0.18, 2.8, 8]} /><meshStandardMaterial color={WOOD_DARK} roughness={0.9} /></mesh>)}
    <mesh position={[0, 2.75, 0]} castShadow><boxGeometry args={[5.8, 0.22, 0.3]} /><meshStandardMaterial color={WOOD} roughness={0.9} /></mesh>
    <mesh position={[0, 3.05, 0]}><boxGeometry args={[3.2, 0.44, 0.14]} /><meshStandardMaterial color={night ? '#ffe3b0' : '#f6ead7'} emissive={night ? '#ffbf72' : '#000000'} emissiveIntensity={night ? 0.7 : 0} /></mesh>
    {[-1.8, 1.8].map((x) => <mesh key={`lantern-${x}`} position={[x, 2.5, 0.2]}><sphereGeometry args={[0.16, 10, 8]} /><meshStandardMaterial color="#e05a58" emissive={night ? '#ff9d5c' : '#2a1010'} emissiveIntensity={night ? 1.4 : 0.1} /></mesh>)}
  </group>;
}

export function ShrubCluster({ position, scale = 1, night = false, bloom = false }: {
  position: Vec3; scale?: number; night?: boolean; bloom?: boolean;
}) {
  const leafA = night ? '#2d4d42' : '#6ec458';
  const leafB = night ? '#385d4f' : '#84d46c';
  const leafC = night ? '#244037' : '#5cb048';
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
      <icosahedronGeometry args={[0.56, 1]} />
      <meshStandardMaterial color={leafA} roughness={0.92} flatShading />
    </mesh>
    <mesh position={[-0.42, 0.32, 0.18]} castShadow receiveShadow>
      <icosahedronGeometry args={[0.4, 1]} />
      <meshStandardMaterial color={leafB} roughness={0.92} flatShading />
    </mesh>
    <mesh position={[0.4, 0.3, -0.14]} castShadow receiveShadow>
      <icosahedronGeometry args={[0.38, 1]} />
      <meshStandardMaterial color={leafC} roughness={0.92} flatShading />
    </mesh>
    {bloom && [[-0.2, 0.72, 0.28], [0.28, 0.65, 0.16], [0.05, 0.85, -0.12]].map(([x, y, z], index) => (
      <mesh key={index} position={[x, y, z]}>
        <icosahedronGeometry args={[0.12, 0]} />
        <meshStandardMaterial color={index % 2 ? '#ffd6e4' : '#fff5de'} emissive={night ? '#6e455c' : '#000000'} emissiveIntensity={night ? 0.25 : 0} roughness={0.8} flatShading />
      </mesh>
    ))}
  </group>;
}

export function FlowerPatch({ position, scale = 1, night = false, variant = 'pastel' }: {
  position: Vec3; scale?: number; night?: boolean; variant?: 'pastel' | 'warm' | 'sakura';
}) {
  const palette = variant === 'sakura'
    ? ['#ffd1e1', '#ffe8f0', '#f7b6cc', '#fff7e8']
    : variant === 'warm'
      ? ['#ffe08c', '#ffb6b9', '#fff4d2', '#ffcf96']
      : ['#ffb8d0', '#ffe699', '#d6c6ff', '#fff6e8'];
  const spots: [number, number, number][] = [
    [0, 0.16, 0], [-0.36, 0.14, 0.24], [0.34, 0.15, 0.2], [-0.24, 0.14, -0.32], [0.28, 0.13, -0.26],
  ];
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[0.68, 12]} />
      <meshStandardMaterial color={night ? '#2c473e' : '#73be5b'} roughness={0.95} />
    </mesh>
    {spots.map(([x, y, z], index) => <group key={index} position={[x, y, z]}>
      <mesh position={[0, -0.05, 0]}>
        <cylinderGeometry args={[0.02, 0.03, 0.12, 5]} />
        <meshStandardMaterial color={night ? '#294436' : '#4e9644'} roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.04, 0]}>
        <icosahedronGeometry args={[0.13, 0]} />
        <meshStandardMaterial color={palette[index % palette.length]} emissive={night ? '#5a435c' : '#000000'} emissiveIntensity={night ? 0.22 : 0} roughness={0.78} flatShading />
      </mesh>
    </group>)}
  </group>;
}

export function VintageStreetLamp({ position, rotation = 0, night = false, scale = 1 }: {
  position: Vec3; rotation?: number; night?: boolean; scale?: number;
}) {
  return <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    <mesh position={[0, 0.16, 0]} castShadow>
      <cylinderGeometry args={[0.18, 0.26, 0.32, 8]} />
      <meshStandardMaterial color="#3c3a45" roughness={0.75} metalness={0.25} />
    </mesh>
    <mesh position={[0, 1.55, 0]} castShadow>
      <cylinderGeometry args={[0.06, 0.09, 2.55, 8]} />
      <meshStandardMaterial color="#45434f" roughness={0.75} metalness={0.25} />
    </mesh>
    <mesh position={[0, 2.75, 0]}>
      <boxGeometry args={[0.48, 0.07, 0.09]} />
      <meshStandardMaterial color="#3c3a45" roughness={0.75} metalness={0.25} />
    </mesh>
    <mesh position={[0, 3.05, 0]} castShadow>
      <cylinderGeometry args={[0.2, 0.15, 0.36, 6]} />
      <meshStandardMaterial
        color={night ? '#ffe9b8' : '#fff7e6'}
        emissive={night ? '#ffc56b' : '#ffe3a8'}
        emissiveIntensity={night ? 1.8 : 0.25}
        roughness={0.35}
        toneMapped={false}
      />
    </mesh>
    <mesh position={[0, 3.3, 0]} castShadow>
      <coneGeometry args={[0.25, 0.18, 6]} />
      <meshStandardMaterial color="#3c3a45" roughness={0.75} metalness={0.25} />
    </mesh>
  </group>;
}

export function WoodenFence({ position, rotation = 0, length = 6, night = false }: {
  position: Vec3; rotation?: number; length?: number; night?: boolean;
}) {
  const postCount = Math.max(2, Math.round(length / 1.5) + 1);
  const postColor = night ? '#5c463d' : '#8a5c3e';
  const railColor = night ? '#73574b' : '#b27c55';
  return <group position={position} rotation={[0, rotation, 0]}>
    {Array.from({ length: postCount }, (_, index) => {
      const x = -length / 2 + (index / (postCount - 1)) * length;
      return <mesh key={index} position={[x, 0.44, 0]} castShadow>
        <cylinderGeometry args={[0.065, 0.075, 0.88, 6]} />
        <meshStandardMaterial color={postColor} roughness={0.92} />
      </mesh>;
    })}
    {[0.32, 0.68].map((y) => (
      <mesh key={y} position={[0, y, 0]} castShadow>
        <boxGeometry args={[length + 0.08, 0.08, 0.07]} />
        <meshStandardMaterial color={railColor} roughness={0.9} />
      </mesh>
    ))}
  </group>;
}

export function CircularFlowerBed({ position, radius = 2.3, night = false }: {
  position: Vec3; radius?: number; night?: boolean;
}) {
  const flowerCount = 8;
  const colors = ['#ffb6cc', '#ffe38e', '#fff6e8', '#d4c2ff'];
  return <group position={position}>
    <mesh position={[0, 0.16, 0]} receiveShadow castShadow>
      <cylinderGeometry args={[radius, radius + 0.15, 0.32, 20]} />
      <meshStandardMaterial color={night ? '#5a4d62' : '#d6b692'} roughness={0.9} />
    </mesh>
    <mesh position={[0, 0.33, 0]} receiveShadow>
      <cylinderGeometry args={[radius - 0.22, radius - 0.2, 0.06, 20]} />
      <meshStandardMaterial color={night ? '#2c473e' : '#6ebe58'} roughness={0.95} />
    </mesh>
    <ShrubCluster position={[0, 0.32, 0]} scale={0.78} night={night} bloom />
    {Array.from({ length: flowerCount }, (_, index) => {
      const angle = (index / flowerCount) * Math.PI * 2;
      const r = radius - 0.62;
      return <mesh key={index} position={[Math.cos(angle) * r, 0.44, Math.sin(angle) * r]}>
        <icosahedronGeometry args={[0.18, 0]} />
        <meshStandardMaterial
          color={colors[index % colors.length]}
          emissive={night ? '#59425c' : '#000000'}
          emissiveIntensity={night ? 0.24 : 0}
          roughness={0.8}
          flatShading
        />
      </mesh>;
    })}
  </group>;
}

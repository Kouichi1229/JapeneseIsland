'use client';

import { useNightMode, NIGHT_AMBER, NIGHT_AMBER_INTENSITY } from '../nightLighting';
import { ShirakawaHouse } from '../ShirakawaVillage';
import { C, type Vec3 } from './palette';

export function GableRoof({ position, width, depth, height, color, rotation = 0 }: { position: Vec3; width: number; depth: number; height: number; color: string; rotation?: number }) {
  const slope = Math.atan2(height, width * 0.5);
  return <group position={position} rotation={[0, rotation, 0]}>
    {[-1, 1].map((side) => <mesh key={side} position={[side * width * 0.25, height * 0.5, 0]} rotation={[0, 0, side * -slope]} castShadow>
      <boxGeometry args={[width * 0.56, 0.05, depth]} />
      <meshStandardMaterial color={color} roughness={0.86} flatShading />
    </mesh>)}
    <mesh position={[0, height, 0]}><boxGeometry args={[0.05, 0.05, depth * 1.03]} /><meshStandardMaterial color={color} roughness={0.86} /></mesh>
  </group>;
}

export function Machiya({ position, rotation = 0, width = 0.9, height = 1.05, depth = 0.72, body = C.plaster, roof = C.roof, noren = C.vermilion, lantern = true, glow = false, kura = false }: {
  position: Vec3; rotation?: number; width?: number; height?: number; depth?: number;
  body?: string; roof?: string; noren?: string; lantern?: boolean; glow?: boolean; kura?: boolean;
}) {
  const night = useNightMode();
  const lit = glow || night;
  return <group position={position} rotation={[0, rotation, 0]}>
    <mesh position={[0, height * 0.5, 0]} castShadow receiveShadow>
      <boxGeometry args={[width, height, depth]} />
      <meshStandardMaterial color={body} roughness={0.92} flatShading />
    </mesh>
    {kura && <mesh position={[0, height * 0.16, 0]} castShadow>
      <boxGeometry args={[width * 1.006, height * 0.32, depth * 1.006]} />
      <meshStandardMaterial color={C.black} roughness={0.94} flatShading />
    </mesh>}
    {[-1, 0, 1].map((i) => <mesh key={`lattice-${i}`} position={[i * width * 0.26, height * 0.47, depth * 0.5 + 0.012]}>
      <boxGeometry args={[width * 0.14, height * 0.42, 0.02]} />
      <meshStandardMaterial color={lit ? '#ffe9c4' : C.woodDark} emissive={night ? NIGHT_AMBER : glow ? '#ffb84a' : '#000000'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : glow ? 1.1 : 0} roughness={0.9} />
    </mesh>)}
    <mesh position={[0, height * 0.74, depth * 0.5 + 0.022]}>
      <boxGeometry args={[width * 0.56, height * 0.26, 0.015]} />
      <meshStandardMaterial color={noren} roughness={0.9} />
    </mesh>
    <GableRoof position={[0, height, 0]} width={width * 1.16} depth={depth * 1.22} height={height * 0.34} color={roof} />
    {lantern && [-1, 1].map((side) => <group key={`lantern-${side}`} position={[side * width * 0.46, height * 0.6, depth * 0.52]}>
      <mesh><cylinderGeometry args={[0.055, 0.055, 0.16, 8]} /><meshStandardMaterial color={night ? '#ffe9c4' : '#d94f3d'} emissive={night ? NIGHT_AMBER : '#ff6b4a'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 1.2} roughness={0.7} /></mesh>
      <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.03, 0.03, 0.04, 6]} /><meshStandardMaterial color={C.woodDark} /></mesh>
    </group>)}
  </group>;
}

export function MachiyaStreet({ houses = 4, spacing = 1.05, alley = 1.0, width = 0.9, depth = 0.72, height = 1.05, body = C.plaster, roof = C.roof, noren = C.vermilion, kura = false, lantern = true, glow = false }: {
  houses?: number; spacing?: number; alley?: number; width?: number; depth?: number; height?: number;
  body?: string; roof?: string; noren?: string; kura?: boolean; lantern?: boolean; glow?: boolean;
}) {
  return <group>
    {Array.from({ length: houses + 2 }, (_, i) => <mesh key={`pave-${i}`} position={[0, 0.022, (i - (houses + 1) / 2) * spacing]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[alley * 0.5, 6]} />
      <meshStandardMaterial color={i % 2 ? C.stone : C.stoneMid} roughness={0.98} flatShading />
    </mesh>)}
    {[-1, 1].map((row) => Array.from({ length: houses }, (_, i) => <Machiya
      key={`house-${row}-${i}`}
      position={[row * (alley * 0.5 + width * 0.5 + 0.02), 0, (i - (houses - 1) / 2) * spacing]}
      rotation={row < 0 ? Math.PI / 2 : -Math.PI / 2}
      width={width}
      height={height * (0.88 + ((i * 2 + (row > 0 ? 1 : 0)) % 3) * 0.15)}
      depth={depth}
      body={body}
      roof={roof}
      noren={noren}
      lantern={lantern}
      kura={kura}
      glow={glow && i % 2 === 0}
    />))}
  </group>;
}

export function ToriiGate({ position, rotation = 0, scale = 1, color = C.vermilion, top = C.vermilionDark }: { position: Vec3; rotation?: number; scale?: number; color?: string; top?: string }) {
  return <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    <mesh position={[-0.52, 0.62, 0]} castShadow><boxGeometry args={[0.1, 1.24, 0.1]} /><meshStandardMaterial color={color} roughness={0.78} /></mesh>
    <mesh position={[0.52, 0.62, 0]} castShadow><boxGeometry args={[0.1, 1.24, 0.1]} /><meshStandardMaterial color={color} roughness={0.78} /></mesh>
    <mesh position={[0, 1.12, 0]}><boxGeometry args={[1.28, 0.08, 0.14]} /><meshStandardMaterial color={color} roughness={0.78} /></mesh>
    <mesh position={[0, 1.28, 0]}><boxGeometry args={[1.5, 0.11, 0.2]} /><meshStandardMaterial color={top} roughness={0.8} /></mesh>
    <mesh position={[0, 1.37, 0]}><boxGeometry args={[1.62, 0.06, 0.22]} /><meshStandardMaterial color={top} roughness={0.8} /></mesh>
  </group>;
}

export function ToriiCorridor({ count = 8, spacing = 0.55, startZ = -2.0, scale = 1 }: { count?: number; spacing?: number; startZ?: number; scale?: number }) {
  return <group>
    {Array.from({ length: count }, (_, i) => <ToriiGate key={`torii-${i}`} position={[0, 0, startZ + i * spacing]} scale={scale} />)}
    {Array.from({ length: count + 1 }, (_, i) => <mesh key={`slab-${i}`} position={[0, 0.022, startZ - 0.28 + i * spacing]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[0.5, 6]} />
      <meshStandardMaterial color={i % 2 ? C.stone : C.stoneMid} roughness={0.98} flatShading />
    </mesh>)}
  </group>;
}

export function ShrineHall({ position, rotation = 0, scale = 1, body = C.plaster, roof = C.vermilionDark, width = 1.1, height = 0.8, depth = 0.9 }: {
  position: Vec3; rotation?: number; scale?: number; body?: string; roof?: string; width?: number; height?: number; depth?: number;
}) {
  const night = useNightMode();
  return <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    <mesh position={[0, 0.09, 0]} receiveShadow><boxGeometry args={[width * 1.24, 0.18, depth * 1.24]} /><meshStandardMaterial color={C.stone} roughness={0.96} flatShading /></mesh>
    <mesh position={[0, 0.18 + height / 2, 0]} castShadow><boxGeometry args={[width, height, depth]} /><meshStandardMaterial color={body} roughness={0.9} flatShading /></mesh>
    <mesh position={[0, 0.18 + height * 0.55, depth / 2 + 0.008]}><boxGeometry args={[width * 0.36, height * 0.58, 0.02]} /><meshStandardMaterial color={night ? '#ffe9c4' : '#4a3c34'} emissive={night ? NIGHT_AMBER : '#000000'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0} /></mesh>
    {[-1, 1].map((side) => <mesh key={`lantern-${side}`} position={[side * width * 0.34, 0.18 + height * 0.72, depth / 2 + 0.1]}>
      <cylinderGeometry args={[0.055, 0.055, 0.14, 8]} /><meshStandardMaterial color={night ? '#ffe9c4' : '#d94f3d'} emissive={night ? NIGHT_AMBER : '#ff6b4a'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 1.1} />
    </mesh>)}
    <GableRoof position={[0, 0.18 + height, 0]} width={width * 1.3} depth={depth * 1.32} height={height * 0.42} color={roof} />
    {[-1, 1].map((side) => <mesh key={`post-${side}`} position={[side * width * 0.42, 0.18 + height * 0.5, depth / 2 + 0.04]}>
      <cylinderGeometry args={[0.035, 0.035, height * 0.9, 5]} /><meshStandardMaterial color={C.vermilion} roughness={0.85} />
    </mesh>)}
  </group>;
}

export function Pagoda({ position = [0, 0, 0], tiers = 5, scale = 1, body = '#8c493b', roof = '#3b3433' }: { position?: Vec3; tiers?: number; scale?: number; body?: string; roof?: string }) {
  const tierH = 0.3;
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.1, 0]}><boxGeometry args={[1.0, 0.2, 1.0]} /><meshStandardMaterial color={C.stone} roughness={0.95} flatShading /></mesh>
    {Array.from({ length: tiers }, (_, i) => <group key={`tier-${i}`} position={[0, 0.2 + i * tierH, 0]}>
      <mesh position={[0, tierH * 0.38, 0]} castShadow><boxGeometry args={[0.6 - i * 0.055, tierH * 0.76, 0.6 - i * 0.055]} /><meshStandardMaterial color={body} roughness={0.9} flatShading /></mesh>
      <mesh position={[0, tierH * 0.8, 0]} rotation={[0, Math.PI / 4, 0]} scale={[(0.95 - i * 0.08) * 1.414, 1, (0.95 - i * 0.08) * 1.414]}>
        <coneGeometry args={[0.5, 0.16, 4]} /><meshStandardMaterial color={roof} roughness={0.85} flatShading />
      </mesh>
    </group>)}
    <mesh position={[0, 0.2 + tiers * tierH + 0.14, 0]}><cylinderGeometry args={[0.03, 0.04, 0.55, 5]} /><meshStandardMaterial color={C.gold} metalness={0.5} roughness={0.35} /></mesh>
  </group>;
}

export function CastleKeep({ position = [0, 0, 0], rotation = 0, scale = 1, body = '#f2ecdf', roof = '#2f3b4c' }: { position?: Vec3; rotation?: number; scale?: number; body?: string; roof?: string }) {
  return <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    <mesh position={[0, 0.2, 0]}><boxGeometry args={[1.9, 0.4, 1.5]} /><meshStandardMaterial color={C.stoneMid} roughness={0.98} flatShading /></mesh>
    {[0, 1, 2].map((i) => <group key={`keep-${i}`} position={[0, 0.4 + i * 0.62, 0]}>
      <mesh position={[0, 0.28, 0]} castShadow><boxGeometry args={[1.5 - i * 0.36, 0.56, 1.2 - i * 0.3]} /><meshStandardMaterial color={i === 0 ? body : '#fffaf0'} roughness={0.86} flatShading /></mesh>
      <mesh position={[0, 0.62, 0]} rotation={[0, Math.PI / 4, 0]} scale={[(1.02 - i * 0.22) * 1.414, 1, (0.86 - i * 0.19) * 1.414]}>
        <coneGeometry args={[0.5, 0.3, 4]} /><meshStandardMaterial color={roof} roughness={0.8} flatShading />
      </mesh>
    </group>)}
    <mesh position={[0, 2.34, 0]}><cylinderGeometry args={[0.02, 0.03, 0.3, 5]} /><meshStandardMaterial color={C.gold} metalness={0.4} roughness={0.45} /></mesh>
  </group>;
}

export function GasshoHouse({ position, rotation = 0, scale = 1 }: { position: Vec3; rotation?: number; scale?: number }) {
  const night = useNightMode();
  return <ShirakawaHouse position={position} rotation={rotation} scale={scale * 0.8} width={1.05} depth={1.3} wallHeight={0.58} night={night} snowy />;
}

export function MarketStall({ position, rotation = 0, awning = C.vermilion }: { position: Vec3; rotation?: number; awning?: string }) {
  const night = useNightMode();
  return <group position={position} rotation={[0, rotation, 0]}>
    <mesh position={[0, 0.5, 0]} castShadow><boxGeometry args={[0.9, 0.16, 0.55]} /><meshStandardMaterial color={C.wood} roughness={0.92} flatShading /></mesh>
    {[-1, 1].map((side) => <mesh key={`leg-${side}`} position={[side * 0.4, 0.25, 0.2]}><boxGeometry args={[0.06, 0.5, 0.06]} /><meshStandardMaterial color={C.woodDark} /></mesh>)}
    <mesh position={[0, 0.86, 0]} rotation={[0.18, 0, 0]}><boxGeometry args={[1.0, 0.05, 0.68]} /><meshStandardMaterial color={awning} roughness={0.9} flatShading /></mesh>
    <mesh position={[0, 0.6, 0]}><boxGeometry args={[0.72, 0.1, 0.42]} /><meshStandardMaterial color={C.woodLight} roughness={0.9} /></mesh>
    {[-0.24, 0, 0.24].map((x, i) => <mesh key={`goods-${i}`} position={[x, 0.7, 0]}><boxGeometry args={[0.14, 0.12, 0.14]} /><meshStandardMaterial color={['#e8c26a', '#d96f5f', '#7fa9c9'][i]} roughness={0.8} flatShading /></mesh>)}
    <mesh position={[0.34, 0.74, 0.24]}><cylinderGeometry args={[0.05, 0.05, 0.13, 8]} /><meshStandardMaterial color={night ? '#ffe9c4' : '#d94f3d'} emissive={night ? NIGHT_AMBER : '#ff6b4a'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 1.1} /></mesh>
  </group>;
}

export function TeaHouse({ position, rotation = 0, scale = 1 }: { position: Vec3; rotation?: number; scale?: number }) {
  const night = useNightMode();
  return <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    <mesh position={[0, 0.12, 0]} receiveShadow><boxGeometry args={[1.2, 0.24, 1.0]} /><meshStandardMaterial color={C.wood} roughness={0.94} flatShading /></mesh>
    <mesh position={[0, 0.62, 0]} castShadow><boxGeometry args={[1.0, 0.76, 0.86]} /><meshStandardMaterial color={C.plaster} roughness={0.92} flatShading /></mesh>
    <mesh position={[0, 0.56, 0.44]}><boxGeometry args={[0.7, 0.5, 0.02]} /><meshStandardMaterial color={night ? '#ffe9c4' : '#6b5a4a'} emissive={night ? NIGHT_AMBER : '#000000'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0} roughness={0.9} /></mesh>
    <GableRoof position={[0, 1.0, 0]} width={1.24} depth={1.04} height={0.34} color="#3f4a44" />
    <mesh position={[0.34, 0.72, 0.46]}><cylinderGeometry args={[0.1, 0.08, 0.1, 8]} /><meshStandardMaterial color="#5b8a4a" roughness={0.7} /></mesh>
  </group>;
}

export function DistrictGround({ radius = 2.4, tone = C.gravel }: { radius?: number; tone?: string }) {
  return <group>
    <mesh position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[radius, 12]} />
      <meshStandardMaterial color={tone} roughness={0.98} flatShading />
    </mesh>
    {Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return <mesh key={`edge-${i}`} position={[Math.cos(a) * radius * 0.95, 0.03, Math.sin(a) * radius * 0.95]} rotation={[0, a, 0]}>
        <dodecahedronGeometry args={[0.11, 0]} /><meshStandardMaterial color={i % 2 ? C.stoneMid : C.stoneDark} roughness={0.98} flatShading />
      </mesh>;
    })}
  </group>;
}

export function FoxStatue({ position, rotation = 0, scale = 1 }: { position: Vec3; rotation?: number; scale?: number }) {
  return <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    <mesh position={[0, 0.12, 0]}><boxGeometry args={[0.34, 0.24, 0.34]} /><meshStandardMaterial color={C.stone} roughness={0.96} flatShading /></mesh>
    <mesh position={[0, 0.48, 0]}><coneGeometry args={[0.14, 0.5, 5]} /><meshStandardMaterial color="#f2eee5" roughness={0.9} flatShading /></mesh>
    <mesh position={[0, 0.78, 0]}><sphereGeometry args={[0.1, 8, 6]} /><meshStandardMaterial color="#f7f3e8" roughness={0.9} flatShading /></mesh>
    {[-1, 1].map((side) => <mesh key={`ear-${side}`} position={[side * 0.06, 0.9, 0]} rotation={[0, 0, side * 0.25]}>
      <coneGeometry args={[0.035, 0.14, 4]} /><meshStandardMaterial color="#e8e2d5" flatShading />
    </mesh>)}
    <mesh position={[0, 0.56, 0.08]}><boxGeometry args={[0.14, 0.1, 0.03]} /><meshStandardMaterial color={C.vermilion} /></mesh>
    <mesh position={[0, 0.3, 0.16]}><boxGeometry args={[0.18, 0.04, 0.03]} /><meshStandardMaterial color={C.vermilion} /></mesh>
  </group>;
}

export function Boardwalk({ position = [0, 0, 0], rotation = 0, length = 2.6, width = 0.7 }: { position?: Vec3; rotation?: number; length?: number; width?: number }) {
  const planks = Math.max(4, Math.round(length / 0.28));
  return <group position={position} rotation={[0, rotation, 0]}>
    {Array.from({ length: planks }, (_, i) => <mesh key={`plank-${i}`} position={[0, 0.06, -length / 2 + (i + 0.5) * (length / planks)]} receiveShadow>
      <boxGeometry args={[width, 0.05, (length / planks) * 0.88]} /><meshStandardMaterial color={i % 2 ? C.wood : C.woodLight} roughness={0.94} flatShading />
    </mesh>)}
    {[-1, 1].map((side) => <mesh key={`rail-${side}`} position={[side * width * 0.46, 0.2, 0]}>
      <boxGeometry args={[0.04, 0.04, length]} /><meshStandardMaterial color={C.woodDark} roughness={0.9} />
    </mesh>)}
    {[-1, 1].flatMap((side) => [-length * 0.4, 0, length * 0.4].map((z) => <mesh key={`post-${side}-${z}`} position={[side * width * 0.46, 0.12, z]}>
      <boxGeometry args={[0.04, 0.24, 0.04]} /><meshStandardMaterial color={C.woodDark} roughness={0.9} />
    </mesh>))}
  </group>;
}

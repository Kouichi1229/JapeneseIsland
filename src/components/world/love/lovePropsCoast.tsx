'use client';

import { useMemo } from 'react';
import { LOVE_BOTTLE_QUOTES } from '../../../data/love/island';
import { getLoveGroundHeight } from './loveLayout';

type Vec3 = [number, number, number];

const WOOD_DARK = '#7b4f35';
const CREAM = '#f6ead7';

export function CoffeeTruck({ position, rotation = 0, night = false }: {
  position: Vec3; rotation?: number; night?: boolean;
}) {
  const stripe = night ? '#e8d7c0' : '#fff6e8';
  return <group position={position} rotation={[0, rotation, 0]}>
    <mesh position={[0, 0.95, 0]} castShadow><boxGeometry args={[4.2, 1.7, 2.0]} /><meshStandardMaterial color="#d8b08c" roughness={0.75} /></mesh>
    <mesh position={[0, 1.55, 1.02]}><boxGeometry args={[3.6, 0.72, 0.08]} /><meshStandardMaterial color={night ? '#4d4258' : '#f4e6d0'} emissive={night ? '#ffcf8a' : '#000000'} emissiveIntensity={night ? 0.25 : 0} roughness={0.8} /></mesh>
    <mesh position={[0, 2.0, 0.35]} rotation={[-0.28, 0, 0]} castShadow><boxGeometry args={[4.6, 0.1, 1.5]} /><meshStandardMaterial color={night ? '#8a4f55' : '#c86f74'} roughness={0.8} /></mesh>
    {[-1.5, -0.5, 0.5, 1.5].map((x) => <mesh key={x} position={[x, 2.04, 0.35]} rotation={[-0.28, 0, 0]}><boxGeometry args={[0.48, 0.06, 1.46]} /><meshStandardMaterial color={stripe} roughness={0.8} /></mesh>)}
    {[-1.4, 1.4].map((x) => <mesh key={`wheel-${x}`} position={[x, 0.36, 0.95]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.36, 0.36, 0.2, 14]} /><meshStandardMaterial color="#3a3138" roughness={0.9} /></mesh>)}
    <mesh position={[1.85, 1.25, 0.95]}><boxGeometry args={[0.12, 1.0, 0.9]} /><meshStandardMaterial color={night ? '#3a3550' : '#2f2a33'} roughness={0.85} /></mesh>
    <mesh position={[1.95, 1.35, 0.95]}><planeGeometry args={[0.7, 0.5]} /><meshStandardMaterial color={night ? '#ffd79a' : '#6b4a3a'} emissive={night ? '#ffb066' : '#000000'} emissiveIntensity={night ? 0.5 : 0} /></mesh>
    <mesh position={[-1.6, 1.15, 1.18]} rotation={[0, 0.2, 0]}><boxGeometry args={[0.9, 0.7, 0.06]} /><meshStandardMaterial color="#2f2a33" roughness={0.9} /></mesh>
    {/* 屋簷暖光串燈與咖啡杯擺設 */}
    {[-1.5, -0.5, 0.5, 1.5].map((x) => <group key={`lamp-${x}`}>
      <mesh position={[x, 1.84, 1.04]}><cylinderGeometry args={[0.014, 0.014, 0.18, 4]} /><meshStandardMaterial color="#5a4638" roughness={0.9} /></mesh>
      <mesh position={[x, 1.72, 1.04]}>
        <sphereGeometry args={[0.095, 8, 6]} />
        <meshStandardMaterial color={night ? '#ffe5aa' : '#fff6de'} emissive={night ? '#ffbf66' : '#ffe09c'} emissiveIntensity={night ? 1.5 : 0.22} toneMapped={false} />
      </mesh>
    </group>)}
    {[-0.6, 0.1].map((x, idx) => (
      <mesh key={`cup-${idx}`} position={[x, 1.24, 1.04]} castShadow>
        <cylinderGeometry args={[0.07, 0.055, 0.15, 8]} />
        <meshStandardMaterial color={idx === 0 ? '#fff6ea' : '#f4c6d4'} roughness={0.5} />
      </mesh>
    ))}
    <mesh position={[0, 2.24, 0]} castShadow><boxGeometry args={[2.1, 0.34, 0.12]} /><meshStandardMaterial color={night ? '#ffe3b0' : '#f6ead7'} emissive={night ? '#ffbf72' : '#000000'} emissiveIntensity={night ? 0.5 : 0} roughness={0.75} /></mesh>
  </group>;
}

export function UmbrellaSet({ position, rotation = 0, night = false }: {
  position: Vec3; rotation?: number; night?: boolean;
}) {
  return <group position={position} rotation={[0, rotation, 0]}>
    <mesh position={[0, 0.72, 0]}><cylinderGeometry args={[0.05, 0.05, 1.45, 6]} /><meshStandardMaterial color={WOOD_DARK} roughness={0.9} /></mesh>
    <mesh position={[0, 1.5, 0]}><coneGeometry args={[1.25, 0.55, 12]} /><meshStandardMaterial color={night ? '#c9d8ec' : '#f3e3d2'} roughness={0.8} /></mesh>
    {[0, 1, 2, 3, 4, 5].map((index) => {
      const angle = (index / 6) * Math.PI * 2;
      return <mesh key={index} position={[Math.cos(angle) * 0.62, 1.49, Math.sin(angle) * 0.62]} rotation={[0, -angle, 0]}><boxGeometry args={[0.22, 0.56, 0.06]} /><meshStandardMaterial color={index % 2 ? '#e78f9c' : '#fff4e6'} roughness={0.8} /></mesh>;
    })}
    <mesh position={[0, 0.7, 0]} castShadow><cylinderGeometry args={[0.55, 0.55, 0.08, 16]} /><meshStandardMaterial color={CREAM} roughness={0.85} /></mesh>
    {[0, 2.2, 4.4].map((angle) => <group key={angle} position={[Math.cos(angle) * 1.15, 0, Math.sin(angle) * 1.15]} rotation={[0, -angle, 0]}>
      <mesh position={[0, 0.42, 0]} castShadow><boxGeometry args={[0.44, 0.08, 0.44]} /><meshStandardMaterial color={WOOD_DARK} roughness={0.9} /></mesh>
      <mesh position={[0, 0.66, -0.2]} castShadow><boxGeometry args={[0.44, 0.42, 0.07]} /><meshStandardMaterial color={WOOD_DARK} roughness={0.9} /></mesh>
      <mesh position={[0, 0.22, 0]}><cylinderGeometry args={[0.04, 0.04, 0.42, 6]} /><meshStandardMaterial color="#4a4038" roughness={0.9} /></mesh>
    </group>)}
  </group>;
}

export function BeachSwing({ position, rotation = 0 }: { position: Vec3; rotation?: number }) {
  return <group position={position} rotation={[0, rotation, 0]}>
    {[-1.1, 1.1].map((x) => <group key={x}>
      <mesh position={[x, 1.2, 0]} rotation={[0.35, 0, 0]} castShadow><boxGeometry args={[0.12, 2.6, 0.12]} /><meshStandardMaterial color="#f4efe4" roughness={0.9} /></mesh>
      <mesh position={[x, 1.2, 0]} rotation={[-0.35, 0, 0]} castShadow><boxGeometry args={[0.12, 2.6, 0.12]} /><meshStandardMaterial color="#f4efe4" roughness={0.9} /></mesh>
    </group>)}
    <mesh position={[0, 2.38, 0]} castShadow><boxGeometry args={[2.5, 0.14, 0.14]} /><meshStandardMaterial color="#f4efe4" roughness={0.9} /></mesh>
    {[-0.62, 0.62].map((x) => <group key={x}>
      {[-0.28, 0.28].map((offset) => <mesh key={offset} position={[x + offset, 1.55, 0]}><cylinderGeometry args={[0.025, 0.025, 1.65, 5]} /><meshStandardMaterial color="#b7a98f" roughness={0.9} /></mesh>)}
      <mesh position={[x, 0.72, 0]} castShadow><boxGeometry args={[0.62, 0.1, 0.5]} /><meshStandardMaterial color="#fffaf0" roughness={0.9} /></mesh>
      <mesh position={[x, 1.08, -0.24]} castShadow><boxGeometry args={[0.62, 0.42, 0.08]} /><meshStandardMaterial color="#fffaf0" roughness={0.9} /></mesh>
    </group>)}
  </group>;
}

export function ShellArch({ position, rotation = 0, night = false }: {
  position: Vec3; rotation?: number; night?: boolean;
}) {
  const shellColor = night ? '#e7d7f2' : '#fff4f2';
  const pillarColor = night ? '#c8b8d6' : '#e8d7c6';
  return <group position={position} rotation={[0, rotation, 0]}>
    {[-1, 1].map((side) => <group key={side}>
      <mesh position={[side * 1.38, 0.85, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.16, 0.22, 1.7, 10]} />
        <meshStandardMaterial color={pillarColor} roughness={0.78} />
      </mesh>
      <mesh position={[side * 1.38, 0.14, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.26, 0.3, 0.28, 10]} />
        <meshStandardMaterial color="#d8c3a8" roughness={0.88} />
      </mesh>
      <mesh position={[side * 0.85, 1.55, 0]} rotation={[0, 0, side * 0.42]} castShadow>
        <torusGeometry args={[1.1, 0.2, 8, 20, Math.PI * 0.95]} />
        <meshStandardMaterial color={shellColor} roughness={0.55} metalness={0.08} emissive={night ? '#8d6aa0' : '#000000'} emissiveIntensity={night ? 0.25 : 0} />
      </mesh>
    </group>)}
    {Array.from({ length: 9 }, (_, index) => {
      const angle = Math.PI * (0.1 + (index / 8) * 0.8);
      return <mesh key={index} position={[Math.cos(angle) * 1.35, 1.55 + Math.sin(angle) * 1.35, 0.12]} scale={0.16}>
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color={index % 2 ? '#f7c6d6' : '#ffe8ef'} roughness={0.5} />
      </mesh>;
    })}
    <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1.7, 24]} /><meshStandardMaterial color={night ? '#3d3855' : '#efe2cd'} roughness={1} /></mesh>
  </group>;
}

export function MessageBottle({ position, onRead, night = false, index }: {
  position: Vec3; onRead: () => void; night?: boolean; index: number;
}) {
  return <group position={position} onClick={(event) => { event.stopPropagation(); onRead(); }} onPointerOver={() => { document.body.style.cursor = 'pointer'; }} onPointerOut={() => { document.body.style.cursor = ''; }}>
    <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.28, 0.42, 18]} /><meshBasicMaterial color={night ? '#ffd79a' : '#ffe6b8'} transparent opacity={0.55} depthWrite={false} toneMapped={false} /></mesh>
    <mesh position={[0, 0.28, 0]} rotation={[0.12, index * 0.7, 0.1]}><cylinderGeometry args={[0.1, 0.12, 0.42, 8]} /><meshStandardMaterial color="#cfe7d8" transparent opacity={0.72} roughness={0.15} metalness={0.1} emissive={night ? '#9fd8c0' : '#000000'} emissiveIntensity={night ? 0.7 : 0} /></mesh>
    <mesh position={[0, 0.55, 0]}><cylinderGeometry args={[0.05, 0.06, 0.14, 8]} /><meshStandardMaterial color="#9a6f4a" roughness={0.8} /></mesh>
    <mesh position={[0, 0.31, 0]}><boxGeometry args={[0.13, 0.24, 0.02]} /><meshStandardMaterial color="#fff6df" emissive={night ? '#ffe3a8' : '#000000'} emissiveIntensity={night ? 0.6 : 0} /></mesh>
  </group>;
}

export function MessageBottleField({ night = false, onRead }: { night?: boolean; onRead: (index: number) => void }) {
  return <group>
    {LOVE_BOTTLE_QUOTES.map((bottle, index) => <MessageBottle
      key={bottle.id}
      index={index}
      position={[bottle.x, getLoveGroundHeight(bottle.x, bottle.z) + 0.02, bottle.z]}
      onRead={() => onRead(index)}
      night={night}
    />)}
  </group>;
}

export function InfoHut({ position, rotation = 0, night = false }: {
  position: Vec3; rotation?: number; night?: boolean;
}) {
  return <group position={position} rotation={[0, rotation, 0]}>
    <mesh position={[0, 1.1, 0]} castShadow><boxGeometry args={[4.4, 2.2, 3.0]} /><meshStandardMaterial color={night ? '#c9b8a0' : '#f1dfc6'} roughness={0.9} /></mesh>
    <mesh position={[0, 2.45, 0]} rotation={[0, 0, 0.16]} castShadow><boxGeometry args={[4.9, 0.16, 3.5]} /><meshStandardMaterial color={night ? '#6b5a6a' : '#c98f6b'} roughness={0.9} /></mesh>
    <mesh position={[0, 1.0, 1.52]}><boxGeometry args={[3.0, 0.8, 0.1]} /><meshStandardMaterial color={night ? '#4a4158' : '#8a5a3c'} roughness={0.9} /></mesh>
    <mesh position={[0, 0.58, 1.72]} castShadow><boxGeometry args={[3.2, 0.14, 0.5]} /><meshStandardMaterial color="#b98559" roughness={0.9} /></mesh>
    <group position={[1.7, 0.0, 1.5]}>
      {[-0.3, 0.3].map((x) => <mesh key={x} position={[x, 0.65, 0]}><boxGeometry args={[0.06, 1.3, 0.06]} /><meshStandardMaterial color={WOOD_DARK} roughness={0.9} /></mesh>)}
      {[0.7, 1.0, 1.25].map((y, index) => <mesh key={y} position={[0, y, 0.02]} rotation={[0, 0, index % 2 ? 0.06 : -0.05]}><planeGeometry args={[0.5, 0.2]} /><meshStandardMaterial color={index % 2 ? '#ffe6a8' : '#f7b9c8'} roughness={0.9} /></mesh>)}
    </group>
  </group>;
}

export function IceCreamCart({ position, rotation = 0, night = false }: {
  position: Vec3; rotation?: number; night?: boolean;
}) {
  return <group position={position} rotation={[0, rotation, 0]}>
    <mesh position={[0, 0.85, 0]} castShadow><boxGeometry args={[1.7, 1.1, 0.95]} /><meshStandardMaterial color={night ? '#e6d2e0' : '#fff4ea'} roughness={0.8} /></mesh>
    <mesh position={[0, 1.55, 0]} rotation={[0, 0, 0]} castShadow><cylinderGeometry args={[0.9, 0.9, 0.12, 14, 1, false, 0, Math.PI]} /><meshStandardMaterial color={night ? '#b9a6d0' : '#f7c6d6'} roughness={0.8} /></mesh>
    {[-0.55, 0.55].map((x) => <mesh key={x} position={[x, 0.28, 0.4]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.24, 0.24, 0.16, 12]} /><meshStandardMaterial color="#5a4a52" roughness={0.9} /></mesh>)}
    {[0.5, 0.8, 1.1].map((y, index) => <mesh key={y} position={[0, y, 0.5]}><coneGeometry args={[0.13, 0.32, 8]} /><meshStandardMaterial color={['#f6c9a0', '#f7b9c8', '#a8d8c0'][index]} roughness={0.8} /></mesh>)}
  </group>;
}

export function CoastBackdrop({ night = false }: { night?: boolean }) {
  const waves = useMemo(() => Array.from({ length: 9 }, (_, index) => ({
    x: -66 + index * 1.8,
    z: 4 + Math.sin(index * 1.3) * 18,
    scale: 0.6 + (index % 3) * 0.2,
  })), []);
  return <group>
    {waves.map((wave, index) => <mesh key={index} position={[wave.x, -0.32, wave.z]} rotation={[-Math.PI / 2, 0, 0]} scale={wave.scale}>
      <ringGeometry args={[0.5, 0.62, 16]} />
      <meshBasicMaterial color={night ? '#6f9bd1' : '#e8f6fb'} transparent opacity={0.5} depthWrite={false} />
    </mesh>)}
    <mesh position={[-64, -0.62, 15]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[20, 60]} /><meshStandardMaterial color={night ? '#c9b8a0' : '#f0e2c8'} roughness={1} /></mesh>
  </group>;
}

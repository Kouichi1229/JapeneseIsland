'use client';

import { useMemo } from 'react';
import {
  LOVE_BOUNDS,
  LOVE_HIGHLAND,
  LOVE_STAGE,
} from './loveLayout';
import { LOVE_STAIR as STAIR_SPEC } from '../../../data/love/island';

type LoveTerrainProps = { night: boolean };

export default function LoveTerrain({ night }: LoveTerrainProps) {
  const width = LOVE_BOUNDS.maxX - LOVE_BOUNDS.minX;
  const depth = LOVE_BOUNDS.maxZ - LOVE_BOUNDS.minZ;
  const ground = night ? '#2c3048' : '#e7d5b8';
  const path = night ? '#4b4a62' : '#f2e6d2';
  const pathEdge = night ? '#5f5b78' : '#d9c3a0';

  return <group>
    <mesh position={[0, -0.04, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[width, depth]} />
      <meshStandardMaterial color={ground} roughness={1} />
    </mesh>

    <mesh position={[0, -0.75, -8]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[260, 220]} />
      <meshStandardMaterial color={night ? '#17263f' : '#a8d7e2'} roughness={0.3} metalness={0.1} />
    </mesh>

    <mesh position={[0, 0.012, 35]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[22, 40]} />
      <meshStandardMaterial color={night ? '#494866' : '#f6ead6'} roughness={0.95} />
    </mesh>
    {[22, 16.5, 11].map((radius) => <mesh key={radius} position={[0, 0.02, 35]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[radius - 0.18, radius, 48]} />
      <meshStandardMaterial color={night ? '#6b6486' : '#d9bf9b'} roughness={0.9} />
    </mesh>)}

    <PathBox x={0} z={0} width={6} depth={26} y={0.01} color={path} edge={pathEdge} night={night} />
    <PathBox x={-14} z={22} width={20} depth={5.4} y={0.01} color={path} edge={pathEdge} night={night} />
    <PathBox x={-30} z={22} width={14} depth={5.4} y={0.01} color={path} edge={pathEdge} night={night} />
    <PathBox x={16} z={20} width={16} depth={5.4} y={0.01} color={path} edge={pathEdge} night={night} />
    <PathBox x={42} z={4} width={6} depth={54} y={0.012} color={path} edge={pathEdge} night={night} />
    <PathBox x={26} z={-7} width={34} depth={5.4} y={0.01} color={path} edge={pathEdge} night={night} />
    <PathBox x={38} z={-12} width={5.4} depth={10} y={0.01} color={path} edge={pathEdge} night={night} />
    <PathBox x={0} z={-32} width={40} depth={5.4} y={6.01} color={night ? '#4b4a62' : '#f2e6d2'} edge={pathEdge} night={night} />

    <CoastGround night={night} />
    <Highland night={night} />
    <MarketGround night={night} />
    <StageGround night={night} />
  </group>;
}

function PathBox({ x, z, width, depth, y, color, edge, night }: {
  x: number; z: number; width: number; depth: number; y: number; color: string; edge: string; night: boolean;
}) {
  return <group>
    <mesh position={[x, y, z]} receiveShadow><boxGeometry args={[width, 0.04, depth]} /><meshStandardMaterial color={color} roughness={0.95} /></mesh>
    <mesh position={[x, y + 0.03, z]}><boxGeometry args={[width - 0.6, 0.015, depth - 0.6]} /><meshStandardMaterial color={night ? '#565472' : '#fff6e8'} roughness={0.9} transparent opacity={0.55} /></mesh>
    <mesh position={[x, y + 0.02, z + depth / 2]}><boxGeometry args={[width, 0.06, 0.14]} /><meshStandardMaterial color={edge} roughness={0.9} /></mesh>
    <mesh position={[x, y + 0.02, z - depth / 2]}><boxGeometry args={[width, 0.06, 0.14]} /><meshStandardMaterial color={edge} roughness={0.9} /></mesh>
  </group>;
}

function CoastGround({ night }: { night: boolean }) {
  return <group>
    <mesh position={[-46, -0.28, 15]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[40, 46]} /><meshStandardMaterial color={night ? '#3a3850' : '#f0e2c8'} roughness={1} /></mesh>
    <mesh position={[-37, 0.24, 15]} receiveShadow><boxGeometry args={[6.2, 0.12, 46]} /><meshStandardMaterial color={night ? '#6b5a6a' : '#c99a6a'} roughness={0.92} /></mesh>
    {Array.from({ length: 15 }, (_, index) => <mesh key={index} position={[-37, 0.31, -7 + index * 3.1]}><boxGeometry args={[6.0, 0.02, 0.12]} /><meshStandardMaterial color={night ? '#8a7a8a' : '#b98559'} roughness={0.9} /></mesh>)}
    <mesh position={[-62, -0.5, 15]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[10, 50]} /><meshStandardMaterial color={night ? '#26446b' : '#7fbfd6'} roughness={0.2} metalness={0.2} /></mesh>
  </group>;
}

function Highland({ night }: { night: boolean }) {
  const width = LOVE_HIGHLAND.maxX - LOVE_HIGHLAND.minX;
  const depth = LOVE_HIGHLAND.maxZ - LOVE_HIGHLAND.minZ;
  const centerZ = (LOVE_HIGHLAND.minZ + LOVE_HIGHLAND.maxZ) / 2;
  const steps = useMemo(() => Array.from({ length: STAIR_SPEC.steps }, (_, index) => {
    const top = ((index + 1) / STAIR_SPEC.steps) * STAIR_SPEC.height;
    const z = STAIR_SPEC.startZ - ((index + 0.5) / STAIR_SPEC.steps) * (STAIR_SPEC.startZ - STAIR_SPEC.endZ);
    return { top, z };
  }), []);
  return <group>
    <mesh position={[0, STAIR_SPEC.height / 2, centerZ]} receiveShadow castShadow><boxGeometry args={[width, STAIR_SPEC.height, depth]} /><meshStandardMaterial color={night ? '#3f3b52' : '#d9c3a0'} roughness={1} /></mesh>
    <mesh position={[0, STAIR_SPEC.height + 0.01, centerZ]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[width - 0.4, depth - 0.4]} /><meshStandardMaterial color={night ? '#414a52' : '#cfe0b8'} roughness={1} /></mesh>
    {steps.map((step, index) => <mesh key={index} position={[0, step.top / 2, step.z]} receiveShadow castShadow>
      <boxGeometry args={[STAIR_SPEC.halfWidth * 2, step.top, (STAIR_SPEC.startZ - STAIR_SPEC.endZ) / STAIR_SPEC.steps + 0.02]} />
      <meshStandardMaterial color={index % 2 ? (night ? '#6b6486' : '#e3d3b8') : (night ? '#5d5878' : '#efe2cb')} roughness={0.95} />
    </mesh>)}
    {[-1, 1].map((side) => <group key={side}>
      <mesh position={[side * (STAIR_SPEC.halfWidth + 0.15), 3.0, -18]} rotation={[Math.atan2(6, 10), 0, 0]}>
        <boxGeometry args={[0.12, 0.12, 11.8]} />
        <meshStandardMaterial color="#b8433f" roughness={0.85} />
      </mesh>
      {Array.from({ length: 7 }, (_, index) => {
        const z = -13.4 - index * 1.55;
        const y = ((13.4 + index * 1.55 - 13) / 10) * 6;
        return <mesh key={index} position={[side * (STAIR_SPEC.halfWidth + 0.15), y + 0.42, z]}><cylinderGeometry args={[0.055, 0.065, 0.84, 6]} /><meshStandardMaterial color="#a94335" roughness={0.85} /></mesh>;
      })}
    </group>)}
  </group>;
}

function MarketGround({ night }: { night: boolean }) {
  return <group>
    <mesh position={[42, 0.005, 12]} receiveShadow><boxGeometry args={[42, 0.03, 48]} /><meshStandardMaterial color={night ? '#4a4458' : '#e9d9c4'} roughness={0.98} /></mesh>
    {Array.from({ length: 12 }, (_, index) => <mesh key={index} position={[24 + index * 3.4, 0.025, 12]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.12, 48]} /><meshStandardMaterial color={night ? '#5f5a72' : '#d9c3a0'} roughness={0.95} /></mesh>)}
  </group>;
}

function StageGround({ night }: { night: boolean }) {
  return <group>
    <mesh position={[38, LOVE_STAGE.y - 0.02, -28]} receiveShadow><boxGeometry args={[30, 0.18, 28]} /><meshStandardMaterial color={night ? '#3a3850' : '#e3d3b8'} roughness={0.98} /></mesh>
    <mesh position={[38, LOVE_STAGE.y - 0.2, -42]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[30, 4]} /><meshStandardMaterial color={night ? '#4b4a62' : '#d9c3a0'} roughness={0.95} /></mesh>
  </group>;
}

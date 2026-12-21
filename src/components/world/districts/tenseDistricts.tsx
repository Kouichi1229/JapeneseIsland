'use client';

import type { ReactElement } from 'react';
import { C } from './palette';
import { Machiya, MachiyaStreet, ToriiGate, ShrineHall, GasshoHouse, MarketStall, DistrictGround, Boardwalk } from './structures';
import { PineTree, StoneLantern, Pond, HillDeck } from './nature';
import { LibertyStatue, RainbowBridge, FujiTVBuilding, DamWall, SnowWalls, SuspensionBridge, ChimeCorridor } from './props';

/** 時間・條件・推量・程度四島的街區模型 */
export function renderTenseDistrict(id: string): ReactElement | null {
  switch (id) {
    case 'time-spot-1':
      return <group>
        <DistrictGround radius={2.4} tone="#d6cdbb" />
        <mesh position={[0, 0.1, -0.3]} receiveShadow><boxGeometry args={[0.9, 0.2, 0.9]} /><meshStandardMaterial color={C.stone} roughness={0.96} flatShading /></mesh>
        <mesh position={[0, 0.85, -0.3]} castShadow><boxGeometry args={[0.7, 1.3, 0.7]} /><meshStandardMaterial color="#443632" roughness={0.98} flatShading /></mesh>
        <mesh position={[0, 1.5, -0.3]} rotation={[0, Math.PI / 4, 0]} scale={[0.62, 1, 0.62]}><coneGeometry args={[0.5, 0.5, 4]} /><meshStandardMaterial color="#34343a" roughness={0.86} flatShading /></mesh>
        <mesh position={[0, 1.85, -0.3]}><coneGeometry args={[0.06, 0.4, 5]} /><meshStandardMaterial color="#51443b" /></mesh>
        <mesh position={[0, 0.95, 0.06]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.22, 0.22, 0.08, 16]} /><meshStandardMaterial color="#bc9b5f" metalness={0.5} roughness={0.48} /></mesh>
        <mesh position={[0, 0.95, 0.11]}><boxGeometry args={[0.015, 0.13, 0.01]} /><meshStandardMaterial color="#3a2f2a" /></mesh>
        <mesh position={[0, 0.95, 0.11]} rotation={[0, 0, Math.PI / 2]}><boxGeometry args={[0.015, 0.09, 0.01]} /><meshStandardMaterial color="#3a2f2a" /></mesh>
        <Machiya position={[-1.65, 0, 1.1]} rotation={Math.PI / 2} width={0.9} height={1.0} body="#e9e1d2" roof="#24292e" noren="#35507a" kura />
        <Machiya position={[1.65, 0, 1.1]} rotation={-Math.PI / 2} width={0.9} height={0.95} body="#e9e1d2" roof="#24292e" noren="#7a4a6b" kura />
        <MarketStall position={[0, 0, 1.9]} awning="#c2452f" />
      </group>;
    case 'time-spot-2':
      return <group>
        <DistrictGround radius={2.7} tone="#d6cdbb" />
        <MachiyaStreet houses={4} body="#e9e1d2" roof="#24292e" noren="#35507a" kura glow />
        <mesh position={[0, 1.2, -2.5]}><boxGeometry args={[0.45, 1.2, 0.45]} /><meshStandardMaterial color="#443632" roughness={0.98} flatShading /></mesh>
        <mesh position={[0, 1.9, -2.5]} rotation={[0, Math.PI / 4, 0]} scale={[0.4, 1, 0.4]}><coneGeometry args={[0.5, 0.4, 4]} /><meshStandardMaterial color="#34343a" roughness={0.86} flatShading /></mesh>
        {[-1, 1].map((side) => <group key={`barrel-${side}`} position={[side * 1.7, 0, 2.15]}>
          <mesh position={[0, 0.22, 0]}><cylinderGeometry args={[0.19, 0.16, 0.44, 10]} /><meshStandardMaterial color="#d9c19a" roughness={0.92} flatShading /></mesh>
          <mesh position={[0, 0.22, 0]}><torusGeometry args={[0.19, 0.02, 4, 10]} /><meshStandardMaterial color="#8a6a42" /></mesh>
        </group>)}
        <StoneLantern position={[0, 0, 2.4]} scale={0.75} />
      </group>;
    case 'time-spot-3':
      return <group>
        <DistrictGround radius={2.5} tone="#d8cfc0" />
        <ToriiGate position={[0, 0, 2.1]} scale={0.75} />
        <ShrineHall position={[0, 0, -1.0]} scale={0.85} body="#f6ecd6" roof={C.vermilionDark} />
        <ChimeCorridor position={[0, 0, 0.6]} />
        <StoneLantern position={[-1.75, 0, -1.7]} scale={0.85} />
        <StoneLantern position={[1.75, 0, -1.7]} scale={0.85} />
      </group>;
    case 'condition-spot-1':
      return <group>
        <DistrictGround radius={2.7} tone="#dfe6e8" />
        <GasshoHouse position={[-1.15, 0, 0.4]} rotation={0.4} />
        <GasshoHouse position={[1.05, 0, -0.5]} rotation={-0.5} scale={0.9} />
        <GasshoHouse position={[0.15, 0, 1.5]} rotation={0.2} scale={0.75} />
        <PineTree position={[-1.85, 0, -1.6]} scale={0.9} color="#4a6b52" />
        <PineTree position={[1.9, 0, 1.3]} scale={0.85} color="#4a6b52" />
        <StoneLantern position={[1.8, 0, -1.7]} scale={0.8} />
      </group>;
    case 'condition-spot-2':
      return <group>
        <DistrictGround radius={2.4} tone="#dfe6e8" />
        <HillDeck height={1.4} body="#dbe9eb" />
        <mesh position={[0.9, 1.55, 0.9]}><cylinderGeometry args={[0.02, 0.02, 1.2, 4]} /><meshStandardMaterial color="#5a4a3a" /></mesh>
        <mesh position={[1.05, 2.1, 0.9]}><boxGeometry args={[0.3, 0.18, 0.02]} /><meshStandardMaterial color={C.vermilion} /></mesh>
        <PineTree position={[-1.7, 0, 1.1]} scale={0.9} color="#4a6b52" />
        <PineTree position={[1.7, 0, -0.9]} scale={0.8} color="#4a6b52" />
      </group>;
    case 'condition-spot-3':
      return <group>
        <DistrictGround radius={2.5} tone="#dbe3e6" />
        <mesh position={[0, 0.02, 0]}><boxGeometry args={[4.2, 0.05, 1.3]} /><meshStandardMaterial color="#6fb8c4" roughness={0.18} metalness={0.2} /></mesh>
        <SuspensionBridge span={3.6} />
        <PineTree position={[-1.85, 0, 1.5]} scale={0.95} color="#4a6b52" />
        <PineTree position={[1.85, 0, 1.5]} scale={0.9} color="#4a6b52" />
        <StoneLantern position={[-1.7, 0, -1.5]} scale={0.8} />
      </group>;
    case 'conjecture-spot-1':
      return <group>
        <DistrictGround radius={2.5} tone="#cfd3d6" />
        <FujiTVBuilding position={[0, 0, -0.6]} />
        <mesh position={[0, 0.03, 1.7]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[1.1, 14]} /><meshStandardMaterial color="#dfe2e4" roughness={0.9} flatShading /></mesh>
        {[-1, 1].map((side) => <mesh key={`lamp-${side}`} position={[side * 1.4, 0.35, 1.5]}>
          <cylinderGeometry args={[0.03, 0.04, 0.7, 5]} /><meshStandardMaterial color="#8d99a0" metalness={0.5} roughness={0.4} />
        </mesh>)}
        <PineTree position={[-1.9, 0, -1.6]} scale={0.85} />
        <PineTree position={[1.9, 0, -1.6]} scale={0.85} />
      </group>;
    case 'conjecture-spot-2':
      return <group>
        <DistrictGround radius={2.6} tone="#d5cdbb" />
        <LibertyStatue position={[-0.75, 0, -0.4]} rotation={0.2} />
        <Boardwalk position={[1.1, 0, 0.2]} rotation={Math.PI / 2} length={3.4} width={0.9} />
        <mesh position={[0, 0.01, 2.1]}><boxGeometry args={[4.4, 0.05, 0.8]} /><meshStandardMaterial color="#5ba9c4" roughness={0.16} metalness={0.2} /></mesh>
        {[-1.6, -0.8, 0, 0.8, 1.6].map((x) => <mesh key={`rail-${x}`} position={[x, 0.3, 1.7]}>
          <boxGeometry args={[0.05, 0.6, 0.05]} /><meshStandardMaterial color="#eef2f4" roughness={0.7} />
        </mesh>)}
        <mesh position={[0, 0.62, 1.7]}><boxGeometry args={[4.0, 0.05, 0.05]} /><meshStandardMaterial color="#eef2f4" roughness={0.7} /></mesh>
        <PineTree position={[1.9, 0, -1.7]} scale={0.9} />
      </group>;
    case 'conjecture-spot-3':
      return <group>
        <DistrictGround radius={2.6} tone="#d3d6d8" />
        <mesh position={[0, 0.01, 0]}><boxGeometry args={[4.6, 0.05, 1.5]} /><meshStandardMaterial color="#4f9fbe" roughness={0.16} metalness={0.2} /></mesh>
        <RainbowBridge span={4.2} />
        {[-1.7, 1.7].map((x) => <mesh key={`block-${x}`} position={[x, 0.4, -1.7]}>
          <boxGeometry args={[0.6, 0.8, 0.6]} /><meshStandardMaterial color="#9aa6ad" roughness={0.8} flatShading />
        </mesh>)}
        <PineTree position={[0, 0, -1.9]} scale={0.85} />
      </group>;
    case 'extent-spot-1':
      return <group>
        <DistrictGround radius={2.6} tone="#e8eef1" />
        <SnowWalls />
        <mesh position={[0, 0.55, -2.2]}><boxGeometry args={[1.5, 0.2, 0.03]} /><meshStandardMaterial color="#3f6fa8" roughness={0.85} /></mesh>
        <mesh position={[0, 1.2, -2.2]}><boxGeometry args={[1.5, 0.9, 0.2]} /><meshStandardMaterial color={C.snow} roughness={0.98} flatShading /></mesh>
        <StoneLantern position={[1.9, 0, 1.6]} scale={0.8} />
      </group>;
    case 'extent-spot-2':
      return <group>
        <DistrictGround radius={2.7} tone="#d3d5d2" />
        <DamWall />
        <mesh position={[0, 1.2, 1.9]}><boxGeometry args={[1.6, 0.06, 0.5]} /><meshStandardMaterial color="#8d8b82" roughness={0.9} /></mesh>
        <PineTree position={[-1.95, 0, 0.9]} scale={0.9} />
        <PineTree position={[1.95, 0, 0.9]} scale={0.9} />
      </group>;
    case 'extent-spot-3':
      return <group>
        <DistrictGround radius={2.5} tone="#e2e9ec" />
        <Pond radius={1.25} color="#4cc9d8" />
        {Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2;
          return <mesh key={`rim-${i}`} position={[Math.cos(a) * 1.35, 0.08, Math.sin(a) * 1.35]}>
            <dodecahedronGeometry args={[0.13 + (i % 3) * 0.03, 0]} /><meshStandardMaterial color={i % 2 ? '#7d786f' : '#9a958b'} roughness={0.98} flatShading />
          </mesh>;
        })}
        <mesh position={[-1.6, 0.6, -1.5]}><coneGeometry args={[0.7, 1.6, 6]} /><meshStandardMaterial color="#e8f3f7" roughness={0.96} flatShading /></mesh>
        <mesh position={[1.6, 0.5, -1.4]}><coneGeometry args={[0.6, 1.3, 6]} /><meshStandardMaterial color="#dce9ee" roughness={0.96} flatShading /></mesh>
        <StoneLantern position={[1.8, 0, 1.6]} scale={0.8} />
      </group>;
    default:
      return null;
  }
}

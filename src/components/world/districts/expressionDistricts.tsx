'use client';

import type { ReactElement } from 'react';
import { C } from './palette';
import { Machiya, ToriiGate, ShrineHall, DistrictGround } from './structures';
import { SakuraTree, PineTree, BambooGrove, StoneLantern, Pond, VolcanoRocks } from './nature';
import { SteamPuffs, OnsenPool, PirateShip } from './props';

/** 語態・擬聲擬態兩島的街區模型 */
export function renderExpressionDistrict(id: string): ReactElement | null {
  switch (id) {
    case 'voice-spot-1':
      return <group>
        <DistrictGround radius={2.6} tone="#d3cbb8" />
        <mesh position={[0, 0.01, 0]}><boxGeometry args={[4.6, 0.05, 1.7]} /><meshStandardMaterial color="#5aa8c0" roughness={0.18} metalness={0.2} /></mesh>
        <mesh position={[0, 0.42, 0]} castShadow><boxGeometry args={[4.4, 0.12, 0.7]} /><meshStandardMaterial color="#a46b45" roughness={0.92} flatShading /></mesh>
        {[-2.0, -1.0, 0, 1.0, 2.0].map((x) => <mesh key={`post-${x}`} position={[x, 0.66, 0]}>
          <cylinderGeometry args={[0.05, 0.06, 0.5, 5]} /><meshStandardMaterial color="#7d5237" roughness={0.9} />
        </mesh>)}
        {[-1, 1].map((side) => <mesh key={`rail-${side}`} position={[0, 0.86, side * 0.32]}>
          <boxGeometry args={[4.4, 0.06, 0.06]} /><meshStandardMaterial color="#b9815a" roughness={0.9} />
        </mesh>)}
        <SakuraTree position={[-1.9, 0, 1.7]} scale={0.95} />
        <PineTree position={[1.9, 0, 1.7]} scale={0.9} />
        <StoneLantern position={[1.9, 0, -1.5]} scale={0.85} />
      </group>;
    case 'voice-spot-2':
      return <group>
        <DistrictGround radius={2.6} tone="#c9c7b0" />
        <mesh position={[0, 0.03, 0]} receiveShadow><boxGeometry args={[1.1, 0.06, 4.6]} /><meshStandardMaterial color="#cfc7b5" roughness={0.98} flatShading /></mesh>
        <BambooGrove stalks={[-1.15, -0.85, 0.85, 1.15].flatMap((x) => [-1.8, -1.1, -0.4, 0.4, 1.1, 1.8].map((z) => ({ x, z, height: 2.2 + ((z * 3) % 5) * 0.14, lean: x * 0.1 })))} />
        <StoneLantern position={[0, 0, 2.0]} scale={0.8} />
      </group>;
    case 'voice-spot-3':
      return <group>
        <DistrictGround radius={2.6} tone="#d3cbb8" />
        <Pond position={[0.5, 0, 0.8]} radius={1.1} color="#5fb4bd" />
        <ShrineHall position={[-0.25, 0, -1.4]} scale={0.95} body="#f0e8d8" roof="#3b4a48" width={1.6} height={0.85} />
        <PineTree position={[1.9, 0, -1.6]} scale={1.0} />
        <PineTree position={[-1.8, 0, 1.4]} scale={0.9} />
        <SakuraTree position={[1.85, 0, 1.7]} scale={0.75} color={C.maple} />
        <StoneLantern position={[-1.6, 0, -0.2]} scale={0.8} />
      </group>;
    case 'onoma-spot-1':
      return <group>
        <DistrictGround radius={2.6} tone="#d8cfbe" />
        <OnsenPool position={[0.15, 0, 0.5]} radius={1.0} />
        <Machiya position={[-1.6, 0, -1.5]} rotation={0.7} width={1.3} height={1.15} body="#8a6246" roof="#3f4a4c" noren="#3f6fa8" />
        {[-1, 1].map((side) => <mesh key={`fence-${side}`} position={[side * 1.5, 0.25, 1.7]}>
          <boxGeometry args={[1.3, 0.5, 0.06]} /><meshStandardMaterial color={C.wood} roughness={0.94} flatShading />
        </mesh>)}
        <SteamPuffs position={[0.15, 0.3, 0.5]} scale={1.3} />
        <StoneLantern position={[1.75, 0, -0.9]} scale={0.8} />
      </group>;
    case 'onoma-spot-2':
      return <group>
        <DistrictGround radius={2.6} tone="#cfc7b8" />
        <Pond radius={1.85} color={C.waterDeep} />
        <ToriiGate position={[-1.05, 0.06, 0.6]} scale={0.7} />
        <PirateShip position={[0.7, 0.06, 0.1]} rotation={0.7} scale={0.9} />
        <PineTree position={[-1.9, 0, -1.6]} scale={0.95} />
        <PineTree position={[1.9, 0, -1.6]} scale={0.9} />
        <StoneLantern position={[1.8, 0, 1.6]} scale={0.8} />
      </group>;
    case 'onoma-spot-3':
      return <group>
        <DistrictGround radius={2.6} tone="#8a7f6c" />
        <VolcanoRocks />
        {[-0.6, 0.6].map((x) => <mesh key={`pylon-${x}`} position={[x, 0.9, -1.8]}>
          <boxGeometry args={[0.09, 1.8, 0.09]} /><meshStandardMaterial color="#9aa6ad" metalness={0.4} roughness={0.5} />
        </mesh>)}
        <mesh position={[0, 1.7, -1.8]}><boxGeometry args={[1.3, 0.08, 0.12]} /><meshStandardMaterial color="#9aa6ad" metalness={0.4} roughness={0.5} /></mesh>
        <mesh position={[0.35, 1.5, -1.8]}><boxGeometry args={[0.24, 0.2, 0.24]} /><meshStandardMaterial color="#d9534f" roughness={0.7} /></mesh>
        <StoneLantern position={[1.9, 0, 1.4]} scale={0.8} />
      </group>;
    default:
      return null;
  }
}

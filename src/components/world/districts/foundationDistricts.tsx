'use client';

import type { ReactElement } from 'react';
import { C } from './palette';
import { Machiya, MachiyaStreet, ToriiGate, ToriiCorridor, ShrineHall, CastleKeep, MarketStall, TeaHouse, DistrictGround, FoxStatue, Boardwalk } from './structures';
import { SakuraTree, PineTree, StoneLantern, Pond, HillDeck } from './nature';
import { WoodenBoat, RiceScoopMonument } from './props';

/** 假名・助詞・動詞三島的街區模型 */
export function renderFoundationDistrict(id: string): ReactElement | null {
  switch (id) {
    case 'kana-spot-1':
      return <group>
        <DistrictGround radius={2.5} tone="#d8cec0" />
        <ToriiCorridor count={9} spacing={0.55} startZ={-2.2} />
        <ShrineHall position={[0, 0, -2.95]} scale={0.8} body="#f7ecd7" roof={C.vermilionDark} />
        <FoxStatue position={[-0.95, 0, 1.75]} rotation={0.35} />
        <FoxStatue position={[0.95, 0, 1.75]} rotation={-0.35} />
        <StoneLantern position={[-1.45, 0, -0.55]} scale={0.9} />
        <StoneLantern position={[1.45, 0, -0.55]} scale={0.9} />
      </group>;
    case 'kana-spot-2':
      return <group>
        <DistrictGround radius={2.5} tone="#d3cbb8" />
        <mesh position={[0, 0.02, 0]}><boxGeometry args={[1.8, 0.05, 4.5]} /><meshStandardMaterial color={C.water} roughness={0.16} metalness={0.2} /></mesh>
        {[-1, 1].map((side) => <mesh key={`bank-${side}`} position={[side * 1.0, 0.07, 0]} receiveShadow>
          <boxGeometry args={[0.22, 0.16, 4.5]} /><meshStandardMaterial color={C.stoneMid} roughness={0.98} flatShading />
        </mesh>)}
        <WoodenBoat position={[0.1, 0.04, 0.6]} rotation={0.18} />
        <mesh position={[0, 0.55, -1.5]}><boxGeometry args={[2.1, 0.09, 0.5]} /><meshStandardMaterial color={C.wood} roughness={0.92} flatShading /></mesh>
        {[-1, 1].map((side) => <mesh key={`bridge-rail-${side}`} position={[0, 0.75, -1.5 + side * 0.24]}>
          <boxGeometry args={[2.1, 0.05, 0.04]} /><meshStandardMaterial color={C.woodDark} />
        </mesh>)}
        <Machiya position={[-1.75, 0, 1.5]} rotation={Math.PI / 2} width={0.85} height={1.0} noren="#3f6fa8" />
        <Machiya position={[-1.75, 0, 0.4]} rotation={Math.PI / 2} width={0.85} height={0.9} noren="#7a4a6b" />
        <SakuraTree position={[1.7, 0, -1.6]} scale={0.9} color="#9bc48a" />
        <PineTree position={[1.75, 0, 1.7]} scale={0.95} />
      </group>;
    case 'kana-spot-3':
      return <group>
        <DistrictGround radius={2.6} tone="#d9d0c0" />
        <MachiyaStreet houses={4} body="#efe8d8" roof={C.black} noren="#3f5f8a" kura />
        {[-1, 1].map((side) => <group key={`barrel-${side}`} position={[side * 1.55, 0, 1.85]}>
          <mesh position={[0, 0.22, 0]}><cylinderGeometry args={[0.19, 0.16, 0.44, 10]} /><meshStandardMaterial color="#d9c19a" roughness={0.92} flatShading /></mesh>
          <mesh position={[0, 0.22, 0]}><torusGeometry args={[0.19, 0.02, 4, 10]} /><meshStandardMaterial color="#8a6a42" /></mesh>
          <mesh position={[0, 0.42, 0]}><cylinderGeometry args={[0.12, 0.12, 0.03, 8]} /><meshStandardMaterial color="#e7d3b0" /></mesh>
        </group>)}
        <mesh position={[0, 1.35, -2.1]}><cylinderGeometry args={[0.03, 0.03, 1.2, 4]} /><meshStandardMaterial color={C.woodDark} /></mesh>
        <mesh position={[0, 1.9, -2.1]}><sphereGeometry args={[0.19, 8, 7]} /><meshStandardMaterial color="#4f6b3c" roughness={0.95} flatShading /></mesh>
        <StoneLantern position={[0, 0, 2.3]} scale={0.8} />
      </group>;
    case 'particle-spot-1':
      return <group>
        <DistrictGround radius={2.5} tone="#cfc7b8" />
        <Pond position={[0, 0, 0.2]} radius={2.0} color={C.waterDeep} />
        <ToriiGate position={[0, 0.06, 0.7]} scale={1.7} />
        <Boardwalk position={[0, 0, 1.5]} length={1.6} width={0.8} />
        <ShrineHall position={[0, 0, -1.85]} scale={0.9} body="#f6ecd6" roof={C.vermilionDark} width={1.5} />
        <StoneLantern position={[-1.6, 0, -0.9]} scale={0.85} />
        <StoneLantern position={[1.6, 0, -0.9]} scale={0.85} />
      </group>;
    case 'particle-spot-2':
      return <group>
        <DistrictGround radius={2.4} tone="#c9cfb8" />
        <HillDeck height={1.3} body="#4f6b4a" />
        <ToriiGate position={[0, 1.36, 0.5]} scale={0.4} />
        <PineTree position={[-1.6, 0, 0.9]} scale={1.1} />
        <PineTree position={[1.5, 0, 0.4]} scale={0.95} />
        <PineTree position={[0.6, 0, 1.7]} scale={0.8} />
        <StoneLantern position={[-1.4, 0, -1.4]} scale={0.8} />
      </group>;
    case 'particle-spot-3':
      return <group>
        <DistrictGround radius={2.6} tone="#d8cec0" />
        <MachiyaStreet houses={3} body="#efe6d2" roof={C.black} noren="#2f4a6b" />
        <RiceScoopMonument position={[0, 0, 2.1]} scale={0.9} />
        <MarketStall position={[-1.75, 0, -1.9]} rotation={Math.PI / 2} awning="#c2452f" />
        <MarketStall position={[1.75, 0, -1.9]} rotation={-Math.PI / 2} awning="#3f6fa8" />
      </group>;
    case 'verb-spot-1':
      return <group>
        <DistrictGround radius={2.6} tone="#d5ccb9" />
        <CastleKeep position={[0, 0, -0.7]} scale={0.95} />
        {[-1, 1].map((side) => <mesh key={`wall-${side}`} position={[side * 1.35, 0.35, 1.5]} rotation={[0, side * 0.12, 0]}>
          <boxGeometry args={[1.1, 0.7, 0.3]} /><meshStandardMaterial color="#e8e2d5" roughness={0.94} flatShading />
        </mesh>)}
        <mesh position={[0, 0.5, 1.5]}><boxGeometry args={[1.6, 0.14, 0.36]} /><meshStandardMaterial color={C.roof} roughness={0.9} flatShading /></mesh>
        <mesh position={[0, 0.28, 1.5]}><boxGeometry args={[0.8, 0.5, 0.14]} /><meshStandardMaterial color="#4a3a2f" /></mesh>
        <PineTree position={[-1.9, 0, -1.6]} scale={1.1} />
        <PineTree position={[1.9, 0, -1.4]} scale={1.0} />
        <PineTree position={[-1.6, 0, 2.1]} scale={0.8} />
      </group>;
    case 'verb-spot-2':
      return <group>
        <DistrictGround radius={2.5} tone="#cfc7b0" />
        <Pond position={[0.1, 0, 0.3]} radius={1.2} color="#67b8be" />
        <mesh position={[-0.9, 0.5, 0.2]} rotation={[0, 0.5, 0]}><boxGeometry args={[1.6, 0.08, 0.42]} /><meshStandardMaterial color={C.wood} roughness={0.92} flatShading /></mesh>
        {[-1, 1].map((side) => <mesh key={`rail-${side}`} position={[-0.9, 0.68, 0.2 + side * 0.2]} rotation={[0, 0.5, 0]}>
          <boxGeometry args={[1.6, 0.04, 0.04]} /><meshStandardMaterial color={C.woodDark} />
        </mesh>)}
        <TeaHouse position={[-1.25, 0, -1.5]} rotation={0.6} scale={0.85} />
        <PineTree position={[1.55, 0, -1.4]} scale={1.0} />
        <StoneLantern position={[1.6, 0, 1.2]} scale={0.8} />
        <SakuraTree position={[1.7, 0, 0.1]} scale={0.7} color={C.pinkPale} />
      </group>;
    case 'verb-spot-3':
      return <group>
        <DistrictGround radius={2.5} tone="#cdc5b2" />
        {[0, 1, 2].map((i) => <mesh key={`step-${i}`} position={[0, 0.05 + i * 0.08, 2.2 - i * 0.28]} receiveShadow>
          <boxGeometry args={[1.5 - i * 0.1, 0.09, 0.3]} /><meshStandardMaterial color={C.stone} roughness={0.98} flatShading />
        </mesh>)}
        <ShrineHall position={[0, 0.18, -0.9]} scale={1.0} body="#f2e6cf" roof="#4a3f36" width={1.5} height={0.9} />
        <ToriiGate position={[0, 0, 1.9]} scale={0.8} />
        <PineTree position={[-1.7, 0, -1.7]} scale={1.0} />
        <PineTree position={[1.7, 0, -1.6]} scale={0.9} />
      </group>;
    default:
      return null;
  }
}

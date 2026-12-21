'use client';

import type { ReactElement } from 'react';
import { C } from './palette';
import { ToriiGate, ShrineHall, DistrictGround } from './structures';
import { SakuraTree, PineTree, StoneLantern, KotojiLantern, YukitsuriPine, Pond, Waterfall } from './nature';

/** 敬語・挑戰兩島的街區模型 */
export function renderMasteryDistrict(id: string): ReactElement | null {
  switch (id) {
    case 'keigo-spot-1':
      return <group>
        <DistrictGround radius={2.6} tone="#e8eef1" />
        <Pond position={[0, 0, 0.7]} radius={1.15} color="#6fb7c4" />
        <KotojiLantern position={[1.15, 0, 0.7]} rotation={-0.5} scale={1.35} />
        <PineTree position={[-1.7, 0, -1.3]} scale={0.9} />
        <StoneLantern position={[-1.6, 0, 1.1]} scale={0.8} />
        <SakuraTree position={[1.7, 0, -1.4]} scale={0.7} color={C.pinkPale} />
      </group>;
    case 'keigo-spot-2':
      return <group>
        <DistrictGround radius={2.6} tone="#e8eef1" />
        <YukitsuriPine position={[0, 0, -0.35]} scale={1.15} />
        <StoneLantern position={[1.7, 0, 1.3]} scale={0.85} />
        <StoneLantern position={[-1.7, 0, 1.3]} scale={0.85} />
        <mesh position={[0, 0.03, 1.4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[0.5, 6]} />
          <meshStandardMaterial color={C.stoneMid} roughness={0.98} flatShading />
        </mesh>
      </group>;
    case 'keigo-spot-3':
      return <group>
        <DistrictGround radius={2.6} tone="#e8eef1" />
        <Pond position={[0, 0, 0.35]} radius={1.55} color="#6fb7c4" />
        <group position={[0, 0, -0.45]}>
          <mesh position={[0, 0.06, 0]} castShadow><boxGeometry args={[1.05, 0.12, 0.92]} /><meshStandardMaterial color={C.woodLight} roughness={0.92} flatShading /></mesh>
          {[-0.42, 0.42].flatMap((x) => [-0.34, 0.34].map((z) => <mesh key={`tei-post-${x}-${z}`} position={[x, 0.37, z]}>
            <cylinderGeometry args={[0.045, 0.055, 0.6, 5]} />
            <meshStandardMaterial color={C.wood} roughness={0.94} flatShading />
          </mesh>))}
          <mesh position={[0, 0.69, 0]} castShadow><boxGeometry args={[1.28, 0.08, 1.08]} /><meshStandardMaterial color={C.roof} roughness={0.86} flatShading /></mesh>
          <mesh position={[0, 0.75, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[0.94, 0.34, 4]} /><meshStandardMaterial color={C.roof} roughness={0.82} flatShading /></mesh>
          <mesh position={[0, 0.95, 0]}><sphereGeometry args={[0.07, 6, 5]} /><meshStandardMaterial color={C.gold} metalness={0.5} roughness={0.45} /></mesh>
        </group>
        {Array.from({ length: 5 }, (_, index) => <mesh key={`tei-bridge-${index}`} position={[0, 0.04, 0.08 + index * 0.24]}>
          <boxGeometry args={[0.62, 0.06, 0.22]} />
          <meshStandardMaterial color={index % 2 ? C.wood : C.woodLight} roughness={0.94} flatShading />
        </mesh>)}
        {[-0.36, 0.36].map((x) => <mesh key={`tei-rail-${x}`} position={[x, 0.15, 0.56]}>
          <boxGeometry args={[0.045, 0.05, 1.1]} />
          <meshStandardMaterial color={C.woodDark} roughness={0.92} />
        </mesh>)}
        {[-0.36, 0.36].flatMap((x) => [0.08, 0.56, 1.04].map((z) => <mesh key={`tei-railpost-${x}-${z}`} position={[x, 0.1, z]}>
          <boxGeometry args={[0.045, 0.22, 0.045]} />
          <meshStandardMaterial color={C.woodDark} roughness={0.92} />
        </mesh>))}
        <PineTree position={[-1.8, 0, -1.5]} scale={0.8} />
        <StoneLantern position={[1.7, 0, 1.2]} scale={0.8} />
      </group>;
    case 'challenge-spot-1':
      return <group>
        <DistrictGround radius={2.7} tone="#e8eef1" />
        <mesh position={[0, 0.6, -0.4]} castShadow><coneGeometry args={[1.5, 1.2, 9]} /><meshStandardMaterial color="#4a6a94" roughness={0.95} flatShading /></mesh>
        <mesh position={[0, 1.15, -0.4]}><coneGeometry args={[0.85, 0.9, 9]} /><meshStandardMaterial color={C.snow} roughness={0.98} flatShading /></mesh>
        <ShrineHall position={[0, 1.4, -0.4]} scale={0.55} body="#f4e6c8" roof={C.vermilionDark} width={1.0} height={0.7} />
        <ToriiGate position={[0, 1.42, 0.45]} scale={0.35} />
        <mesh position={[0, 2.15, -0.45]}><sphereGeometry args={[0.14, 10, 8]} /><meshStandardMaterial color="#ffe08a" emissive="#ffc247" emissiveIntensity={1.6} /></mesh>
        <mesh position={[0, 2.15, -0.45]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.26, 0.02, 4, 20]} /><meshStandardMaterial color="#ffd873" emissive="#ffbe3d" emissiveIntensity={1.2} metalness={0.4} /></mesh>
        <StoneLantern position={[1.9, 0, 1.5]} scale={0.85} />
        <StoneLantern position={[-1.9, 0, 1.5]} scale={0.85} />
      </group>;
    case 'challenge-spot-2':
      return <group>
        <DistrictGround radius={2.6} tone="#d5cdbb" />
        <ShrineHall position={[0, 0, -1.1]} scale={1.05} body="#f3e7cf" roof="#5c6b52" width={1.5} height={0.9} />
        <ToriiGate position={[0, 0, 1.9]} scale={0.9} />
        <Pond position={[1.3, 0, 0.9]} radius={0.6} color="#5fc7d8" />
        <SakuraTree position={[-1.75, 0, 0.8]} scale={0.95} />
        <SakuraTree position={[1.8, 0, -1.7]} scale={0.8} color={C.pinkPale} />
        <StoneLantern position={[-1.5, 0, -1.8]} scale={0.85} />
      </group>;
    case 'challenge-spot-3':
      return <group>
        <DistrictGround radius={2.6} tone="#cfd3cf" />
        <Waterfall />
        <PineTree position={[-1.8, 0, 1.4]} scale={1.0} />
        <PineTree position={[1.8, 0, 1.3]} scale={0.95} />
        <StoneLantern position={[1.75, 0, -0.9]} scale={0.8} />
      </group>;
    default:
      return null;
  }
}

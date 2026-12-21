'use client';

import type { ReactElement } from 'react';
import { C } from './palette';
import { Machiya, ShrineHall, Pagoda, MarketStall, TeaHouse, DistrictGround, Boardwalk } from './structures';
import { SakuraTree, PineTree, StoneLantern, Pond, RockGarden, FlowerField, Deer } from './nature';
import { Windmill } from './props';

/** 形容詞・理由・對比三島的街區模型 */
export function renderModifierDistrict(id: string): ReactElement | null {
  switch (id) {
    case 'adj-spot-1':
      return <group>
        <DistrictGround radius={2.6} tone="#cfd3ae" />
        <FlowerField />
        <Machiya position={[-1.85, 0, -1.5]} rotation={0.55} width={1.1} height={1.0} body="#e9d8b8" roof="#6b4b45" noren="#8a5a8f" />
        <Windmill position={[1.7, 0, -1.55]} scale={0.9} />
        <SakuraTree position={[1.9, 0, 0.4]} scale={0.7} color="#f7d36b" />
        <MarketStall position={[0, 0, 2.1]} awning="#9b72b0" />
      </group>;
    case 'adj-spot-2':
      return <group>
        <DistrictGround radius={2.5} tone="#c8c6b4" />
        <Boardwalk length={4.0} width={0.9} />
        <Machiya position={[-1.35, 0, -1.2]} rotation={Math.PI / 2} width={0.9} height={0.9} body="#7a5237" roof="#4a3a2f" noren="#d9a04f" lantern />
        <Machiya position={[-1.35, 0, 0.1]} rotation={Math.PI / 2} width={0.9} height={1.0} body="#8a6246" roof="#4a3a2f" noren="#7fa9c9" />
        <Machiya position={[1.35, 0, -0.6]} rotation={-Math.PI / 2} width={0.9} height={0.95} body="#7a5237" roof="#4a3a2f" noren="#c2452f" />
        <Machiya position={[1.35, 0, 0.7]} rotation={-Math.PI / 2} width={0.9} height={1.05} body="#8a6246" roof="#4a3a2f" noren="#f3c74f" />
        {[-1, 1].map((side) => <PineTree key={`pine-${side}`} position={[side * 1.9, 0, -1.9]} scale={0.9} color={C.greenDark} />)}
      </group>;
    case 'adj-spot-3':
      return <group>
        <DistrictGround radius={2.5} tone="#c8d3a8" />
        <Windmill position={[-0.7, 0, -0.6]} scale={1.1} />
        <Machiya position={[1.5, 0, -1.2]} rotation={-0.6} width={1.0} height={0.9} body="#f4f1e6" roof="#8a5a4a" noren="#6b9a5e" lantern={false} />
        {Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2;
          return <mesh key={`fence-${i}`} position={[Math.cos(a) * 2.05, 0.18, Math.sin(a) * 2.05]} rotation={[0, -a, 0]}>
            <boxGeometry args={[0.05, 0.36, 0.05]} /><meshStandardMaterial color={C.woodLight} roughness={0.94} />
          </mesh>;
        })}
        {[[1.0, 0.3], [1.6, 1.1], [0.4, 1.5]].map(([x, z], i) => <group key={`sheep-${i}`} position={[x, 0, z]}>
          <mesh position={[0, 0.2, 0]}><dodecahedronGeometry args={[0.18, 0]} /><meshStandardMaterial color="#f7f4ec" roughness={0.95} flatShading /></mesh>
          <mesh position={[0.18, 0.28, 0]}><sphereGeometry args={[0.09, 8, 6]} /><meshStandardMaterial color="#3a3634" roughness={0.9} /></mesh>
        </group>)}
      </group>;
    case 'reason-spot-1':
      return <group>
        <DistrictGround radius={2.5} tone="#cfc9b4" />
        <Pond position={[0.45, 0, 0.9]} radius={1.1} color="#64b9be" />
        <group position={[-0.35, 0, -1.0]}>
          {[0, 1].map((i) => <group key={`tier-${i}`} position={[0, i * 0.62, 0]}>
            <mesh position={[0, 0.3, 0]} castShadow><boxGeometry args={[1.5 - i * 0.36, 0.58, 1.15 - i * 0.28]} /><meshStandardMaterial color="#d9ae42" metalness={0.68} roughness={0.28} flatShading /></mesh>
            <mesh position={[0, 0.64, 0]} rotation={[0, Math.PI / 4, 0]} scale={[(1.02 - i * 0.22) * 1.414, 1, (0.84 - i * 0.2) * 1.414]}>
              <coneGeometry args={[0.5, 0.28, 4]} /><meshStandardMaterial color="#54433c" roughness={0.85} flatShading />
            </mesh>
          </group>)}
          <mesh position={[0, 1.6, 0]}><coneGeometry args={[0.07, 0.34, 5]} /><meshStandardMaterial color="#f4d16b" emissive="#f0c13e" emissiveIntensity={0.8} metalness={0.6} /></mesh>
          <mesh position={[0, 0.66, 0.6]}><boxGeometry args={[0.9, 0.4, 0.03]} /><meshStandardMaterial color="#8a6a3a" roughness={0.5} metalness={0.4} /></mesh>
        </group>
        <PineTree position={[1.7, 0, -1.6]} scale={1.0} />
        <PineTree position={[-1.7, 0, 1.2]} scale={0.9} />
        <StoneLantern position={[1.65, 0, 1.5]} scale={0.8} />
      </group>;
    case 'reason-spot-2':
      return <group>
        <DistrictGround radius={2.5} tone="#d8d0bd" />
        <RockGarden />
        <TeaHouse position={[0, 0, 2.0]} rotation={Math.PI} scale={0.8} />
        <PineTree position={[-1.9, 0, 1.4]} scale={0.85} />
        <PineTree position={[1.9, 0, 1.5]} scale={0.8} />
      </group>;
    case 'reason-spot-3':
      return <group>
        <DistrictGround radius={2.5} tone="#d5cebc" />
        <Pagoda position={[0, 0, -0.7]} scale={1.0} />
        <SakuraTree position={[-1.75, 0, 0.9]} scale={0.95} />
        <SakuraTree position={[1.75, 0, 0.9]} scale={0.9} />
        <SakuraTree position={[-1.5, 0, 2.1]} scale={0.7} color={C.pinkPale} />
        <SakuraTree position={[1.5, 0, 2.1]} scale={0.75} color={C.pinkPale} />
      </group>;
    case 'contrast-spot-1':
      return <group>
        <DistrictGround radius={2.5} tone="#d2c9b4" />
        <Pagoda position={[0, 0, -0.6]} scale={1.05} body="#7a4a3a" />
        <Deer position={[1.45, 0, 1.5]} rotation={-0.6} scale={0.85} />
        <Deer position={[-1.3, 0, 1.9]} rotation={0.9} scale={0.7} />
        <PineTree position={[-1.8, 0, -1.4]} scale={1.0} color={C.maple} />
        <StoneLantern position={[1.7, 0, -1.2]} scale={0.8} />
      </group>;
    case 'contrast-spot-2':
      return <group>
        <DistrictGround radius={2.6} tone="#b9cf9a" />
        <Deer position={[-0.7, 0, 0.4]} rotation={0.5} scale={0.95} />
        <Deer position={[0.8, 0, -0.3]} rotation={-0.8} scale={0.85} />
        <Deer position={[0.1, 0, 1.4]} rotation={2.4} scale={0.7} />
        <SakuraTree position={[-1.8, 0, -1.5]} scale={1.0} color="#f7c6d3" />
        <PineTree position={[1.8, 0, -1.6]} scale={0.95} />
        <StoneLantern position={[1.7, 0, 1.4]} scale={0.85} />
      </group>;
    case 'contrast-spot-3':
      return <group>
        <DistrictGround radius={2.6} tone="#d2c9b4" />
        <mesh position={[0, 0.09, 0.4]} receiveShadow><boxGeometry args={[2.4, 0.18, 1.4]} /><meshStandardMaterial color={C.stone} roughness={0.98} flatShading /></mesh>
        <ShrineHall position={[0, 0.18, 0.3]} scale={1.1} body="#a9784c" roof="#3a3b3c" width={2.1} height={1.2} depth={1.0} />
        {[-1, 1].map((side) => <mesh key={`pillar-${side}`} position={[side * 1.0, 0.7, 0.95]}>
          <cylinderGeometry args={[0.1, 0.12, 1.1, 6]} /><meshStandardMaterial color="#8a5a3a" roughness={0.94} flatShading />
        </mesh>)}
        <StoneLantern position={[-1.75, 0, 1.8]} scale={1.0} />
        <StoneLantern position={[1.75, 0, 1.8]} scale={1.0} />
        <PineTree position={[1.9, 0, -1.4]} scale={0.9} />
      </group>;
    default:
      return null;
  }
}

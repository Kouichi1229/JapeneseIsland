'use client';

import { useMemo } from 'react';
import { LOVE_BRIDGES } from '../../../data/love/island';
import { Bench, Lantern } from './lovePropsCore';
import { BookstoreTownhouse, CanalBridge, CanalWater, LanternCanopy, YataiStall } from './lovePropsMarket';
import { AudienceBenches, BayWater, StarStage } from './lovePropsStage';
import { loveCanalPointAt } from './loveLayout';

export function LoveMarketZone({ night }: { night: boolean }) {
  const bridges = useMemo(() => LOVE_BRIDGES.map((t) => {
    const point = loveCanalPointAt(t);
    return { point, rotation: Math.atan2(point.tangent.x, point.tangent.z) };
  }), []);
  return <group>
    <CanalWater night={night} />
    {bridges.map((bridge, index) => <CanalBridge key={index} point={bridge.point} rotation={bridge.rotation} night={night} />)}
    <YataiStall position={[48, 0, 21]} rotation={-Math.PI / 2} variant="takoyaki" night={night} />
    <YataiStall position={[48, 0, 10]} rotation={-Math.PI / 2} variant="goldfish" night={night} />
    <YataiStall position={[49, 0, 6]} rotation={-Math.PI / 2} variant="glass" night={night} />
    <YataiStall position={[48, 0, -2]} rotation={-Math.PI / 2} variant="apple" night={night} />
    <YataiStall position={[28, 0, 26]} rotation={Math.PI / 2} variant="apple" night={night} />
    <BookstoreTownhouse position={[55, 0, 30]} rotation={-0.35} night={night} />
    <LanternCanopy night={night} />
    {[[26, 8], [26, 18], [54, 14], [54, 2], [40, 32], [40, -4]].map(([x, z], index) => <Lantern key={index} position={[x, 0, z]} night={night} color={index % 2 ? '#f6ead7' : '#d9544f'} scale={0.85} />)}
    <Bench position={[44, 0, 32]} rotation={Math.PI} />
    <Bench position={[52, 0, -6]} rotation={0} />
    {[[24, 22], [24, 4], [54, 20], [54, -2]].map(([x, z], index) => <group key={index} position={[x, 0, z]}>
      <mesh position={[0, 0.28, 0]} castShadow><boxGeometry args={[0.8, 0.56, 0.8]} /><meshStandardMaterial color={night ? '#6b5a6a' : '#b98559'} roughness={0.95} /></mesh>
      <mesh position={[0, 0.58, 0]}><boxGeometry args={[0.84, 0.06, 0.84]} /><meshStandardMaterial color={night ? '#8a7a8a' : '#d9b98e'} roughness={0.9} /></mesh>
    </group>)}
  </group>;
}

export function LoveStageZone({ night }: { night: boolean }) {
  return <group>
    <BayWater night={night} />
    <StarStage position={[38, 0.5, -28]} night={night} />
    <AudienceBenches position={[38, 0.5, -15.5]} night={night} />
    {[[24, -20], [52, -20], [24, -36], [52, -36]].map(([x, z], index) => <Lantern key={index} position={[x, 0.5, z]} night={night} color={index % 2 ? '#f6ead7' : '#d9544f'} scale={0.9} />)}
    <group position={[38, 0.5, -14]}>
      <mesh position={[0, 0.3, 0]} castShadow><boxGeometry args={[15, 0.6, 0.6]} /><meshStandardMaterial color={night ? '#5a4f66' : '#c99a6a'} roughness={0.9} /></mesh>
      <mesh position={[0, 0.66, 0]}><boxGeometry args={[15.2, 0.08, 0.7]} /><meshStandardMaterial color={night ? '#ffd79a' : '#f6ead7'} emissive={night ? '#ffb066' : '#000000'} emissiveIntensity={night ? 0.6 : 0} /></mesh>
    </group>
  </group>;
}

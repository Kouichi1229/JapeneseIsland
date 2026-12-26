'use client';

import { useMemo } from 'react';
import { LOVE_BRIDGES } from '../../../data/love/island';
import { FlowerPatch, LoveStreetLamps, SakuraTree, ShrubCluster, WoodenFence } from './lovePropsCore';
import LoveBench from './LoveBench';
import { BookstoreTownhouse, CanalBridge, CanalWater, LanternCanopy, YataiStall } from './lovePropsMarket';
import { AudienceBenches, BayWater, StarStage } from './lovePropsStage';
import { loveCanalPointAt } from './loveLayout';

type Lamp = { position: [number, number, number]; scale?: number };

const MARKET_LAMPS: Lamp[] = [
  { position: [45.5, 0, 26], scale: 0.95 },
  { position: [45.5, 0, 15], scale: 0.95 },
  { position: [45.5, 0, 2], scale: 0.95 },
  { position: [28, 0, -4], scale: 0.95 },
];
const STAGE_LAMPS: Lamp[] = [
  // 原本 x=27 直接插進木階梯（24.2～27.4）踏面與扶手內；外移到樓梯右側平地 1.0m。
  { position: [28.4, 0.5, -18], scale: 0.92 },
  { position: [49, 0.5, -18], scale: 0.92 },
];

export function LoveMarketZone({ night, onSitBench }: { night: boolean; onSitBench?: (spotId: string) => void }) {
  const bridges = useMemo(() => LOVE_BRIDGES.map((t) => {
    const point = loveCanalPointAt(t);
    return { point, rotation: Math.atan2(point.tangent.x, point.tangent.z) + Math.PI / 2 };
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
    <LoveBench spotId="market-bench-1" onActivate={onSitBench} />
    <LoveBench spotId="market-bench-2" onActivate={onSitBench} />
    {[[24, 22], [24, 4], [54, 20], [54, -2]].map(([x, z], index) => <group key={index} position={[x, 0, z]}>
      <mesh position={[0, 0.28, 0]} castShadow><boxGeometry args={[0.8, 0.56, 0.8]} /><meshStandardMaterial color={night ? '#6b5a6a' : '#b98559'} roughness={0.95} /></mesh>
      <mesh position={[0, 0.58, 0]}><boxGeometry args={[0.84, 0.06, 0.84]} /><meshStandardMaterial color={night ? '#8a7a8a' : '#d9b98e'} roughness={0.9} /></mesh>
    </group>)}
    {/* 右翼市集櫻花樹、路燈、灌木與小花叢 */}
    <SakuraTree position={[56, 0, 16]} scale={1.3} night={night} />
    <SakuraTree position={[56, 0, -4]} scale={1.2} night={night} />
    <SakuraTree position={[24.5, 0, 32]} scale={1.15} night={night} />
    <LoveStreetLamps lamps={MARKET_LAMPS} night={night} />
    <ShrubCluster position={[51.5, 0, 27]} scale={0.95} night={night} bloom />
    <ShrubCluster position={[24.5, 0, 12]} scale={0.9} night={night} />
    <FlowerPatch position={[53, 0.02, 24]} scale={0.95} night={night} variant="warm" />
    <FlowerPatch position={[26, 0.02, 29]} scale={0.95} night={night} variant="pastel" />
    <WoodenFence position={[56.5, 0, 7]} rotation={Math.PI / 2} length={10} night={night} />
  </group>;
}

export function LoveStageZone({ night, live = false }: { night: boolean; live?: boolean }) {
  return <group>
    <BayWater night={night} />
    <StarStage position={[38, 0.5, -28]} night={night} live={live} />
    <AudienceBenches position={[38, 0.5, -15.5]} night={night} />
    <group position={[38, 0.5, -14]}>
      <mesh position={[0, 0.3, 0]} castShadow><boxGeometry args={[15, 0.6, 0.6]} /><meshStandardMaterial color={night ? '#5a4f66' : '#c99a6a'} roughness={0.9} /></mesh>
      <mesh position={[0, 0.66, 0]}><boxGeometry args={[15.2, 0.08, 0.7]} /><meshStandardMaterial color={night ? '#ffd79a' : '#f6ead7'} emissive={night ? '#ffb066' : '#000000'} emissiveIntensity={night ? 0.6 : 0} /></mesh>
    </group>
    {/* 星光舞台周圍櫻花樹、路燈、灌木與木柵欄 */}
    <SakuraTree position={[26.5, 0.5, -34]} scale={1.15} night={night} />
    <SakuraTree position={[49.5, 0.5, -34]} scale={1.15} night={night} />
    <LoveStreetLamps lamps={STAGE_LAMPS} night={night} />
    <ShrubCluster position={[27.5, 0.5, -24]} scale={0.9} night={night} bloom />
    <ShrubCluster position={[48.5, 0.5, -24]} scale={0.9} night={night} bloom />
    <FlowerPatch position={[29, 0.52, -16.5]} scale={0.95} night={night} variant="sakura" />
    <FlowerPatch position={[47, 0.52, -16.5]} scale={0.95} night={night} variant="sakura" />
    <WoodenFence position={[28, 0.5, -40.5]} length={8} night={night} />
    <WoodenFence position={[48, 0.5, -40.5]} length={8} night={night} />
  </group>;
}

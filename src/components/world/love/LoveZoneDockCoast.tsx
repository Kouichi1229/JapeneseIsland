'use client';

import {
  ArcBench,
  BulletinBoard,
  DockBoardwalk,
  FlowerPatch,
  Fountain,
  Lantern,
  SakuraTree,
  ShrubCluster,
  StringLights,
  VintageStreetLamp,
  WelcomeArch,
  WoodenFence,
} from './lovePropsCore';
import {
  BeachSwing,
  CoffeeTruck,
  IceCreamCart,
  InfoHut,
  MessageBottleField,
  ShellArch,
  UmbrellaSet,
} from './lovePropsCoast';
import { getLoveGroundHeight } from './loveLayout';

type ZoneProps = { night: boolean };

export function LoveDockZone({ night, onOpenRadar }: ZoneProps & { onOpenRadar: () => void }) {
  return <group>
    <DockBoardwalk night={night} />
    <WelcomeArch position={[0, 0, 45.5]} night={night} />
    <Fountain position={[0, 0, 35]} night={night} />
    {[
      { position: [-4.4, 0, 30.6] as [number, number, number], rotation: Math.PI * 0.75 },
      { position: [4.4, 0, 30.6] as [number, number, number], rotation: -Math.PI * 0.75 },
      { position: [-4.8, 0, 39.2] as [number, number, number], rotation: Math.PI * 0.25 },
      { position: [4.8, 0, 39.2] as [number, number, number], rotation: -Math.PI * 0.25 },
    ].map((bench, index) => <ArcBench key={index} position={bench.position} rotation={bench.rotation} />)}
    <BulletinBoard position={[8.6, 0, 29.5]} rotation={-0.55} onOpen={onOpenRadar} night={night} />
    <InfoHut position={[-12.5, 0, 43.5]} rotation={0.55} night={night} />
    <IceCreamCart position={[-6.2, 0, 46.5]} rotation={-0.35} night={night} />
    <StringLights from={[-8.8, 3.1, 29.5]} to={[8.8, 3.1, 29.5]} count={11} night={night} sag={0.7} />
    {[[-18, 20], [18, 20], [-18, 49], [18, 49]].map(([x, z], index) => <Lantern key={index} position={[x, 0, z]} night={night} color={index % 2 ? '#f6ead7' : '#d9544f'} />)}
    {[[-17, 40], [17, 40], [-17, 27], [17, 27]].map(([x, z], index) => <group key={index} position={[x, 0, z]}>
      <mesh position={[0, 0.28, 0]} castShadow><cylinderGeometry args={[0.7, 0.55, 0.55, 12]} /><meshStandardMaterial color={night ? '#5a4f66' : '#d9a47a'} roughness={0.95} /></mesh>
      <mesh position={[0, 0.68, 0]}><icosahedronGeometry args={[0.5, 1]} /><meshStandardMaterial color={night ? '#7a5f80' : '#e8a9b8'} roughness={0.9} flatShading /></mesh>
    </group>)}
    {/* 主走道與廣場周圍櫻花樹、灌木、小花叢、路燈與木柵欄 */}
    <SakuraTree position={[-19.5, 0, 34]} scale={1.3} night={night} />
    <SakuraTree position={[19.5, 0, 34]} scale={1.25} night={night} />
    <SakuraTree position={[-7.5, 0, 12]} scale={1.05} night={night} />
    <SakuraTree position={[7.5, 0, 12]} scale={1.15} night={night} />
    <SakuraTree position={[-8.5, 0, -4]} scale={1.2} night={night} />
    <SakuraTree position={[8.5, 0, -4]} scale={1.1} night={night} />
    <VintageStreetLamp position={[-4.5, 0, 14]} night={night} />
    <VintageStreetLamp position={[4.5, 0, 14]} night={night} />
    <VintageStreetLamp position={[-4.5, 0, -2]} night={night} />
    <VintageStreetLamp position={[4.5, 0, -2]} night={night} />
    <VintageStreetLamp position={[-16, 0, 18.5]} night={night} />
    <VintageStreetLamp position={[16, 0, 16.5]} night={night} />
    <ShrubCluster position={[-16.5, 0, 44.5]} scale={0.95} night={night} bloom />
    <ShrubCluster position={[-9.5, 0, 45]} scale={0.85} night={night} />
    <ShrubCluster position={[11.5, 0, 30]} scale={0.9} night={night} bloom />
    <ShrubCluster position={[-4.2, 0, 6]} scale={0.9} night={night} />
    <ShrubCluster position={[4.2, 0, 6]} scale={0.9} night={night} bloom />
    <FlowerPatch position={[-10, 0.02, 27]} scale={1.05} night={night} variant="pastel" />
    <FlowerPatch position={[10, 0.02, 41]} scale={1.0} night={night} variant="sakura" />
    <FlowerPatch position={[-4.6, 0.02, 2]} scale={0.9} night={night} variant="warm" />
    <FlowerPatch position={[4.6, 0.02, 2]} scale={0.9} night={night} variant="pastel" />
    <WoodenFence position={[-14, 0, 50]} length={14} night={night} />
    <WoodenFence position={[14, 0, 50]} length={14} night={night} />
    <WoodenFence position={[-14, 0, 18.2]} length={10} night={night} />
    <WoodenFence position={[16, 0, 16.2]} length={10} night={night} />
  </group>;
}

export function LoveCoastZone({ night, onReadBottle }: ZoneProps & { onReadBottle: (index: number) => void }) {
  const truckY = getLoveGroundHeight(-44, 16);
  return <group>
    <CoffeeTruck position={[-44, truckY, 16]} rotation={0.18} night={night} />
    <UmbrellaSet position={[-47, getLoveGroundHeight(-47, 6), 6]} rotation={0.3} night={night} />
    <UmbrellaSet position={[-50, getLoveGroundHeight(-50, 24), 24]} rotation={-0.4} night={night} />
    <UmbrellaSet position={[-43, getLoveGroundHeight(-43, 31), 31]} rotation={0.9} night={night} />
    <BeachSwing position={[-54, getLoveGroundHeight(-54, 19), 19]} rotation={0.45} />
    <ShellArch position={[-46, getLoveGroundHeight(-46, 35), 35]} rotation={0.28} night={night} />
    <MessageBottleField night={night} onRead={onReadBottle} />
    <StringLights from={[-36.8, 3.2, -6]} to={[-36.8, 3.2, 36]} count={14} night={night} sag={0.55} />
    {[-4, 8, 20, 32].map((z, index) => <Lantern key={z} position={[-36.6, 0.32, z]} night={night} color={index % 2 ? '#f6ead7' : '#e78f9c'} scale={0.8} />)}
    <group position={[-58, -0.34, 12]}>
      {[0, 1, 2].map((index) => <mesh key={index} position={[index * 2.2 - 2.2, 0, index % 2 ? 1.5 : -1.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.7, 0.85, 18]} />
        <meshBasicMaterial color={night ? '#9fc2f0' : '#ffffff'} transparent opacity={0.35} depthWrite={false} />
      </mesh>)}
    </group>
    {/* 左翼海岸街景：櫻花樹、灌木、小花、路燈與木棧道柵欄 */}
    <SakuraTree position={[-32, 0, 14]} scale={1.15} night={night} />
    <SakuraTree position={[-32, 0, 29]} scale={1.25} night={night} />
    <SakuraTree position={[-33, 0, -2]} scale={1.1} night={night} />
    <VintageStreetLamp position={[-34.2, 0.28, 2]} night={night} scale={0.95} />
    <VintageStreetLamp position={[-34.2, 0.28, 15]} night={night} scale={0.95} />
    <VintageStreetLamp position={[-34.2, 0.28, 28]} night={night} scale={0.95} />
    <WoodenFence position={[-39.8, 0.26, 4]} rotation={Math.PI / 2} length={16} night={night} />
    <WoodenFence position={[-39.8, 0.26, 28]} rotation={Math.PI / 2} length={12} night={night} />
    <ShrubCluster position={[-41.5, getLoveGroundHeight(-41.5, 11), 11]} scale={0.9} night={night} bloom />
    <ShrubCluster position={[-48.5, getLoveGroundHeight(-48.5, 19), 19]} scale={0.95} night={night} />
    <FlowerPatch position={[-41.5, getLoveGroundHeight(-41.5, 21) + 0.02, 21]} scale={0.95} night={night} variant="warm" />
    <FlowerPatch position={[-44, getLoveGroundHeight(-44, 34) + 0.02, 34]} scale={0.95} night={night} variant="sakura" />
  </group>;
}

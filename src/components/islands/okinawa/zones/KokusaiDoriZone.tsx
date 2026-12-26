'use client';

import { YuiRailLandmark } from '../../../world/scenes/okinawa/landmarks/yuiRail';
import { Hibiscus, PalmTree, SouvenirStall, SobaStand, VendingMachine } from '../okinawaModels';
import { SignBoard, UtilityPole, Wire } from '../okinawaStreetModels';
import { KOKUSAI_DORI_PROPS } from '../../../../data/okinawa/worldProps';
import { OKINAWA_MATS as M } from './okinawaPalette';
import { RailGuideway } from './okinawaRailGuideway';
import { Billboard } from './okinawaBillboard';

function KokusaiArch({ x, z, width, height }: { x: number; z: number; width: number; height: number }) {
  return <group position={[x, 0, z]}>
    {[-1, 1].map((side) => <group key={`arch-post-${side}`} position={[(side * width) / 2, 0, 0]}>
      <mesh position={[0, height / 2, 0]} material={M.stone} castShadow>
        <boxGeometry args={[0.36, height, 0.36]} />
      </mesh>
      <mesh position={[0, 0.16, 0]} material={M.stoneDark} castShadow>
        <boxGeometry args={[0.66, 0.32, 0.66]} />
      </mesh>
      <mesh position={[0, height - 0.55, 0.24]} material={M.clothRed}>
        <sphereGeometry args={[0.2, 10, 8]} />
      </mesh>
    </group>)}
    <mesh position={[0, height + 0.08, 0]} material={M.roof} castShadow>
      <boxGeometry args={[width + 0.9, 0.22, 0.9]} />
    </mesh>
    <mesh position={[0, height + 0.34, 0]} rotation={[0.16, 0, 0]} material={M.roofDark} castShadow>
      <boxGeometry args={[width + 1.4, 0.16, 1.5]} />
    </mesh>
    <Billboard text="国際通り" width={4.6} height={0.92} position={[0, height - 0.62, 0.06]} rotation={Math.PI} />
  </group>;
}

/** 日式便利商店：白牆配藍綠條紋、整面玻璃櫥窗與屋頂招牌。 */
function Konbini({ x, z, rotation }: { x: number; z: number; rotation: number }) {
  return <group position={[x, 0, z]} rotation={[0, rotation, 0]}>
    <mesh position={[0, 1.35, 0]} material={M.plaster} castShadow receiveShadow>
      <boxGeometry args={[3.4, 2.7, 2.8]} />
    </mesh>
    <mesh position={[0, 2.78, 0]} material={M.stone} castShadow>
      <boxGeometry args={[3.7, 0.2, 3.1]} />
    </mesh>
    <mesh position={[0, 1.05, 1.42]} material={M.glass}>
      <boxGeometry args={[2.9, 1.7, 0.06]} />
    </mesh>
    {[-1.05, 0, 1.05].map((dx) => <mesh key={`konbini-mullion-${dx}`} position={[dx, 1.05, 1.45]} material={M.metal}>
      <boxGeometry args={[0.07, 1.7, 0.04]} />
    </mesh>)}
    {[1.9, 2.1, 2.3].map((y, index) => <mesh key={`konbini-stripe-${y}`} position={[0, y, 1.41]} material={index === 1 ? M.clothYellow : M.clothBlue}>
      <boxGeometry args={[3.42, 0.12, 0.04]} />
    </mesh>)}
    <mesh position={[0, 2.92, 1.5]} material={M.white}>
      <boxGeometry args={[2.6, 0.4, 0.08]} />
    </mesh>
    <Billboard text="コンビニ" color="#3f7d54" width={2.0} height={0.34} position={[0, 2.92, 1.55]} />
    <mesh position={[0, 0.05, 2.2]} rotation={[-Math.PI / 2, 0, 0]} material={M.stoneLight} receiveShadow>
      <boxGeometry args={[4.2, 1.6, 0.02]} />
    </mesh>
  </group>;
}

/** 國際通＆牧志公設市場：牌樓、麵屋台、伴手禮店、便利商店、販賣機與牧志站月台。 */
export function KokusaiDoriZone() {
  const props = KOKUSAI_DORI_PROPS;
  return <group>
    <KokusaiArch x={props.arch.x} z={props.arch.z} width={props.arch.width} height={props.arch.height} />

    <group position={[props.soba.x, 0, props.soba.z]} rotation={[0, props.soba.rotation, 0]} scale={props.soba.scale}>
      <SobaStand position={[0, 0, 0]} rotation={0} />
    </group>
    <Billboard text="沖縄そば" color="#9c3a2c" width={2.2} height={0.5} position={[props.soba.x, 2.5, props.soba.z + 1.1]} rotation={Math.PI} />

    <group position={[props.souvenir.x, 0, props.souvenir.z]} rotation={[0, props.souvenir.rotation, 0]} scale={props.souvenir.scale}>
      <SouvenirStall position={[0, 0, 0]} rotation={0} />
    </group>
    {/* 紅型染布旗：伴手禮店門口的晒布架 */}
    {[-1.1, -0.36, 0.38, 1.12].map((offset, index) => <mesh
      key={`bingata-${offset}`}
      position={[props.souvenir.x - 1.6, 1.6, props.souvenir.z + offset]}
      rotation={[0, props.souvenir.rotation, 0]}
      material={index % 2 ? M.clothRed : M.clothBlue}
    >
      <planeGeometry args={[0.34, 0.9]} />
    </mesh>)}

    <Konbini x={props.konbini.x} z={props.konbini.z} rotation={props.konbini.rotation} />

    {props.vending.map(({ x, z, rotation }) => <VendingMachine key={`vending-${x}`} position={[x, 0, z]} rotation={rotation} />)}

    {props.utilityPoles.map(({ x, z }) => <UtilityPole key={`pole-${x}`} position={[x, 0, z]} />)}
    <Wire from={[props.utilityPoles[0].x, 3.8, props.utilityPoles[0].z]} to={[props.utilityPoles[1].x, 3.8, props.utilityPoles[1].z]} sag={0.9} />
    <Wire from={[props.utilityPoles[0].x, 3.5, props.utilityPoles[0].z]} to={[props.utilityPoles[1].x, 3.5, props.utilityPoles[1].z]} sag={0.7} />

    <group position={[props.makishiStation.x, 0, props.makishiStation.z]} rotation={[0, props.makishiStation.rotation, 0]} scale={props.makishiStation.scale}>
      <YuiRailLandmark />
    </group>
    <RailGuideway from={[-9.0, 10.4]} to={[5.4, 9.4]} height={3.7} columns={2} />
    <Billboard text="牧志駅 まきしえき" color="#d93829" width={2.4} height={0.5} position={[props.makishiStation.x, 3.0, props.makishiStation.z - 1.3]} rotation={Math.PI} />

    {props.palms.map(({ x, z }) => <PalmTree key={`kokusai-palm-${x}`} position={[x, 0, z]} scale={1.0} />)}
    {props.hibiscus.map(({ x, z }) => <Hibiscus key={`kokusai-hibiscus-${x}`} position={[x, 0, z]} scale={0.95} />)}
    {props.signs.map(({ x, z, text, color }) => <SignBoard key={text} position={[x, 0, z]} text={text} color={color} />)}
  </group>;
}

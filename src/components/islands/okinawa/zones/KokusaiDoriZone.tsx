'use client';

import { Hibiscus, PalmTree, Shisa, VendingMachine } from '../okinawaModels';
import { SignBoard, UtilityPole, Wire } from '../okinawaStreetModels';
import { KOKUSAI_DORI_PROPS } from '../../../../data/okinawa/worldProps';
import { KOKUSAI_SIDEWALK_MID } from '../../../../data/okinawa/kokusaiDori';
import { OKINAWA_MATS as M } from './okinawaPalette';
import { Billboard } from './okinawaBillboard';
import { KokusaiRoad } from './kokusai/KokusaiRoad';
import { KokusaiShopRow } from './kokusai/KokusaiShopRow';
import { KokusaiArcade } from './kokusai/KokusaiArcade';
import { SenagaShuttleBusStop } from '../senaga/SenagaShuttleBus';
import type { OkinawaShuttleBusRideRequest } from '../../../../features/okinawa/hooks/useOkinawaShuttleBus';

const props = KOKUSAI_DORI_PROPS;

/** 街道北端的「国際通り」紅瓦牌樓：朱紅漆柱、紅瓦屋頂與屋脊石獅子。 */
function KokusaiArch({ x, z, width, height }: { x: number; z: number; width: number; height: number }) {
  return <group position={[x, 0, z]}>
    {[-1, 1].map((side) => <group key={`arch-post-${side}`} position={[(side * width) / 2, 0, 0]}>
      <mesh position={[0, height / 2, 0]} material={M.red} castShadow>
        <boxGeometry args={[0.42, height, 0.42]} />
      </mesh>
      <mesh position={[0, 0.18, 0]} material={M.stoneDark} castShadow>
        <boxGeometry args={[0.74, 0.36, 0.74]} />
      </mesh>
      <mesh position={[0, height - 0.4, 0]} material={M.gold}>
        <boxGeometry args={[0.5, 0.14, 0.5]} />
      </mesh>
    </group>)}
    <mesh position={[0, height + 0.06, 0]} material={M.roof} castShadow>
      <boxGeometry args={[width + 1.2, 0.24, 1.0]} />
    </mesh>
    <mesh position={[0, height + 0.38, 0]} rotation={[0.16, 0, 0]} material={M.roofDark} castShadow>
      <boxGeometry args={[width + 1.8, 0.18, 1.7]} />
    </mesh>
    {[-1, 1].map((side) => <Shisa key={`arch-shisa-${side}`} position={[(side * (width + 0.9)) / 2, height + 0.48, 0]} rotation={side > 0 ? -Math.PI / 2 : Math.PI / 2} scale={0.5} />)}
    <Billboard text="国際通り" color="#d9532f" width={4.9} height={0.95} position={[0, height - 0.7, 0.12]} rotation={Math.PI} />
    <Billboard text="国際通り" color="#d9532f" width={4.9} height={0.95} position={[0, height - 0.7, -0.12]} rotation={0} />
  </group>;
}

/** 人行道上的木長椅與花圃，讓逛街動線有休息點。 */
function SidewalkBench({ x, z, rotation }: { x: number; z: number; rotation: number }) {
  return <group position={[x, 0, z]} rotation={[0, rotation, 0]}>
    <mesh position={[0, 0.4, 0]} material={M.wood} castShadow receiveShadow><boxGeometry args={[1.4, 0.08, 0.42]} /></mesh>
    <mesh position={[0, 0.06, 0]} material={M.woodDark}><boxGeometry args={[1.2, 0.12, 0.3]} /></mesh>
    <mesh position={[0, 0.64, 0.19]} rotation={[-0.16, 0, 0]} material={M.woodLight} castShadow><boxGeometry args={[1.4, 0.3, 0.06]} /></mesh>
  </group>;
}

/**
 * 国際通り＆牧志公設市場：筆直商店街大道、連棟商家、藍天白雲拱廊、
 * 兩排南國椰子樹與花圃（牧志站月台由 `rail/` 組裝）。
 */
export function KokusaiDoriZone({
  mapId,
  shuttleRide = null,
  onSelectShuttleBus,
}: {
  mapId: string;
  shuttleRide?: OkinawaShuttleBusRideRequest | null;
  onSelectShuttleBus?: () => void;
}) {
  return <group>
    <KokusaiArch x={props.arch.x} z={props.arch.z} width={props.arch.width} height={props.arch.height} />
    <KokusaiRoad />
    <KokusaiShopRow />
    <KokusaiArcade />
    <SenagaShuttleBusStop mapId={mapId} ride={shuttleRide} onSelect={onSelectShuttleBus} />

    {props.palms.map(({ x, z, scale }) => <group key={`kokusai-palm-${x}-${z}`}>
      <mesh position={[x, 0.05, z]} material={M.stoneDark} receiveShadow><boxGeometry args={[1.1, 0.1, 1.1]} /></mesh>
      <PalmTree position={[x, 0.08, z]} scale={scale} />
    </group>)}
    {props.planters.map(({ x, z }, index) => <group key={`kokusai-planter-${index}`} position={[x, 0.04, z]}>
      <mesh material={M.stoneLight} receiveShadow><boxGeometry args={[0.9, 0.22, 0.9]} /></mesh>
      <Hibiscus position={[0, 0.12, 0]} scale={0.85} />
    </group>)}

    {props.utilityPoles.map(({ x, z }) => <UtilityPole key={`pole-${x}-${z}`} position={[x, 0, z]} />)}
    {/* 電線只沿同一側人行道拉線，不再橫跨馬路上空：高架軌道與列車沿雙黃線正上方通過。 */}
    {[-1, 1].map((side) => {
      const poles = props.utilityPoles.filter((pole) => Math.sign(pole.x) === side);
      return poles.slice(1).map((to, index) => {
        const from = poles[index];
        return <group key={`wire-${side}-${index}`}>
          <Wire from={[from.x, 4.1, from.z]} to={[to.x, 4.1, to.z]} sag={0.55} />
          <Wire from={[from.x, 3.8, from.z]} to={[to.x, 3.8, to.z]} sag={0.45} />
        </group>;
      });
    })}

    <VendingMachine position={[4.1, 0.04, -4.0]} rotation={-Math.PI / 2} />
    <VendingMachine position={[-4.1, 0.04, 1.8]} rotation={Math.PI / 2} />
    <SidewalkBench x={-KOKUSAI_SIDEWALK_MID} z={-7.4} rotation={Math.PI / 2} />
    <SidewalkBench x={KOKUSAI_SIDEWALK_MID} z={-8.4} rotation={-Math.PI / 2} />

    {props.signs.map(({ x, z, text, color, rotation }) => <SignBoard key={`${text}-${x}-${z}`} position={[x, 0, z]} text={text} color={color} rotation={rotation ?? 0} />)}
  </group>;
}

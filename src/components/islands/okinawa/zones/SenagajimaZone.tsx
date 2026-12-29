'use client';

import { Hibiscus, PalmTree } from '../okinawaModels';
import { SENAGA_PROPS } from '../../../../data/okinawa/worldProps';
import {
  SENAGA_CLUSTER,
  SENAGA_CLUSTER_PALMS,
  SENAGA_DECK,
  senagaLevelCenter,
} from '../../../../data/okinawa/senagaTerrace';
import {
  SENAGA_COAST_BOARDWALK_DECK_TOP_Y,
  SENAGA_COAST_BOARDWALK_ENTRANCE,
  SENAGA_COAST_BOARDWALK_GATE_BEAM_Y,
  SENAGA_COAST_BOARDWALK_PALMS,
  SENAGA_COAST_BOARDWALK_WIDTH,
} from '../../../../data/okinawa/senagaPlazaAvenue';
import { SENAGA_COAST_BOARDWALK_SAMPLES } from '../../../../features/okinawa/engine/okinawaSenagaBoardwalk';
import { OKINAWA_MATS as M } from './okinawaPalette';
import { Billboard } from './okinawaBillboard';
import { SenagaTerraces } from './senaga/SenagaTerraces';
import { SenagaShops } from './senaga/SenagaShops';
import { SenagaPlaza } from './senaga/SenagaPlaza';
import { SenagaShuttleBusStop } from '../senaga/SenagaShuttleBus';
import { StoneBench } from './okinawaStoneBench';
import { SENAGA_BOARDWALK_STONE_BENCHES } from '../../../../data/okinawa/stoneBenches';
import type { OkinawaShuttleBusRideRequest } from '../../../../features/okinawa/hooks/useOkinawaShuttleBus';
import type { ActiveLocale } from '../../../../i18n/types';

/** 木棧道入口：短斜坡、兩根白頂木樁與跨在步道上的「海へぬける木道」牌。 */
const BOARDWALK_PLANK_DEPTH = 0.46;

function CoastalBoardwalkEntrance() {
  const entry = SENAGA_COAST_BOARDWALK_ENTRANCE;
  const rise = entry.rampEndY - entry.rampStartY;
  const slope = Math.atan2(rise, entry.rampLength);
  const midY = (entry.rampStartY + entry.rampEndY) / 2;
  const half = entry.width / 2;
  const postX = half + 0.12;
  const postZ = -0.14;
  return <group position={[entry.x, 0, entry.z]} rotation={[0, entry.heading, 0]}>
    {/* 入口斜坡：從草地抬升到板面頂端，和第一片木板同高 */}
    <mesh position={[0, midY - 0.025, entry.rampLength / 2]} rotation={[-slope, 0, 0]} material={M.woodLight} castShadow receiveShadow>
      <boxGeometry args={[entry.width, 0.05, entry.rampLength]} />
    </mesh>
    {[0.2, 0.5, 0.8].map((ratio) => <mesh
      key={`boardwalk-ramp-tread-${ratio}`}
      position={[0, entry.rampStartY + rise * ratio + 0.006, entry.rampLength * ratio]}
      rotation={[-slope, 0, 0]}
      material={M.woodDark}
    >
      <boxGeometry args={[entry.width - 0.08, 0.018, 0.09]} />
    </mesh>)}
    {/* 第一片木板：近緣正好貼齊斜坡終點，板面同高，接縫不再留下白色破面 */}
    <mesh
      position={[0, entry.rampEndY - 0.025, entry.rampLength + BOARDWALK_PLANK_DEPTH / 2]}
      material={M.wood}
      receiveShadow
    >
      <boxGeometry args={[SENAGA_COAST_BOARDWALK_WIDTH, 0.05, BOARDWALK_PLANK_DEPTH]} />
    </mesh>
    {/* 入口兩側木樁：白色樁頭與板面上的護欄柱一致，遠看就知道是步道入口 */}
    {[-1, 1].map((side) => <group key={`boardwalk-entry-post-${side}`} position={[side * postX, 0, postZ]}>
      <mesh position={[0, entry.postHeight / 2, 0]} material={M.woodDark} castShadow>
        <cylinderGeometry args={[0.05, 0.065, entry.postHeight, 6]} />
      </mesh>
      <mesh position={[0, SENAGA_COAST_BOARDWALK_GATE_BEAM_Y + entry.beamThickness / 2 + 0.05, 0]} material={M.white}>
        <sphereGeometry args={[0.065, 8, 6]} />
      </mesh>
    </group>)}
    <mesh position={[0, SENAGA_COAST_BOARDWALK_GATE_BEAM_Y, postZ]} material={M.wood} castShadow>
      <boxGeometry args={[postX * 2, entry.beamThickness, 0.09]} />
    </mesh>
    <Billboard
      text={entry.labelJa}
      color="#1f6fb2"
      width={entry.signWidth}
      height={entry.signHeight}
      position={[0, entry.signY, postZ]}
      rotation={Math.PI}
      fontSize={44}
    />
  </group>;
}

/** 通往跨海木橋的海岸木棧道：沿沙灘弧線一路鋪向星砂海灘。 */
function CoastalBoardwalk() {
  return <group>
    {SENAGA_COAST_BOARDWALK_SAMPLES
      .filter(({ distance }) => distance >= SENAGA_COAST_BOARDWALK_ENTRANCE.rampLength + BOARDWALK_PLANK_DEPTH)
      .map(({ x, z, heading }, index) => {
        // 每片木板長短與側向偏移都略有不同，讓靠海一側形成自然的不規則邊緣。
        const width = SENAGA_COAST_BOARDWALK_WIDTH + Math.sin(index * 1.7) * 0.1;
        const offset = Math.sin(index * 1.1) * 0.06;
        return <mesh
          key={`boardwalk-${index}`}
          position={[x + Math.cos(heading) * offset, SENAGA_COAST_BOARDWALK_DECK_TOP_Y - 0.025, z - Math.sin(heading) * offset]}
          rotation={[0, heading, 0]}
          material={index % 2 ? M.wood : M.woodLight}
          receiveShadow
        >
          <boxGeometry args={[width, 0.05, BOARDWALK_PLANK_DEPTH]} />
        </mesh>;
      })}
    <CoastalBoardwalkEntrance />
  </group>;
}

/**
 * 瀬長島・ウミカジテラス：藍白希臘風三層純白露台、海景咖啡座、
 * 冰淇淋與塔可飯小店、山頂木棧觀景台，以及通往星砂海灘的海岸木棧道。
 */
export function SenagajimaZone({
  onSelectShavedIce,
  shuttleRide = null,
  onSelectShuttleBus,
  locale,
}: {
  onSelectShavedIce?: () => void;
  shuttleRide?: OkinawaShuttleBusRideRequest | null;
  onSelectShuttleBus?: () => void;
  /** 路人靠近問候氣泡的語言（中文模式＝日文＋繁中，英文模式＝日文＋英文）。 */
  locale: ActiveLocale;
}) {
  return <group>
    {/* 沙廣場與海岸泡沫：壓在石板廣場之下，避免與廣場鋪面共面閃爍 */}
    <mesh position={[SENAGA_CLUSTER.centerX, -0.014, SENAGA_CLUSTER.frontZ + 2.2]} rotation={[-Math.PI / 2, 0, 0]} material={M.sand} receiveShadow>
      <circleGeometry args={[6.4, 40]} />
    </mesh>
    <mesh position={[SENAGA_CLUSTER.centerX, -0.006, SENAGA_CLUSTER.frontZ + 2.0]} rotation={[-Math.PI / 2, 0, 0]} material={M.sandLight} receiveShadow>
      <circleGeometry args={[4.6, 36]} />
    </mesh>
    <mesh position={[SENAGA_CLUSTER.centerX, -0.32, SENAGA_CLUSTER.frontZ + 6.4]} rotation={[-Math.PI / 2, 0, 0]} material={M.foam}>
      <ringGeometry args={[2.4, 3.0, 24]} />
    </mesh>

    <SenagaTerraces />
    <SenagaShops />
    <SenagaPlaza onSelectShavedIce={onSelectShavedIce} locale={locale} />
    <SenagaShuttleBusStop mapId="senaga-resort" ride={shuttleRide} onSelect={onSelectShuttleBus} />
    <CoastalBoardwalk />
    {SENAGA_BOARDWALK_STONE_BENCHES.map((bench) => <StoneBench
      key={bench.id}
      x={bench.x}
      z={bench.z}
      rotation={bench.rotation}
      width={bench.width}
      backless={bench.backless}
    />)}
    {SENAGA_COAST_BOARDWALK_PALMS.map(({ x, z, scale }) => <PalmTree
      key={`senaga-boardwalk-palm-${x}-${z}`}
      position={[x, 0, z]}
      scale={scale}
    />)}

    {SENAGA_CLUSTER_PALMS.map(({ x, z, scale }) => <PalmTree key={`senaga-cluster-palm-${x}-${z}`} position={[x, 0, z]} scale={scale} />)}
    {SENAGA_PROPS.palms.map(({ x, z }) => <PalmTree key={`senaga-palm-${x}-${z}`} position={[x, 0, z]} scale={1.0} />)}
    {SENAGA_PROPS.hibiscus.map(({ x, z }) => <Hibiscus key={`senaga-hibiscus-${x}-${z}`} position={[x, 0, z]} scale={0.95} />)}

    <mesh position={[SENAGA_CLUSTER.centerX - 2.4, SENAGA_DECK.y + 1.6, SENAGA_DECK.z]} material={M.aegean}>
      <planeGeometry args={[0.7, 1.0]} />
    </mesh>
    <mesh position={[SENAGA_CLUSTER.centerX - 2.4, SENAGA_DECK.y + 0.8, SENAGA_DECK.z]} material={M.white} castShadow>
      <cylinderGeometry args={[0.04, 0.05, 3.2, 6]} />
    </mesh>

    {/* ウミカジテラス 大看板：唯一一塊，鎖在最高一層白露台的屋頂支架上，
        讓逛廣場的遊客越過前兩層屋簷就看得到，也不壓到階梯或棕櫚樹。 */}
    <group position={[SENAGA_CLUSTER.centerX, 3.0, senagaLevelCenter(3).z]}>
      {[-1, 1].map((side) => <mesh key={`terrace-sign-post-${side}`} position={[side * 1.05, 0.3, 0]} material={M.metal} castShadow>
        <boxGeometry args={[0.08, 0.6, 0.08]} />
      </mesh>)}
      <mesh position={[0, 0.86, -0.03]} material={M.white} castShadow>
        <boxGeometry args={[2.72, 0.5, 0.06]} />
      </mesh>
      <Billboard text="ウミカジテラス" color="#1f6fb2" width={2.56} height={0.42} position={[0, 0.86, 0.02]} rotation={0} fontSize={40} />
    </group>
  </group>;
}

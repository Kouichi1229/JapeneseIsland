'use client';

import { Hibiscus, PalmTree } from '../okinawaModels';
import { SENAGA_PROPS } from '../../../../data/okinawa/worldProps';
import {
  SENAGA_CLUSTER,
  SENAGA_CLUSTER_PALMS,
  SENAGA_DECK,
  senagaLevelCenter,
} from '../../../../data/okinawa/senagaTerrace';
import { SENAGA_COAST_BOARDWALK } from '../../../../data/okinawa/senagaPlazaAvenue';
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

/** 通往跨海木橋的海岸木棧道：沿沙灘一路鋪向星砂海灘。 */
const BOARDWALK = SENAGA_COAST_BOARDWALK;

function CoastalBoardwalk() {
  const planks: { x: number; z: number; angle: number }[] = [];
  for (let index = 0; index < BOARDWALK.length - 1; index += 1) {
    const [fromX, fromZ] = BOARDWALK[index];
    const [toX, toZ] = BOARDWALK[index + 1];
    const length = Math.hypot(toX - fromX, toZ - fromZ);
    const count = Math.max(1, Math.round(length / 0.55));
    const angle = Math.atan2(toX - fromX, toZ - fromZ);
    for (let step = 0; step < count; step += 1) {
      const t = step / count;
      planks.push({ x: fromX + (toX - fromX) * t, z: fromZ + (toZ - fromZ) * t, angle });
    }
  }
  return <group>
    {planks.map(({ x, z, angle }, index) => <mesh
      key={`boardwalk-${index}`}
      position={[x, 0.02, z]}
      rotation={[0, angle, 0]}
      material={index % 2 ? M.wood : M.woodLight}
      receiveShadow
    >
      <boxGeometry args={[1.5, 0.05, 0.58]} />
    </mesh>)}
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

    {SENAGA_CLUSTER_PALMS.map(({ x, z, scale }) => <PalmTree key={`senaga-cluster-palm-${x}-${z}`} position={[x, 0, z]} scale={scale} />)}
    {SENAGA_PROPS.palms.map(({ x, z }) => <PalmTree key={`senaga-palm-${x}-${z}`} position={[x, 0, z]} scale={1.0} />)}
    {SENAGA_PROPS.hibiscus.map(({ x, z }) => <Hibiscus key={`senaga-hibiscus-${x}-${z}`} position={[x, 0, z]} scale={0.95} />)}

    {/* 山頂木棧台的觀景望遠鏡與藍白旗 */}
    <group position={[SENAGA_CLUSTER.centerX + 2.2, SENAGA_DECK.y, SENAGA_DECK.z - 0.4]}>
      <mesh position={[0, 0.6, 0]} material={M.metal} castShadow><cylinderGeometry args={[0.06, 0.08, 1.2, 6]} /></mesh>
      <mesh position={[0, 1.25, 0.1]} rotation={[0.3, 0, 0]} material={M.aegeanDeep} castShadow>
        <cylinderGeometry args={[0.09, 0.13, 0.62, 10]} />
      </mesh>
    </group>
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

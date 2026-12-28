'use client';

/**
 * 接駁巴士站牌與停靠的 3D 車體（三座地圖共用）。
 *
 * 依 `mapId` 讀取該站牌的停靠位置、車道與站牌座標：
 * 瀬長島海濱廣場、那霸空港站外車道與牧志國際通入口。
 * 點擊巴士或靠近車門按提示即可開啟目的地面板；乘車時車體換成車內視角，
 * 由 `SenagaShuttleBusInterior` 接手相機並播放對齊廣播長度的車內過渡。
 */
import { useEffect } from 'react';
import type { ThreeEvent } from '@react-three/fiber';
import type { OkinawaShuttleBusRideRequest } from '../../../../features/okinawa/hooks/useOkinawaShuttleBus';
import {
  OKINAWA_SHUTTLE_BUS_STOP_LABEL_JA,
  shuttleBusStopForMap,
  type OkinawaShuttleBusStop,
} from '../../../../data/okinawa/shuttleBus';
import { OKINAWA_MATS as M } from '../zones/okinawaPalette';
import { Billboard } from '../zones/okinawaBillboard';
import { SenagaShuttleBusModel } from './SenagaShuttleBusModel';
import { SenagaShuttleBusInterior } from './SenagaShuttleBusInterior';

function ShuttleBusStopSign({ stop }: { stop: OkinawaShuttleBusStop }) {
  const x = stop.sign.x - stop.park.x;
  const z = stop.sign.z - stop.park.z;
  return <group position={[x, 0, z]} rotation={[0, stop.sign.rotation, 0]}>
    <mesh position={[0, stop.sign.postHeight / 2, 0]} material={M.metal} castShadow>
      <cylinderGeometry args={[0.05, 0.06, stop.sign.postHeight, 8]} />
    </mesh>
    <Billboard
      text={OKINAWA_SHUTTLE_BUS_STOP_LABEL_JA}
      color="#2f9fb5"
      width={2.1}
      height={0.34}
      position={[0, 2.18, 0.02]}
      rotation={0}
      fontSize={38}
    />
    <mesh position={[0, 2.75, 0.04]} rotation={[0, 0, Math.PI / 2]} material={M.white} castShadow>
      <cylinderGeometry args={[0.3, 0.3, 0.04, 20]} />
    </mesh>
    <mesh position={[0, 2.75, 0.04]} rotation={[0, Math.PI / 2, 0]} material={M.aegean}>
      <torusGeometry args={[0.24, 0.03, 6, 20]} />
    </mesh>
    <mesh position={[0.025, 2.75, 0.04]} material={M.aegean}>
      <boxGeometry args={[0.03, 0.16, 0.3]} />
    </mesh>
    <mesh position={[0.045, 2.75, 0.04]} material={M.white}>
      <boxGeometry args={[0.02, 0.08, 0.18]} />
    </mesh>
    <mesh position={[0, 1.48, 0.03]} material={M.white} castShadow>
      <boxGeometry args={[0.56, 0.72, 0.04]} />
    </mesh>
    {[-0.22, -0.08, 0.06, 0.2].map((y) => <mesh key={`timetable-line-${y}`} position={[0, 1.48 + y, 0.06]} material={M.stoneDark}>
      <boxGeometry args={[0.42, 0.025, 0.01]} />
    </mesh>)}
  </group>;
}

export function SenagaShuttleBusStop({
  mapId,
  ride,
  onSelect,
}: {
  mapId: string;
  ride: OkinawaShuttleBusRideRequest | null;
  onSelect?: () => void;
}) {
  const stop = shuttleBusStopForMap(mapId);
  const canSelect = Boolean(onSelect) && !ride && Boolean(stop);
  const setCursor = (value: string) => {
    if (typeof document !== 'undefined') document.body.style.cursor = value;
  };

  useEffect(() => () => setCursor(''), []);

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    if (canSelect) onSelect?.();
  };

  if (!stop) return null;

  return <group>
    {/* 巴士專用道鋪面與停靠格線：抬到石板廣場之上，避免與廣場鋪面共面閃爍 */}
    <mesh position={[stop.road.x, 0.02, stop.road.z]} rotation={[-Math.PI / 2, 0, 0]} material={M.asphalt} receiveShadow>
      <planeGeometry args={[stop.road.width, stop.road.depth]} />
    </mesh>
    <mesh position={[stop.road.x, 0.024, stop.road.z]} rotation={[-Math.PI / 2, 0, 0]} material={M.roadLine}>
      <planeGeometry args={[0.08, stop.road.depth - 0.4]} />
    </mesh>
    <mesh position={[stop.road.x - stop.road.width / 2 + 0.12, 0.026, stop.road.z]} rotation={[-Math.PI / 2, 0, 0]} material={M.crosswalk}>
      <planeGeometry args={[0.12, stop.road.depth - 0.3]} />
    </mesh>

    <group position={[stop.park.x, 0, stop.park.z]} rotation={[0, stop.park.heading, 0]}>
      {/* 站牌同樣可點擊：透明熱區讓玩家點牌面或立柱都能開啟目的地面板 */}
      <group
        onClick={canSelect ? handleClick : undefined}
        onPointerOver={canSelect ? (event) => { event.stopPropagation(); setCursor('pointer'); } : undefined}
        onPointerOut={canSelect ? () => setCursor('') : undefined}
      >
        <ShuttleBusStopSign stop={stop} />
        <mesh position={[0, 1.9, 0]}>
          <boxGeometry args={[2.3, 2.3, 0.5]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      </group>
      {!ride && <group
        onClick={canSelect ? handleClick : undefined}
        onPointerOver={canSelect ? (event) => { event.stopPropagation(); setCursor('pointer'); } : undefined}
        onPointerOut={canSelect ? () => setCursor('') : undefined}
      >
        <SenagaShuttleBusModel />
        <mesh position={[0, 1.2, 0]}>
          <boxGeometry args={[2.6, 2.6, 5.1]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      </group>}
      <SenagaShuttleBusInterior ride={ride} />
    </group>
  </group>;
}

export default SenagaShuttleBusStop;

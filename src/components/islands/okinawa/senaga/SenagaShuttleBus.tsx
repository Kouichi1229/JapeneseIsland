'use client';

/**
 * 瀬長島接駁巴士站牌與停靠的 3D 車體。
 *
 * 站牌立在廣場入口的臨海道路邊，牌面寫著「瀬長島シャトルバス乗り場」；
 * 點擊巴士或靠近車門按提示即可開啟目的地面板。乘車時車體換成車內視角，
 * 由 `SenagaShuttleBusInterior` 接手相機並播放 5.5 秒車內過渡。
 */
import { useEffect } from 'react';
import type { ThreeEvent } from '@react-three/fiber';
import type { OkinawaShuttleBusRideRequest } from '../../../../features/okinawa/hooks/useOkinawaShuttleBus';
import {
  OKINAWA_SHUTTLE_BUS_PARK,
  OKINAWA_SHUTTLE_BUS_ROAD,
  OKINAWA_SHUTTLE_BUS_SIGN,
  OKINAWA_SHUTTLE_BUS_STOP_LABEL_JA,
} from '../../../../data/okinawa/shuttleBus';
import { OKINAWA_MATS as M } from '../zones/okinawaPalette';
import { Billboard } from '../zones/okinawaBillboard';
import { SenagaShuttleBusModel } from './SenagaShuttleBusModel';
import { SenagaShuttleBusInterior } from './SenagaShuttleBusInterior';

function ShuttleBusStopSign() {
  return <group position={[OKINAWA_SHUTTLE_BUS_SIGN.x - OKINAWA_SHUTTLE_BUS_PARK.x, 0, OKINAWA_SHUTTLE_BUS_SIGN.z - OKINAWA_SHUTTLE_BUS_PARK.z]} rotation={[0, OKINAWA_SHUTTLE_BUS_SIGN.rotation, 0]}>
    <mesh position={[0, OKINAWA_SHUTTLE_BUS_SIGN.postHeight / 2, 0]} material={M.metal} castShadow>
      <cylinderGeometry args={[0.05, 0.06, OKINAWA_SHUTTLE_BUS_SIGN.postHeight, 8]} />
    </mesh>
    <Billboard
      text={OKINAWA_SHUTTLE_BUS_STOP_LABEL_JA}
      color="#2f9fb5"
      width={1.9}
      height={0.34}
      position={[0, 2.18, 0.02]}
      rotation={0}
      fontSize={44}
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
  ride,
  onSelect,
}: {
  ride: OkinawaShuttleBusRideRequest | null;
  onSelect?: () => void;
}) {
  const canSelect = Boolean(onSelect) && !ride;
  const setCursor = (value: string) => {
    if (typeof document !== 'undefined') document.body.style.cursor = value;
  };

  useEffect(() => () => setCursor(''), []);

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    if (canSelect) onSelect?.();
  };

  return <group>
    {/* 臨海道路鋪面與停靠格線 */}
    <mesh position={[OKINAWA_SHUTTLE_BUS_ROAD.x, 0.006, OKINAWA_SHUTTLE_BUS_ROAD.z]} rotation={[-Math.PI / 2, 0, 0]} material={M.asphalt} receiveShadow>
      <planeGeometry args={[OKINAWA_SHUTTLE_BUS_ROAD.width, OKINAWA_SHUTTLE_BUS_ROAD.depth]} />
    </mesh>
    <mesh position={[OKINAWA_SHUTTLE_BUS_ROAD.x, 0.009, OKINAWA_SHUTTLE_BUS_ROAD.z]} rotation={[-Math.PI / 2, 0, 0]} material={M.roadLine}>
      <planeGeometry args={[0.08, OKINAWA_SHUTTLE_BUS_ROAD.depth - 0.4]} />
    </mesh>
    <mesh position={[OKINAWA_SHUTTLE_BUS_ROAD.x - OKINAWA_SHUTTLE_BUS_ROAD.width / 2 + 0.12, 0.01, OKINAWA_SHUTTLE_BUS_ROAD.z]} rotation={[-Math.PI / 2, 0, 0]} material={M.crosswalk}>
      <planeGeometry args={[0.12, OKINAWA_SHUTTLE_BUS_ROAD.depth - 0.3]} />
    </mesh>

    <group position={[OKINAWA_SHUTTLE_BUS_PARK.x, 0, OKINAWA_SHUTTLE_BUS_PARK.z]} rotation={[0, OKINAWA_SHUTTLE_BUS_PARK.heading, 0]}>
      <ShuttleBusStopSign />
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

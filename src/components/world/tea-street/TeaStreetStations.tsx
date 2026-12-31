'use client';

/** 街上的五個站點：四間店面只留門前光圈，第五站是戶外河岸佈告欄與同行朋友。 */
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TEA_STREET_STATIONS, type TeaStreetStationId } from '../../../features/world/engine/teaStreetLayout';
import TeaStreetRiversideBoard from './TeaStreetRiversideBoard';
import TeaStreetFriend from './TeaStreetFriend';
import TeaStreetGuideArrow from './TeaStreetGuideArrow';

function StationRing({ station, target, onTalk }: {
  station: (typeof TEA_STREET_STATIONS)[number];
  target: boolean;
  onTalk?: () => void;
}) {
  const ring = useRef<THREE.Mesh>(null);
  const [x, z] = station.marker;
  useFrame(({ clock }) => {
    if (!ring.current) return;
    const pulse = target ? 1 + Math.sin(clock.elapsedTime * 2.4) * 0.12 : 1;
    ring.current.scale.setScalar(pulse);
    (ring.current.material as THREE.MeshBasicMaterial).opacity = target ? 0.8 : 0.5;
  });
  return <mesh
    ref={ring}
    position={[x, 0.035, z]}
    rotation={[-Math.PI / 2, 0, 0]}
    onClick={onTalk ? (event) => { event.stopPropagation(); onTalk(); } : undefined}
    onPointerOver={onTalk ? () => { document.body.style.cursor = 'pointer'; } : undefined}
    onPointerOut={onTalk ? () => { document.body.style.cursor = 'auto'; } : undefined}
  >
    <ringGeometry args={[0.36, 0.5, 32]} />
    <meshBasicMaterial color={target ? '#ffd06a' : '#ffd79a'} transparent opacity={0.6} depthWrite={false} toneMapped={false} />
  </mesh>;
}

export default function TeaStreetStations({
  announcementStamped = false,
  preview = false,
  targetStation = null,
  onTalkStation,
  onEnterShop,
}: {
  announcementStamped?: boolean;
  preview?: boolean;
  /** 當前見習進度對應的店舖：門前光圈會呼吸，上方掛金色 ▼ 箭頭。 */
  targetStation?: TeaStreetStationId | null;
  /** 點光圈／佈告欄／朋友：戶外互動（進店或開戶外對話由呼叫端決定）。 */
  onTalkStation?: (stationId: TeaStreetStationId) => void;
  /** 點箭頭：直接進店。 */
  onEnterShop?: (stationId: TeaStreetStationId) => void;
}) {
  const talkTo = (id: TeaStreetStationId) => (onTalkStation ? () => onTalkStation(id) : undefined);
  return <group>
    {TEA_STREET_STATIONS.map((station) => <StationRing
      key={`station-ring-${station.id}`}
      station={station}
      target={targetStation === station.id}
      onTalk={talkTo(station.id)}
    />)}
    <TeaStreetRiversideBoard stamped={announcementStamped} preview={preview} onTalk={talkTo('board')} />
    <TeaStreetFriend onTalk={talkTo('board')} />
    <TeaStreetGuideArrow stationId={targetStation} onEnterShop={onEnterShop} />
  </group>;
}

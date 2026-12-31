'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Html } from '@react-three/drei';
import {
  TEA_STREET_STATIONS,
  type TeaStreetStationId,
} from '../../../features/world/engine/teaStreetLayout';
import { getKeigoActByStation, type KeigoActId } from '../../../data/keigo';
import { KEIGO_UI } from '../../../data/keigo/ui';
import { WORLD_FLOAT_LABEL_CLASS } from '../WorldFloatLabel';
import { TEA_STREET_SHOP_PREVIEW, stampPose } from '../../../features/world/engine/teaStreetShopAnimations';
import TeaStreetShopActors, { type ShopReactionState } from './TeaStreetShopActors';

const stationZ = (id: TeaStreetStationId) => TEA_STREET_STATIONS.find((station) => station.id === id)?.z ?? 0;

function StationBadge({ id, english, post = true, showLabel = true, hint, onTalk }: { id: TeaStreetStationId; english: boolean; post?: boolean; showLabel?: boolean; hint?: string; onTalk?: () => void }) {
  const station = TEA_STREET_STATIONS.find((entry) => entry.id === id);
  if (!station) return null;
  const [x, z] = station.marker;
  return <group position={[x, 0, z]}
    onClick={onTalk ? (event) => { event.stopPropagation(); onTalk(); } : undefined}
    onPointerOver={onTalk ? () => { document.body.style.cursor = 'pointer'; } : undefined}
    onPointerOut={onTalk ? () => { document.body.style.cursor = 'auto'; } : undefined}>
    <mesh position={[0, 0.035, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.36, 0.5, 32]} />
      <meshBasicMaterial color="#ffd79a" transparent opacity={0.6} depthWrite={false} toneMapped={false} />
    </mesh>
    {showLabel && <Html position={[0, post ? 1.95 : 2.72, 0]} center zIndexRange={[1, 10]} style={{ pointerEvents: onTalk ? 'auto' : 'none' }}>
      <div
        className={`${WORLD_FLOAT_LABEL_CLASS} tea-station-label`}
        onClick={onTalk ? (event) => { event.stopPropagation(); onTalk(); } : undefined}
        onPointerOver={onTalk ? () => { document.body.style.cursor = 'pointer'; } : undefined}
        onPointerOut={onTalk ? () => { document.body.style.cursor = 'auto'; } : undefined}
        role={onTalk ? 'button' : undefined}
      >
        <strong>{english ? station.nameEn : station.nameZh}</strong>
        <small lang={english ? 'en' : 'ja'}>{english ? station.nameRomaji : station.nameJa}</small>
        {hint && <em className="tea-station-hint">{hint}</em>}
      </div>
    </Html>}
  </group>;
}

function WagashiShop({ z }: { z: number }) {
  const sweets = useMemo(() => ['#e7a3b3', '#d8c47a', '#a8c28e', '#f0e3c8', '#c98a5a', '#e7b7c6'].map((color, index) => ({
    color,
    x: 1.9,
    y: 0.78,
    z: z - 0.75 + index * 0.3,
  })), [z]);
  const navy = useMemo(() => new THREE.MeshStandardMaterial({ color: '#26344f', roughness: 0.92 }), []);
  return <group>
    <mesh position={[2.16, 1.45, z + 1.55]}>
      <boxGeometry args={[0.1, 1.75, 1.0]} />
      <meshStandardMaterial color="#5c3a2b" roughness={0.88} />
    </mesh>
    <mesh position={[2.16, 1.45, z + 1.55]}>
      <boxGeometry args={[0.06, 1.55, 0.82]} />
      <meshStandardMaterial color="#8a6244" roughness={0.86} />
    </mesh>
    <group position={[1.92, 0, z]}>
      <mesh position={[0, 0.29, 0]} castShadow>
        <boxGeometry args={[0.6, 0.58, 2.3]} />
        <meshStandardMaterial color="#7c5a3d" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.58, 0]}>
        <boxGeometry args={[0.62, 0.04, 2.32]} />
        <meshStandardMaterial color="#a87a51" roughness={0.86} />
      </mesh>
      <mesh position={[0, 0.82, 0]}>
        <boxGeometry args={[0.56, 0.5, 2.2]} />
        <meshStandardMaterial color="#d7ecf0" transparent opacity={0.24} roughness={0.08} metalness={0.05} />
      </mesh>
      {sweets.map((sweet, index) => <mesh key={`sweet-${index}`} position={[sweet.x - 1.92, sweet.y, sweet.z - z]}>
        <sphereGeometry args={[0.06, 8, 6]} />
        <meshStandardMaterial color={sweet.color} roughness={0.7} />
      </mesh>)}
    </group>
    {[-0.82, 0, 0.82].map((dz) => <mesh key={`noren-${dz}`} position={[2.14, 2.12, z + dz]}>
      <boxGeometry args={[0.03, 0.64, 0.76]} />
      <primitive object={navy} attach="material" />
    </mesh>)}
    <mesh position={[2.15, 2.5, z]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.025, 0.025, 2.5, 6]} />
      <meshStandardMaterial color="#2c2119" />
    </mesh>
  </group>;
}

function TeaHouse({ z }: { z: number }) {
  const parasolZ = z + 0.92;
  return <group>
    <mesh position={[1.6, 0.34, z]} castShadow receiveShadow>
      <boxGeometry args={[1.0, 0.24, 3.2]} />
      <meshStandardMaterial color="#7a5538" roughness={0.9} />
    </mesh>
    <mesh position={[1.6, 0.475, z]}>
      <boxGeometry args={[0.84, 0.03, 2.55]} />
      <meshStandardMaterial color="#a3262a" roughness={0.88} />
    </mesh>
    <mesh position={[1.58, 0.61, z - 0.15]} castShadow>
      <boxGeometry args={[0.56, 0.1, 0.92]} />
      <meshStandardMaterial color="#5a3d28" roughness={0.9} />
    </mesh>
    {[-0.2, 0.2].map((dx) => <mesh key={`table-leg-${dx}`} position={[1.58 + dx, 0.48, z - 0.15]}>
      <boxGeometry args={[0.06, 0.3, 0.06]} />
      <meshStandardMaterial color="#4a3120" />
    </mesh>)}
    <mesh position={[1.56, 0.69, z + 0.02]}>
      <cylinderGeometry args={[0.1, 0.08, 0.08, 14]} />
      <meshStandardMaterial color="#708b4a" roughness={0.55} />
    </mesh>
    <mesh position={[1.72, 0.68, z - 0.32]}>
      <cylinderGeometry args={[0.055, 0.045, 0.06, 12]} />
      <meshStandardMaterial color="#e8dcc0" roughness={0.72} />
    </mesh>
    <group position={[1.02, 0, parasolZ]}>
      <mesh position={[0, 1.2, 0]}>
        <cylinderGeometry args={[0.032, 0.045, 2.4, 7]} />
        <meshStandardMaterial color="#5f3f28" roughness={0.9} />
      </mesh>
      <mesh position={[0, 2.44, 0]} castShadow>
        <coneGeometry args={[1.06, 0.4, 18]} />
        <meshStandardMaterial color="#b23a35" roughness={0.86} flatShading />
      </mesh>
      <mesh position={[0, 2.66, 0]}>
        <coneGeometry args={[0.1, 0.16, 8]} />
        <meshStandardMaterial color="#7e2a26" roughness={0.9} />
      </mesh>
      <mesh position={[0, 2.32, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.88, 0.015, 4, 22]} />
        <meshStandardMaterial color="#e8c58a" roughness={0.8} />
      </mesh>
    </group>
  </group>;
}

function Inn({ z }: { z: number }) {
  const indigo = useMemo(() => new THREE.MeshStandardMaterial({ color: '#2c3d63', roughness: 0.92 }), []);
  return <group>
    {[-1.16, 1.16].map((dz) => <mesh key={`inn-frame-${dz}`} position={[2.15, 1.4, z + dz]}>
      <boxGeometry args={[0.09, 2.0, 0.1]} />
      <meshStandardMaterial color="#3a281b" roughness={0.9} />
    </mesh>)}
    {Array.from({ length: 9 }, (_, index) => <mesh key={`inn-slat-${index}`} position={[2.14, 1.4, z - 1.04 + index * 0.26]}>
      <boxGeometry args={[0.05, 1.9, 0.05]} />
      <meshStandardMaterial color="#5b3b28" roughness={0.9} />
    </mesh>)}
    <mesh position={[2.15, 2.04, z]}>
      <boxGeometry args={[0.03, 1.05, 2.7]} />
      <primitive object={indigo} attach="material" />
    </mesh>
    <group position={[2.02, 2.0, z - 1.72]}>
      <mesh>
        <boxGeometry args={[0.2, 0.76, 0.5]} />
        <meshStandardMaterial color="#f7ebd1" emissive="#fff0c8" emissiveIntensity={0.85} roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.42, 0]}>
        <boxGeometry args={[0.24, 0.08, 0.56]} />
        <meshStandardMaterial color="#2b2118" />
      </mesh>
      <mesh position={[0.12, 0.42, 0]}>
        <boxGeometry args={[0.3, 0.05, 0.05]} />
        <meshStandardMaterial color="#2b2118" />
      </mesh>
    </group>
    {[-1.05, -0.55, 0, 0.55, 1.05].map((dz, index) => <mesh key={`step-${dz}`} position={[1.42 + (index % 2) * 0.36, 0.04, z + dz]}>
      <cylinderGeometry args={[0.24, 0.26, 0.05, 14]} />
      <meshStandardMaterial color="#b2aa98" roughness={0.96} flatShading />
    </mesh>)}
  </group>;
}

function MeetingArea({ z }: { z: number }) {
  return <group>
    <mesh position={[1.0, 0.74, z]} castShadow>
      <boxGeometry args={[0.9, 0.1, 2.6]} />
      <meshStandardMaterial color="#7d5737" roughness={0.88} />
    </mesh>
    {[[-0.36, -1.12], [-0.36, 1.12], [0.36, -1.12], [0.36, 1.12]].map(([dx, dz]) => <mesh key={`meeting-leg-${dx}-${dz}`} position={[1.0 + dx, 0.37, z + dz]}>
      <boxGeometry args={[0.08, 0.68, 0.08]} />
      <meshStandardMaterial color="#4a3120" />
    </mesh>)}
    {[[-0.4, -1.48], [-0.4, 1.48], [0.4, -1.48], [0.4, 1.48]].map(([dx, dz]) => <mesh key={`stool-${dx}-${dz}`} position={[1.0 + dx, 0.22, z + dz]} castShadow>
      <boxGeometry args={[0.34, 0.44, 0.34]} />
      <meshStandardMaterial color="#8a6240" roughness={0.9} />
    </mesh>)}
    {[
      { x: 0.82, z: z - 0.7, color: '#f2ead8' },
      { x: 0.95, z: z - 0.42, color: '#b53a34' },
      { x: 0.78, z: z + 0.62, color: '#e4d7bd' },
    ].map((box, index) => <group key={`gift-${index}`} position={[box.x, 0.85, box.z]}>
      <mesh castShadow><boxGeometry args={[0.22, 0.16, 0.2]} /><meshStandardMaterial color={box.color} roughness={0.8} /></mesh>
      <mesh position={[0, 0.085, 0]}><boxGeometry args={[0.24, 0.02, 0.06]} /><meshStandardMaterial color="#a3262a" /></mesh>
      <mesh position={[0, 0.085, 0]}><boxGeometry args={[0.06, 0.02, 0.22]} /><meshStandardMaterial color="#a3262a" /></mesh>
    </group>)}
    <group position={[1.02, 0.81, z + 1.0]} rotation={[0, 0.35, 0]}>
      <mesh><boxGeometry args={[0.36, 0.03, 0.46]} /><meshStandardMaterial color="#f6f0df" roughness={0.9} /></mesh>
      <mesh position={[0.04, 0.03, 0]}><boxGeometry args={[0.02, 0.01, 0.34]} /><meshStandardMaterial color="#9c8f78" /></mesh>
      <mesh position={[0, 0.02, 0]} rotation={[0, 0, 0]}><boxGeometry args={[0.02, 0.02, 0.46]} /><meshStandardMaterial color="#6b4a2f" /></mesh>
    </group>
  </group>;
}

function RiversideBoard({ x, z, stamped, preview }: { x: number; z: number; stamped: boolean; preview: boolean }) {
  const seal = useRef<THREE.Group>(null);
  const start = useRef<number | null>(null);
  useFrame(({ clock }) => {
    if (!seal.current) return;
    if (!stamped) { seal.current.scale.setScalar(0.001); return; }
    if (start.current === null) start.current = clock.elapsedTime;
    const elapsed = preview ? TEA_STREET_SHOP_PREVIEW.stamp : clock.elapsedTime - start.current;
    seal.current.scale.setScalar(Math.max(0.001, stampPose(elapsed).seal));
  });
  return <group position={[x, 0, z]}>
    {[-0.85, 0.85].map((dz) => <mesh key={`board-post-${dz}`} position={[0, 1.15, dz]} castShadow>
      <boxGeometry args={[0.1, 2.3, 0.1]} />
      <meshStandardMaterial color="#3a2a1d" roughness={0.9} />
    </mesh>)}
    <mesh position={[0, 1.5, 0]} castShadow>
      <boxGeometry args={[0.1, 1.06, 1.8]} />
      <meshStandardMaterial color="#6b4a2f" roughness={0.9} />
    </mesh>
    <mesh position={[0.055, 1.5, 0]}>
      <boxGeometry args={[0.015, 0.94, 1.64]} />
      <meshStandardMaterial color="#8d6644" roughness={0.88} />
    </mesh>
    {[[-0.45, 0.3], [0.35, -0.2], [-0.05, 0.05], [0.5, 0.32], [-0.55, -0.32]].map(([dz, dy], index) => <mesh key={`paper-${index}`} position={[0.067, 1.5 + dy, dz]} rotation={[0, 0, (index - 2) * 0.03]}>
      <boxGeometry args={[0.006, 0.24, 0.28]} />
      <meshStandardMaterial color="#f4ecd8" roughness={0.94} />
    </mesh>)}
    {stamped && <group position={[0.08, 1.5, 0]}>
      <mesh>
        <boxGeometry args={[0.012, 0.82, 1.5]} />
        <meshStandardMaterial color="#fffdf2" emissive="#fff2cf" emissiveIntensity={0.35} roughness={0.82} />
      </mesh>
      <group ref={seal} position={[0.012, 0.12, 0]}>
        <mesh>
          <boxGeometry args={[0.012, 0.28, 0.28]} />
          <meshStandardMaterial color="#c0392b" emissive="#8f1f16" emissiveIntensity={0.4} roughness={0.6} />
        </mesh>
      </group>
      {[-0.3, 0, 0.3].map((dz) => <mesh key={`stamped-line-${dz}`} position={[0.013, -0.16, dz]}>
        <boxGeometry args={[0.006, 0.025, 0.5]} />
        <meshStandardMaterial color="#6b5a42" roughness={0.9} />
      </mesh>)}
    </group>}
    {[-1, 1].map((side) => <mesh key={`board-roof-${side}`} position={[side * 0.23, 2.12, 0]} rotation={[0, 0, side * 0.5]} castShadow>
      <boxGeometry args={[0.55, 0.06, 2.1]} />
      <meshStandardMaterial color="#24282c" roughness={0.88} flatShading />
    </mesh>)}
    <mesh position={[0, 2.27, 0]}>
      <boxGeometry args={[0.16, 0.08, 2.14]} />
      <meshStandardMaterial color="#191d21" roughness={0.9} />
    </mesh>
  </group>;
}

/** 五個站點：和菓子店、茶屋、町家旅館、店前會議區、河岸佈告板，加上店員互動動畫。 */
export default function TeaStreetStations({ english, labelId, announcementStamped = false, onTalkAct, onEnterShop, reaction = null, actor, preview = false, labelsVisible = true }: {
  english: boolean;
  labelId?: string | null;
  announcementStamped?: boolean;
  onTalkAct?: (actId: KeigoActId) => void;
  /** 點站點走進店面；沒有進店流程時退回直接開對話。 */
  onEnterShop?: (stationId: TeaStreetStationId) => void;
  reaction?: ShopReactionState;
  actor: React.MutableRefObject<THREE.Vector3>;
  preview?: boolean;
  /** 進出店動畫時關掉浮動名牌，鏡頭穿過街景時不會有大字糊在畫面上。 */
  labelsVisible?: boolean;
}) {
  const board = TEA_STREET_STATIONS.find((station) => station.id === 'board')!;
  const talk = (id: TeaStreetStationId) => (onTalkAct ? () => onTalkAct(getKeigoActByStation(id).id) : undefined);
  const enter = (id: TeaStreetStationId) => (onEnterShop ? () => onEnterShop(id) : talk(id));
  const hint = english ? 'Tap to step inside' : KEIGO_UI.tapToEnter;
  return <group>
    <WagashiShop z={stationZ('wagashi')} />
    <TeaHouse z={stationZ('tea-house')} />
    <Inn z={stationZ('inn')} />
    <MeetingArea z={stationZ('meeting')} />
    <RiversideBoard x={board.marker[0]} z={board.marker[1]} stamped={announcementStamped} preview={preview} />
    <TeaStreetShopActors reaction={reaction} actor={actor} preview={preview} stamped={announcementStamped} />
    <StationBadge id="wagashi" english={english} showLabel={labelsVisible && (labelId === undefined || labelId === 'wagashi')} hint={hint} onTalk={enter('wagashi')} />
    <StationBadge id="tea-house" english={english} showLabel={labelsVisible && (labelId === undefined || labelId === 'tea-house')} hint={hint} onTalk={enter('tea-house')} />
    <StationBadge id="inn" english={english} showLabel={labelsVisible && (labelId === undefined || labelId === 'inn')} hint={hint} onTalk={enter('inn')} />
    <StationBadge id="meeting" english={english} showLabel={labelsVisible && (labelId === undefined || labelId === 'meeting')} hint={hint} onTalk={enter('meeting')} />
    <StationBadge id="board" english={english} post={false} showLabel={labelsVisible && (labelId === undefined || labelId === 'board')} hint={hint} onTalk={enter('board')} />
  </group>;
}

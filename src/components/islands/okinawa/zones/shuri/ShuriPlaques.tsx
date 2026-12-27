'use client';

import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import NpcSpeechBubble from '../../../../world/NpcSpeechBubble';
import { SHURI_CASTLE_PLAQUES } from '../../../../../data/okinawa/shuriCastle';
import { OKINAWA_PLAYER_TRACKER } from '../../okinawaPlayerTracker';
import { OKINAWA_MATS as M } from '../okinawaPalette';

const NEAR_RADIUS = 2.6;

/** 單一說明牌：木牌＋小立柱，靠近時浮出琉球王國歷史小知識。 */
function Plaque({ plaque }: { plaque: (typeof SHURI_CASTLE_PLAQUES)[number] }) {
  const [near, setNear] = useState(false);
  const nearRef = useRef(false);
  useFrame(() => {
    const distance = Math.hypot(OKINAWA_PLAYER_TRACKER.x - plaque.x, OKINAWA_PLAYER_TRACKER.z - plaque.z);
    const next = distance < NEAR_RADIUS;
    if (next !== nearRef.current) {
      nearRef.current = next;
      setNear(next);
    }
  });
  return <group position={[plaque.x, plaque.y, plaque.z]}>
    <mesh position={[0, 0.45, 0]} material={M.woodDark} castShadow>
      <cylinderGeometry args={[0.035, 0.045, 0.9, 6]} />
    </mesh>
    <mesh position={[0, 1.02, 0]} rotation={[-0.35, 0, 0]} material={M.woodLight} castShadow>
      <boxGeometry args={[0.72, 0.48, 0.05]} />
    </mesh>
    <mesh position={[0, 1.02, 0.028]} rotation={[-0.35, 0, 0]} material={M.plaster}>
      <planeGeometry args={[0.62, 0.38]} />
    </mesh>
    {near && <NpcSpeechBubble tone="tourist" position={[0.2, 1.75, 0.1]} distanceFactor={11}>
      <p className="font-jp text-[13px] font-black leading-snug text-[#7a2f1d]" lang="ja">{plaque.titleJa}</p>
      <p className="mt-0.5 text-[11px] font-bold leading-snug">{plaque.titleZh}</p>
      <p className="mt-1 text-[10.5px] leading-relaxed opacity-90">{plaque.bodyZh}</p>
      <p className="mt-1 text-[9.5px] leading-relaxed opacity-70">{plaque.bodyEn}</p>
    </NpcSpeechBubble>}
  </group>;
}

/** 首里城四座歷史說明牌（御庭兩座、正殿內兩座）。 */
export function ShuriCastlePlaques() {
  return <group>
    {SHURI_CASTLE_PLAQUES.map((plaque) => <Plaque key={plaque.id} plaque={plaque} />)}
  </group>;
}

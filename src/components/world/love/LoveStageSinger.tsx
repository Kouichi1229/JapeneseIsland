'use client';

/**
 * 夜海星光舞台的歌姬：Live 演唱期間固定在舞台中央麥克風前，
 * 面向 +Z 觀眾側，由 `performing` 律動帶動全身跟拍搖擺。
 */
import type { MutableRefObject } from 'react';
import type * as THREE from 'three';
import type { LoveNpcSpec } from '../../../data/love/npcs';
import type { LovePlayerProfile } from '../../../features/love/types';
import LoveNpc from './LoveNpc';

type LoveStageSingerProps = {
  npc: LoveNpcSpec;
  night: boolean;
  playerRef: MutableRefObject<THREE.Vector3>;
  npcPositionsRef: MutableRefObject<Record<string, { x: number; z: number }>>;
  affectionLevel?: number;
  playerProfile?: LovePlayerProfile | null;
};

export default function LoveStageSinger({
  npc, night, playerRef, npcPositionsRef, affectionLevel = 1, playerProfile = null,
}: LoveStageSingerProps) {
  return <LoveNpc
    key={`live-${npc.id}`}
    npc={npc}
    night={night}
    playerRef={playerRef}
    npcPositionsRef={npcPositionsRef}
    performing
    hideLabel
    affectionLevel={affectionLevel}
    playerProfile={playerProfile}
    onSelect={() => {}}
  />;
}

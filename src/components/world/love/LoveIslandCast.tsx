'use client';

/**
 * 戀愛島的 NPC 群組：依班表登場的巡遊角色，加上心動劇場專屬站位的角色。
 * 純視圖，互動判定與 AI 都在 LoveNpc／features 端，不在此檔。
 */
import type { MutableRefObject } from 'react';
import type * as THREE from 'three';
import type { LoveNpcSpec } from '../../../data/love/npcs';
import type { LovePlayerProfile } from '../../../features/love/types';
import { playUiClick } from '../../../utils/soundEffects';
import LoveNpc from './LoveNpc';

export type LoveIslandCastProps = {
  /** 當前時段的巡遊角色；心動劇場專屬場景時傳空陣列。 */
  npcs: readonly LoveNpcSpec[];
  /** 心動劇場帶到約會地點的角色（不受班表限制）。 */
  cutsceneSpec?: LoveNpcSpec | null;
  night: boolean;
  playerRef: MutableRefObject<THREE.Vector3>;
  npcPositionsRef: MutableRefObject<Record<string, { x: number; z: number }>>;
  talkingNpcId?: string | null;
  npcLevels?: Record<string, number>;
  specialSignals?: Record<string, number>;
  greetSignals?: Record<string, number>;
  playerProfile?: LovePlayerProfile | null;
  onSelectNpc: (npc: LoveNpcSpec) => void;
  onNpcWave?: (npc: LoveNpcSpec) => void;
};

export default function LoveIslandCast({
  npcs,
  cutsceneSpec = null,
  night,
  playerRef,
  npcPositionsRef,
  talkingNpcId = null,
  npcLevels = {},
  specialSignals = {},
  greetSignals = {},
  playerProfile = null,
  onSelectNpc,
  onNpcWave,
}: LoveIslandCastProps) {
  return <>
    {npcs.map((npc) => (
      <LoveNpc
        key={npc.id}
        npc={npc}
        night={night}
        playerRef={playerRef}
        npcPositionsRef={npcPositionsRef}
        talking={talkingNpcId === npc.id}
        affectionLevel={npcLevels[npc.id] ?? 1}
        specialSignal={specialSignals[npc.id] ?? 0}
        greetSignal={greetSignals[npc.id] ?? 0}
        playerProfile={playerProfile}
        onSelect={(selected) => { playUiClick(); onSelectNpc(selected); }}
        onWave={onNpcWave}
      />
    ))}
    {cutsceneSpec && <LoveNpc
      key={`heart-${cutsceneSpec.id}`}
      npc={cutsceneSpec}
      night={night}
      playerRef={playerRef}
      npcPositionsRef={npcPositionsRef}
      talking
      hideLabel
      hideBubble
      affectionLevel={npcLevels[cutsceneSpec.id] ?? 1}
      playerProfile={playerProfile}
      onSelect={() => {}}
    />}
  </>;
}

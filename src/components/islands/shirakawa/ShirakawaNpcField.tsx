'use client';

/**
 * 分區 NPC 群：依資料把該分區的冬夜 NPC 排進場景，
 * 並在當前主線站點的 NPC 頭頂掛上懸浮金色 ▼。
 */
import type { ShirakawaNpc, ShirakawaNpcAction } from '../../../data/shirakawa/npcs';
import type { ShirakawaZoneId } from '../../../data/shirakawa/zones';
import { shirakawaNpcsForZone } from '../../../features/shirakawa/engine/shirakawaNpcPlacement';
import ShirakawaGuideArrow from './ShirakawaGuideArrow';
import ShirakawaNpcActor from './npcs/ShirakawaNpcActor';

export default function ShirakawaNpcField({
  zoneId,
  targetNpcId,
  reaction,
  onTalk,
}: {
  zoneId: ShirakawaZoneId;
  targetNpcId: string | null;
  reaction?: { npcId: string; action: ShirakawaNpcAction; nonce: number } | null;
  onTalk: (npc: ShirakawaNpc) => void;
}) {
  const npcs = shirakawaNpcsForZone(zoneId);
  const target = npcs.find((npc) => npc.id === targetNpcId) ?? null;
  return <>
    {npcs.map((npc) => <ShirakawaNpcActor
      key={npc.id}
      npc={npc}
      onTalk={onTalk}
      highlighted={npc.id === targetNpcId}
      reaction={reaction && reaction.npcId === npc.id ? reaction : null}
    />)}
    {target && <ShirakawaGuideArrow npc={target} onSelect={onTalk} />}
  </>;
}

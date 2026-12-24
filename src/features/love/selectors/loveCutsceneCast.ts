/**
 * 心動劇場演出期間的角色卡司（純邏輯）。
 *
 * 同一時間場上只能有一個「正在演出的該角色」：巡邏 NPC 暫時退場，
 * 星光 Live 歌姬若與劇場主角是同一人也不得另外生成。否則 Reina Lv.5
 * 星光舞台告白會同時出現巡邏 Reina、歌姬 Reina 與劇場 Reina。
 */

type LoveCastMember = { id: string };

/** 劇場期間要保留的巡邏 NPC；參與演出或正在台上演唱的角色一律暫時卸載。 */
export function loveCutscenePatrolNpcs<T extends LoveCastMember>(
  scheduled: readonly T[],
  cutsceneNpcId?: string | null,
  liveNpcId?: string | null,
): T[] {
  const hidden = new Set([cutsceneNpcId, liveNpcId].filter((id): id is string => Boolean(id)));
  if (!hidden.size) return [...scheduled];
  return scheduled.filter((npc) => !hidden.has(npc.id));
}

/** 劇場主角兼任歌姬時不再建立歌姬實例，回傳 null 代表「不生成」。 */
export function loveCutsceneSingerId(
  liveNpcId?: string | null,
  cutsceneNpcId?: string | null,
): string | null {
  if (!liveNpcId) return null;
  return liveNpcId === cutsceneNpcId ? null : liveNpcId;
}

/**
 * 場上該角色的實例數：巡邏（0 或 1）＋劇場演出（0 或 1）＋星光歌姬（0 或 1）。
 * 正常演出期間永遠是 1，只有劇場結束回到自由探索才會恢復成巡邏的那一隻。
 */
export function countLoveCharacterInstances(
  npcId: string,
  options: {
    scheduledNpcIds: readonly string[];
    cutsceneNpcId?: string | null;
    liveNpcId?: string | null;
  },
): number {
  const patrol = loveCutscenePatrolNpcs(
    options.scheduledNpcIds.map((id) => ({ id })),
    options.cutsceneNpcId,
    options.liveNpcId,
  ).filter((npc) => npc.id === npcId).length;
  const cutscene = options.cutsceneNpcId === npcId ? 1 : 0;
  const singer = loveCutsceneSingerId(options.liveNpcId, options.cutsceneNpcId) === npcId ? 1 : 0;
  return patrol + cutscene + singer;
}

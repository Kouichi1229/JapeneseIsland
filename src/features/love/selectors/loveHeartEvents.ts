/**
 * 心動小劇場的觸發與場景純函式。
 *
 * 事件只在角色已跑完初次見面、親密度達到事件等級，且尚未看過時排隊；
 * 每場演出只會觸發一次，觀看後把 eventId 寫進 `viewedHeartEventIds`。
 */
import { loveHeartEventsFor, type LoveHeartEvent } from '../../../data/love/heartEvents';
import {
  LOVE_NPC_IDS,
  type LoveNpcId,
  type LoveNpcState,
  type LoveSaveState,
  type LoveTimeOfDay,
} from '../types';

export type LoveHeartEventScene = {
  theme: LoveTimeOfDay;
  x: number;
  z: number;
  label: string;
};

export function loveViewedHeartEventIds(state: LoveSaveState, npcId: LoveNpcId): string[] {
  return state.npcs[npcId]?.viewedHeartEventIds ?? [];
}

export function hasLoveViewedHeartEvent(
  state: LoveSaveState,
  npcId: LoveNpcId,
  eventId: string,
): boolean {
  return loveViewedHeartEventIds(state, npcId).includes(eventId);
}

/** 取得該角色下一個待演出的心動事件；沒有就回傳 null。 */
export function lovePendingHeartEvent(state: LoveSaveState, npcId: LoveNpcId): LoveHeartEvent | null {
  const npc = state.npcs[npcId];
  if (!npc || state.metCharacters?.[npcId] !== true) return null;
  const viewed = new Set(npc.viewedHeartEventIds ?? []);
  return loveHeartEventsFor(npcId)
    .filter((event) => event.level <= npc.level && !viewed.has(event.id))
    .sort((a, b) => a.level - b.level)[0] ?? null;
}

/** 依角色順序找出全島下一個待演出事件，讓沙盒依序播放。 */
export function loveNextPendingHeartEvent(
  state: LoveSaveState,
): { npcId: LoveNpcId; event: LoveHeartEvent } | null {
  for (const npcId of LOVE_NPC_IDS) {
    const event = lovePendingHeartEvent(state, npcId);
    if (event) return { npcId, event };
  }
  return null;
}

export function withLoveHeartEventViewed(
  state: LoveSaveState,
  npcId: LoveNpcId,
  eventId: string,
): LoveSaveState {
  const npc = state.npcs[npcId];
  if (!npc || !eventId) return state;
  if ((npc.viewedHeartEventIds ?? []).includes(eventId)) return state;
  return {
    ...state,
    npcs: {
      ...state.npcs,
      [npcId]: {
        ...npc,
        viewedHeartEventIds: [...(npc.viewedHeartEventIds ?? []), eventId],
      } as LoveNpcState,
    },
  };
}

/**
 * 劇場轉場時要套用的天色與傳送座標。
 * 傳送點是玩家的面對面站位 `location.player`，不是角色站位，
 * 避免玩家被送到橋下運河或家具碰撞體裡。
 */
export function loveHeartEventScene(event: LoveHeartEvent): LoveHeartEventScene {
  return {
    theme: event.timeOfDay,
    x: event.location.player.x,
    z: event.location.player.z,
    label: event.location.label,
  };
}

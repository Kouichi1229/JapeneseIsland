/**
 * 日常聊天的「不重複輪播」純函式。
 *
 * `recentDailyChatIds` 以最新在前保存最近看過的話題；只要同階層還有沒看過的
 * 話題，一定先挑新的；全部看過一輪後，才從最久以前看過的話題重新循環。
 */
import { loveDailyChatsFor, type LoveDailyChat, type LoveDailyChatOption } from '../../../data/love/dailyChats';
import type { LoveIntimacyLevel, LoveNpcId, LoveNpcState, LoveSaveState } from '../types';

export const LOVE_CHAT_RECENT_LIMIT = 48;

/** Fresh option order per visit so repeat conversations never look identical. */
export function shuffleLoveChatOptions(
  options: readonly LoveDailyChatOption[],
  random: () => number = Math.random,
): LoveDailyChatOption[] {
  const list = [...options];
  for (let index = list.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [list[index], list[swap]] = [list[swap], list[index]];
  }
  return list;
}

export function loveDailyChatPool(npcId: LoveNpcId, level: LoveIntimacyLevel): LoveDailyChat[] {
  return loveDailyChatsFor(npcId, level);
}

export function pickLoveDailyChat(
  npcId: LoveNpcId,
  level: LoveIntimacyLevel,
  recentIds: readonly string[] = [],
  random: () => number = Math.random,
): LoveDailyChat | null {
  const pool = loveDailyChatPool(npcId, level);
  if (pool.length === 0) return null;
  const recent = recentIds.filter((id) => pool.some((chat) => chat.id === id));
  const unseen = pool.filter((chat) => !recent.includes(chat.id));
  if (unseen.length > 0) return unseen[Math.floor(random() * unseen.length)] ?? unseen[0];

  let pick = pool[0];
  let oldestIndex = -1;
  for (const chat of pool) {
    const index = recent.lastIndexOf(chat.id);
    if (index > oldestIndex) {
      oldestIndex = index;
      pick = chat;
    }
  }
  return pick;
}

export function loveRecentDailyChatIds(state: LoveSaveState, npcId: LoveNpcId): string[] {
  return state.npcs[npcId]?.recentDailyChatIds ?? [];
}

export function withLoveDailyChatSeen(
  state: LoveSaveState,
  npcId: LoveNpcId,
  chatId: string,
): LoveSaveState {
  const npc = state.npcs[npcId];
  if (!npc || !chatId) return state;
  const recent = [chatId, ...(npc.recentDailyChatIds ?? []).filter((id) => id !== chatId)]
    .slice(0, LOVE_CHAT_RECENT_LIMIT);
  return {
    ...state,
    npcs: {
      ...state.npcs,
      [npcId]: { ...npc, recentDailyChatIds: recent } as LoveNpcState,
    },
  };
}

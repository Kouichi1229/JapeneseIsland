/**
 * 戀愛心動島「分階日常聊天」對話池（純資料層）。
 *
 * 六位角色在 Lv.1／Lv.2 各 8 組、Lv.3～Lv.5 各 9 組，
 * 全島共 258 組不重複輪播。
 * 每組固定三個回答：大心動 +15、普通 +5、白目踩雷 -5（附角色專屬吐槽）。
 * 只匯入型別，不碰 React／window／Three.js；輪播規則在
 * `features/love/selectors/loveDailyChats.ts`。
 * 角色資料分檔放在 `data/love/dailyChats/`，避免單檔超過 400 行。
 */
import type { LoveEmotion, LoveIntimacyLevel, LoveNpcId } from './types';
import { HARU_DAILY_CHATS } from './dailyChats/haru';
import { MOMO_DAILY_CHATS } from './dailyChats/momo';
import { REN_DAILY_CHATS } from './dailyChats/ren';
import { KOTOHA_DAILY_CHATS } from './dailyChats/kotoha';
import { SHION_DAILY_CHATS } from './dailyChats/shion';
import { REINA_DAILY_CHATS } from './dailyChats/reina';
import { HARU_DAILY_CHATS_EXPANSION } from './dailyChats/haruExpansion';
import { MOMO_DAILY_CHATS_EXPANSION } from './dailyChats/momoExpansion';
import { REN_DAILY_CHATS_EXPANSION } from './dailyChats/renExpansion';
import { KOTOHA_DAILY_CHATS_EXPANSION } from './dailyChats/kotohaExpansion';
import { SHION_DAILY_CHATS_EXPANSION } from './dailyChats/shionExpansion';
import { REINA_DAILY_CHATS_EXPANSION } from './dailyChats/reinaExpansion';

export type LoveDailyChatKind = 'big' | 'normal' | 'blunder';

export type LoveDailyChatOption = {
  id: string;
  labelJa: string;
  labelZh: string;
  labelEn: string;
  delta: 15 | 5 | -5;
  emotion: LoveEmotion;
  kind: LoveDailyChatKind;
  replyJa: string;
  replyZh: string;
  replyEn: string;
  /** 白目踩雷時角色忍不住的可愛吐槽。 */
  tsukkomiZh?: string;
  tsukkomiEn?: string;
};

export type LoveDailyChat = {
  id: string;
  npcId: LoveNpcId;
  level: LoveIntimacyLevel;
  topicZh: string;
  topicEn: string;
  lineJa: string;
  lineZh: string;
  lineEn: string;
  emotion: LoveEmotion;
  options: [LoveDailyChatOption, LoveDailyChatOption, LoveDailyChatOption];
};

export const LOVE_DAILY_CHATS: LoveDailyChat[] = [
  ...HARU_DAILY_CHATS,
  ...MOMO_DAILY_CHATS,
  ...REN_DAILY_CHATS,
  ...KOTOHA_DAILY_CHATS,
  ...SHION_DAILY_CHATS,
  ...REINA_DAILY_CHATS,
];

/** 本次新增、尚未預錄語音的日常聊天；執行 `npm run audio:love` 後可補齊。 */
export const LOVE_DAILY_CHAT_EXPANSIONS: LoveDailyChat[] = [
  ...HARU_DAILY_CHATS_EXPANSION,
  ...MOMO_DAILY_CHATS_EXPANSION,
  ...REN_DAILY_CHATS_EXPANSION,
  ...KOTOHA_DAILY_CHATS_EXPANSION,
  ...SHION_DAILY_CHATS_EXPANSION,
  ...REINA_DAILY_CHATS_EXPANSION,
];

export function loveDailyChatsFor(npcId: LoveNpcId, level?: LoveIntimacyLevel): LoveDailyChat[] {
  return LOVE_DAILY_CHATS.filter((chat) => chat.npcId === npcId && (level === undefined || chat.level <= level));
}

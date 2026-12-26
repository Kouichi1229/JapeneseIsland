/**
 * 戀愛心動島「純閒聊」台詞包（純資料層）。
 *
 * 六位角色各 32 句，全島共 192 句：四層好感度各 6 句、7 句情境句與 1 句 5% 稀有句。
 * 每句都附中文翻譯與 N5–N3 文法小筆記，讓「今日 3 次好感對話用完」之後仍能無限閒聊。
 * 台詞分檔放在 `data/love/casualChats/`；輪替與持久化在
 * `features/love/selectors/casualChatSelector.ts` 與
 * `features/love/persistence/casualChatStorage.ts`。
 */
import type { LoveNpcId } from './types';
import { HARU_CASUAL_CHATS } from './casualChats/haru';
import { MOMO_CASUAL_CHATS } from './casualChats/momo';
import { REN_CASUAL_CHATS } from './casualChats/ren';
import { KOTOHA_CASUAL_CHATS } from './casualChats/kotoha';
import { SHION_CASUAL_CHATS } from './casualChats/shion';
import { REINA_CASUAL_CHATS } from './casualChats/reina';

/** 好感度四層；Lv.4 與 Lv.5 共用第四層。 */
export type LoveCasualChatTier = 1 | 2 | 3 | 4;

/** 情境句的觸發條件；優先於四層輪替。 */
export type LoveCasualChatSituation =
  | 'revisit'
  | 'streak'
  | 'night'
  | 'morning'
  | 'grammar'
  | 'mistake'
  | 'rain';

export type LoveCasualChatKind = 'tier' | 'situation' | 'rare';

export type LoveCasualChat = {
  id: string;
  npcId: LoveNpcId;
  kind: LoveCasualChatKind;
  /** 只有 `kind === 'tier'` 的句子有分層。 */
  tier?: LoveCasualChatTier;
  /** 只有 `kind === 'situation'` 的句子有情境。 */
  situation?: LoveCasualChatSituation;
  lineJa: string;
  lineZh: string;
  /** 文法小筆記：句型與簡短說明（N5–N3）。 */
  grammarZh: string;
};

export const LOVE_CASUAL_CHATS: LoveCasualChat[] = [
  ...HARU_CASUAL_CHATS,
  ...MOMO_CASUAL_CHATS,
  ...REN_CASUAL_CHATS,
  ...KOTOHA_CASUAL_CHATS,
  ...SHION_CASUAL_CHATS,
  ...REINA_CASUAL_CHATS,
];

export const LOVE_CASUAL_SITUATIONS: readonly LoveCasualChatSituation[] = [
  'revisit', 'streak', 'night', 'morning', 'grammar', 'mistake', 'rain',
];

export function loveCasualChatsFor(npcId: LoveNpcId): LoveCasualChat[] {
  return LOVE_CASUAL_CHATS.filter((chat) => chat.npcId === npcId);
}

/**
 * 戀愛心動島的存檔型別契約（純型別，不含瀏覽器 API）。
 *
 * 共用型別與數值（NPC ID、好感度門檻、稱呼後綴）定義在 `src/data/love/types.ts`，
 * 這裡只保留存檔結構，並 re-export 共用部分讓既有 import 維持可用。
 * 舊存檔缺少 `viewedHeartEventIds`／`recentDailyChatIds`／`unlockedKeepsakes` 時，
 * 由正規化補上空陣列，既有好感度與收藏完全不受影響。
 */

import type { LoveIntimacyLevel, LoveNpcId } from '../../data/love/types';

export * from '../../data/love/types';

export type LoveNpcState = {
  affection: number;
  level: LoveIntimacyLevel;
  /** 已送過的特產 ID；同一件特產對同一位 NPC 只加成一次。 */
  giftedSouvenirIds: string[];
  talksUsedToday: number;
  /** 已觀看的心動小劇場 ID，避免同一階段重複觸發。 */
  viewedHeartEventIds: string[];
  /** 最近看過的日常聊天 ID（最新在前），供不重複輪播使用。 */
  recentDailyChatIds: string[];
};

/** 今日抽到的戀愛御神籤；`date` 不是今天時視為尚未抽籤。 */
export type LoveOmikujiRecord = {
  date: string;
  fortuneId: string;
};

export type LoveSaveState = {
  version: 1;
  /** `talksUsedToday` 所屬的本地日期（YYYY-MM-DD）。 */
  date: string;
  npcs: Record<LoveNpcId, LoveNpcState>;
  collectedBottleIds: string[];
  omikuji: LoveOmikujiRecord | null;
  /** 是否已跑完初次見面自我介紹；舊存檔缺這個欄位時全部視為尚未見面。 */
  metCharacters: Record<LoveNpcId, boolean>;
  /** Lv.5 告白事件解鎖的定情信物；舊存檔缺這個欄位時視為尚未取得任何信物。 */
  unlockedKeepsakes: LoveNpcId[];
};

/** 主人翁稱呼後綴；空字串代表直接叫名字。 */
export const LOVE_NAME_SUFFIXES = ['', 'さん', 'くん', 'ちゃん'] as const;
export type LoveNameSuffix = (typeof LOVE_NAME_SUFFIXES)[number];

/**
 * 心動劇場的播放來源：QA 導演模式（不寫存檔）、相簿重溫（播放已解鎖 CG）
 * 與相簿重新挑戰（走正式流程，選最心動選項才會解鎖 CG）。
 */
export type LoveHeartEventPlayMode = 'director' | 'replay' | 'challenge';

/** 心動相簿的 CG 解鎖紀錄，獨立存於 `jli_love_unlocked_cgs_v1`。 */
export type LoveCgSaveState = {
  version: 1;
  /** 已解鎖的 CG ID（例如 `haru_heart2`）。 */
  unlockedCgIds: string[];
};

/** 首次登島填寫的主人翁名片，獨立存於 `love_island_player_profile`。 */
export type LovePlayerProfile = {
  version: 1;
  name: string;
  suffix: LoveNameSuffix;
  updatedAt: string;
};

/** 單一角色的純閒聊輪替紀錄（包含嚴格排除用的昨日出現句）。 */
export type LoveCasualChatNpcHistory = {
  /** 最近顯示的一句；下一次抽句嚴格排除。 */
  lastId: string;
  /** 今天已聊過的句子（最新在前）。 */
  todayIds: string[];
  /** 昨天出現過的句子；跨日輪替時嚴格排除。 */
  yesterdayIds: string[];
  /** 連續登入天數（含今天）。 */
  streak: number;
  /** 最後一次閒聊的本地日期（YYYY-MM-DD）。 */
  lastSeenDate: string;
};

/** 純閒聊紀錄，獨立存於 `jli_love_casual_chat_history_v1`。 */
export type LoveCasualChatHistory = {
  version: 1;
  /** `todayIds` 所屬的本地日期。 */
  date: string;
  npcs: Partial<Record<LoveNpcId, LoveCasualChatNpcHistory>>;
};

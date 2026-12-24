/**
 * 戀愛心動島的存檔型別契約（純型別與常數，不含瀏覽器 API）。
 *
 * 好感度以 0～100 儲存，親密度等級 Lv.1～Lv.4 由數值換算；
 * 每位 NPC 每天最多 3 次對話（`talksUsedToday` 於跨日時歸零）。
 */

export const LOVE_NPC_IDS = ['haru', 'momo', 'ren', 'kotoha', 'shion', 'reina'] as const;
export type LoveNpcId = (typeof LOVE_NPC_IDS)[number];

export type LoveEmotion = 'normal' | 'blush' | 'surprise';
export type LoveIntimacyLevel = 1 | 2 | 3 | 4;

export const LOVE_AFFECTION_MAX = 100;
export const LOVE_DAILY_TALKS = 3;
export const LOVE_GIFT_BONUS = 10;
export const LOVE_GIFT_DEFAULT_BONUS = 2;
/** 首次見面自我介紹跑完後的初識好感度加分。 */
export const LOVE_FIRST_MEETING_BONUS = 10;

export type LoveNpcState = {
  affection: number;
  level: LoveIntimacyLevel;
  /** 已送過的特產 ID；同一件特產對同一位 NPC 只加成一次。 */
  giftedSouvenirIds: string[];
  talksUsedToday: number;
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
};

/** 主人翁稱呼後綴；空字串代表直接叫名字。 */
export const LOVE_NAME_SUFFIXES = ['', 'さん', 'くん', 'ちゃん'] as const;
export type LoveNameSuffix = (typeof LOVE_NAME_SUFFIXES)[number];

/** 首次登島填寫的主人翁名片，獨立存於 `love_island_player_profile`。 */
export type LovePlayerProfile = {
  version: 1;
  name: string;
  suffix: LoveNameSuffix;
  updatedAt: string;
};

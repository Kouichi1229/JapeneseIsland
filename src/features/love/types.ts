/**
 * 戀愛心動島的存檔型別契約（純型別與常數，不含瀏覽器 API）。
 *
 * 好感度以 0～100 儲存，換算成《牧場物語》式五階親密度 Lv.1～Lv.5；
 * 每位 NPC 每天最多 3 次對話（`talksUsedToday` 於跨日時歸零）。
 * 舊存檔缺少 `viewedHeartEventIds`／`recentDailyChatIds`／`unlockedKeepsakes` 時，
 * 由正規化補上空陣列，既有好感度與收藏完全不受影響。
 */

export const LOVE_NPC_IDS = ['haru', 'momo', 'ren', 'kotoha', 'shion', 'reina'] as const;
export type LoveNpcId = (typeof LOVE_NPC_IDS)[number];

export type LoveEmotion = 'normal' | 'blush' | 'surprise' | 'sad';
export type LoveIntimacyLevel = 1 | 2 | 3 | 4 | 5;
export type LoveTimeOfDay = 'day' | 'night';

export const LOVE_AFFECTION_MAX = 100;
export const LOVE_DAILY_TALKS = 3;
export const LOVE_GIFT_BONUS = 10;
export const LOVE_GIFT_DEFAULT_BONUS = 2;
/** 首次見面自我介紹跑完後的初識好感度加分。 */
export const LOVE_FIRST_MEETING_BONUS = 10;

/** 五階好感度門檻；陣列索引 + 1 即為 Lv. */
export const LOVE_LEVEL_THRESHOLDS = [0, 20, 40, 60, 80] as const;

export type LoveLevelMeta = {
  level: LoveIntimacyLevel;
  threshold: number;
  heart: string;
  labelZh: string;
};

export const LOVE_LEVEL_META: readonly LoveLevelMeta[] = [
  { level: 1, threshold: 0, heart: '♡', labelZh: '白心初識' },
  { level: 2, threshold: 20, heart: '🩷', labelZh: '粉心好感' },
  { level: 3, threshold: 40, heart: '💕', labelZh: '雙粉心曖昧' },
  { level: 4, threshold: 60, heart: '💖', labelZh: '閃耀心動' },
  { level: 5, threshold: 80, heart: '❤️‍🔥', labelZh: '滿溢紅心' },
];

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

/** 首次登島填寫的主人翁名片，獨立存於 `love_island_player_profile`。 */
export type LovePlayerProfile = {
  version: 1;
  name: string;
  suffix: LoveNameSuffix;
  updatedAt: string;
};

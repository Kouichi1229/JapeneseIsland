/**
 * 戀愛心動島的共用型別與數值（純資料，不引入 React／瀏覽器 API）。
 *
 * 好感度以 0～500 儲存，換算成《牧場物語》式五階親密度 Lv.1～Lv.5；
 * 每位 NPC 每天最多 3 次對話。存檔結構本身留在 `features/love/types.ts`。
 */

export const LOVE_NPC_IDS = ['haru', 'momo', 'ren', 'kotoha', 'shion', 'reina'] as const;
export type LoveNpcId = (typeof LOVE_NPC_IDS)[number];

export type LoveEmotion = 'normal' | 'blush' | 'surprise' | 'sad';
export type LoveIntimacyLevel = 1 | 2 | 3 | 4 | 5;
export type LoveTimeOfDay = 'day' | 'night';

export const LOVE_AFFECTION_MAX = 500;
export const LOVE_DAILY_TALKS = 3;
export const LOVE_GIFT_BONUS = 10;
export const LOVE_GIFT_DEFAULT_BONUS = 2;
/** 首次見面自我介紹跑完後的初識好感度加分。 */
export const LOVE_FIRST_MEETING_BONUS = 10;

/** 五階好感度門檻；陣列索引 + 1 即為 Lv. */
export const LOVE_LEVEL_THRESHOLDS = [0, 100, 200, 300, 400] as const;

export type LoveLevelMeta = {
  level: LoveIntimacyLevel;
  threshold: number;
  heart: string;
  labelZh: string;
};

export const LOVE_LEVEL_META: readonly LoveLevelMeta[] = [
  { level: 1, threshold: 0, heart: '♡', labelZh: '白心初識' },
  { level: 2, threshold: 100, heart: '🩷', labelZh: '粉心好感' },
  { level: 3, threshold: 200, heart: '💕', labelZh: '雙粉心曖昧' },
  { level: 4, threshold: 300, heart: '💖', labelZh: '閃耀心動' },
  { level: 5, threshold: 400, heart: '❤️‍🔥', labelZh: '滿溢紅心' },
];

/**
 * `jli-progress` 存檔的正規化與版本遷移。
 *
 * 紅線：不新增、不改名、不重排任何存檔欄位。舊版 JSON 缺欄位時補預設值，
 * 未知值一律回退安全預設，永不拋出例外。本檔不得匯入 React 或瀏覽器 API
 * （`encodeSaveCode` 只用 TextEncoder／btoa，Node 與瀏覽器皆可執行）。
 */

import {
  DEFAULT_APPEARANCE,
  STARTER_COSMETIC_IDS,
  isEyebrowStyleValue,
  isEyeColorValue,
  isEyeStyleValue,
  isHairColorValue,
  isHeadwearValue,
  isMouthStyleValue,
  isOutfitValue,
  isPetValue,
  isSkinToneValue,
  normalizeCosmeticId,
  normalizeHairstyle,
  outfitForShirtColor,
  shirtColorForOutfit,
} from '../../../data/cosmetics';
import { OMAMORI_IDS } from '../../../data/culture/omamori';
import { isLoveKeepsakeId } from '../../love/selectors/keepsakes';
import {
  sanitizeEmaWishes,
  sanitizeOmamoriIds,
  sanitizeOmikujiDate,
  sanitizeOmikujiTies,
} from '../../culture/keepsakes';
import type { CharacterAppearance, UserProgress } from '../../../types';

/** 全新使用者的進度。每次呼叫都回傳獨立物件，避免共用陣列被就地修改。 */
export function createDefaultProgress(): UserProgress {
  return {
    completedGrammarIds: [],
    completedQuizIds: [],
    incorrectQuizIds: [],
    earnedBadgeIslandIds: [],
    visitedSpotIds: [],
    coins: 0,
    unlockedCosmetics: [...STARTER_COSMETIC_IDS],
    purchasedSouvenirIds: [],
    purchasedOmamoriIds: [],
    emaWishes: [],
    omikujiTies: [],
    omikujiLastFreeDate: '',
    appearance: { ...DEFAULT_APPEARANCE },
    dailyBottleCompletions: 0,
    culturalGoshuin: [],
    updatedAt: new Date().toISOString(),
  };
}

/** 初始外觀永遠可用；存檔中的未知 ID 一律正規化後保留。 */
export function mergeUnlocked(list?: string[]): string[] {
  return [...new Set([...STARTER_COSMETIC_IDS, ...(list ?? []).map(normalizeCosmeticId)])];
}

/** 補齊外觀缺欄位，並把舊版 `shirtColor` 對應回服裝，未知值退回預設。 */
export function mergeAppearance(raw?: Partial<CharacterAppearance> | null): CharacterAppearance {
  const merged = { ...DEFAULT_APPEARANCE, ...(raw ?? {}) };
  if (!raw?.outfit) {
    const legacy = outfitForShirtColor(raw?.shirtColor);
    merged.outfit = legacy ?? DEFAULT_APPEARANCE.outfit;
  }
  merged.hairStyle = normalizeHairstyle(merged.hairStyle);
  if (!isHairColorValue(merged.hairColor)) merged.hairColor = DEFAULT_APPEARANCE.hairColor;
  if (!isHeadwearValue(merged.headwear)) merged.headwear = DEFAULT_APPEARANCE.headwear;
  if (!isOutfitValue(merged.outfit)) merged.outfit = DEFAULT_APPEARANCE.outfit;
  if (!isPetValue(merged.pet)) merged.pet = DEFAULT_APPEARANCE.pet;
  if (!isSkinToneValue(merged.skinTone)) merged.skinTone = DEFAULT_APPEARANCE.skinTone;
  if (!isEyeStyleValue(merged.eyeStyle)) {
    // 舊版第 5 款「星星眼」已整併，超出範圍時退到最接近的第 4 款。
    const legacyEye = Number(merged.eyeStyle);
    merged.eyeStyle = legacyEye > 4 ? 4 : DEFAULT_APPEARANCE.eyeStyle;
  }
  if (!isEyebrowStyleValue(merged.eyebrowStyle)) merged.eyebrowStyle = DEFAULT_APPEARANCE.eyebrowStyle;
  if (!isMouthStyleValue(merged.mouthStyle)) merged.mouthStyle = DEFAULT_APPEARANCE.mouthStyle;
  if (!isEyeColorValue(merged.eyeColor)) merged.eyeColor = DEFAULT_APPEARANCE.eyeColor;
  // 舊存檔沒有 equippedKeepsake：安全預設為 null（卸下），未知角色 ID 也一律丟棄。
  merged.equippedKeepsake = isLoveKeepsakeId(merged.equippedKeepsake) ? merged.equippedKeepsake : null;
  merged.shirtColor = shirtColorForOutfit(merged.outfit);
  return merged;
}

/**
 * 把任何版本的存檔正規化為目前結構。
 * 保留 `parsed` 既有的所有欄位，只補上缺少／非法的收藏與外觀欄位。
 */
export function normalizeProgress(parsed: Partial<UserProgress>): UserProgress {
  return {
    ...createDefaultProgress(),
    ...parsed,
    unlockedCosmetics: mergeUnlocked(parsed.unlockedCosmetics),
    purchasedSouvenirIds: parsed.purchasedSouvenirIds ?? [],
    purchasedOmamoriIds: sanitizeOmamoriIds(parsed.purchasedOmamoriIds, OMAMORI_IDS),
    emaWishes: sanitizeEmaWishes(parsed.emaWishes),
    omikujiTies: sanitizeOmikujiTies(parsed.omikujiTies),
    omikujiLastFreeDate: sanitizeOmikujiDate(parsed.omikujiLastFreeDate),
    culturalGoshuin: parsed.culturalGoshuin ?? [],
    appearance: mergeAppearance(parsed.appearance),
  };
}

/** 匯出存檔碼：`JLI1-` 前綴＋UTF-8 JSON 的 base64，讓日文內容可安全複製。 */
export function encodeSaveCode(data: UserProgress): string {
  const json = JSON.stringify(data);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  bytes.forEach((b) => { binary += String.fromCharCode(b); });
  return 'JLI1-' + btoa(binary);
}

/** 解析存檔碼或純 JSON；格式錯誤時拋出，由呼叫端決定如何提示使用者。 */
export function decodeSaveCode(raw: string): Partial<UserProgress> {
  const trimmed = raw.trim();
  if (trimmed.startsWith('JLI1-')) {
    const binary = atob(trimmed.slice(5));
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes)) as Partial<UserProgress>;
  }
  return JSON.parse(trimmed) as Partial<UserProgress>;
}

/** 站長測試模式的存檔快照。 */
export type DevSnapshot = { progress: UserProgress; secretUnlocked: string | null };

/** 正規化快照內容；沒有進度資料時視為無效快照。 */
export function parseDevSnapshot(raw: unknown): DevSnapshot | null {
  if (!raw || typeof raw !== 'object') return null;
  const parsed = raw as Partial<DevSnapshot>;
  if (!parsed.progress) return null;
  return {
    progress: normalizeProgress(parsed.progress),
    secretUnlocked: parsed.secretUnlocked ?? null,
  };
}

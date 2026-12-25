/**
 * `jli_vocab_rpg_v1` 存檔遷移與防呆（PRD 5.2）。
 *
 * 只有本模組可以定義存檔形狀；任何舊版、缺欄位、壞型別的資料都會被補成
 * 合法預設值，因此改版不會讓玩家進不了島。
 */
import { findVocabRpgItem, VOCAB_RPG_ITEMS } from '../../../data/vocabRpg/equipment';
import { CHAPTER_1_ID, MAX_WRONG_WORDS_PER_CHAPTER, SAVE_VERSION } from '../../../data/vocabRpg/constants';
import type { VocabRpgSaveData } from '../types';

const WEAPON_IDS = new Set(VOCAB_RPG_ITEMS.filter((item) => item.slot === 'weapon').map((item) => item.id));
const TALISMAN_IDS = new Set(VOCAB_RPG_ITEMS.filter((item) => item.slot === 'talisman').map((item) => item.id));
const CONSUMABLE_IDS = new Set(VOCAB_RPG_ITEMS.filter((item) => item.slot === 'consumable').map((item) => item.id));

export const DEFAULT_WEAPON = 'wooden_ema';

export function createDefaultSave(): VocabRpgSaveData {
  return {
    version: SAVE_VERSION,
    unlockedChapters: [CHAPTER_1_ID],
    clearedStages: {},
    ownedWeapons: [DEFAULT_WEAPON],
    ownedTalismans: [],
    equippedWeapon: DEFAULT_WEAPON,
    equippedTalisman: null,
    consumables: {},
    chapterWrongWordIds: {},
  };
}

function uniqueStrings(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((entry): entry is string => typeof entry === 'string' && entry.length > 0))];
}

function normalizeClearedStages(value: unknown): Record<string, number> {
  if (!value || typeof value !== 'object') return {};
  const result: Record<string, number> = {};
  for (const [stageId, stars] of Object.entries(value as Record<string, unknown>)) {
    const numeric = typeof stars === 'number' ? stars : Number(stars);
    if (!Number.isFinite(numeric)) continue;
    result[stageId] = Math.min(3, Math.max(1, Math.round(numeric)));
  }
  return result;
}

function normalizeConsumables(value: unknown): Record<string, number> {
  if (!value || typeof value !== 'object') return {};
  const result: Record<string, number> = {};
  for (const [itemId, count] of Object.entries(value as Record<string, unknown>)) {
    if (!CONSUMABLE_IDS.has(itemId as never)) continue;
    const numeric = typeof count === 'number' ? count : Number(count);
    if (!Number.isFinite(numeric) || numeric <= 0) continue;
    result[itemId] = Math.floor(numeric);
  }
  return result;
}

function normalizeWrongWords(value: unknown): Record<string, string[]> {
  if (!value || typeof value !== 'object') return {};
  const result: Record<string, string[]> = {};
  for (const [chapterId, ids] of Object.entries(value as Record<string, unknown>)) {
    const list = uniqueStrings(ids).slice(-MAX_WRONG_WORDS_PER_CHAPTER);
    if (list.length > 0) result[chapterId] = list;
  }
  return result;
}

/** 舊版資料 → 現行存檔；任何輸入都能得到可用存檔。 */
export function progressMigration(raw: unknown): VocabRpgSaveData {
  const defaults = createDefaultSave();
  if (!raw || typeof raw !== 'object') return defaults;
  const source = raw as Partial<Record<keyof VocabRpgSaveData, unknown>>;

  const ownedWeapons = uniqueStrings(source.ownedWeapons).filter((id) => WEAPON_IDS.has(id as never));
  if (!ownedWeapons.includes(DEFAULT_WEAPON)) ownedWeapons.unshift(DEFAULT_WEAPON);
  const ownedTalismans = uniqueStrings(source.ownedTalismans).filter((id) => TALISMAN_IDS.has(id as never));

  const equippedWeaponCandidate = typeof source.equippedWeapon === 'string' ? source.equippedWeapon : defaults.equippedWeapon;
  const equippedWeapon = ownedWeapons.includes(equippedWeaponCandidate) && findVocabRpgItem(equippedWeaponCandidate)
    ? equippedWeaponCandidate
    : DEFAULT_WEAPON;

  const equippedTalismanCandidate = typeof source.equippedTalisman === 'string' ? source.equippedTalisman : null;
  const equippedTalisman = equippedTalismanCandidate
    && ownedTalismans.includes(equippedTalismanCandidate)
    && findVocabRpgItem(equippedTalismanCandidate)
    ? equippedTalismanCandidate
    : null;

  const unlockedChapters = uniqueStrings(source.unlockedChapters);
  if (!unlockedChapters.includes(CHAPTER_1_ID)) unlockedChapters.unshift(CHAPTER_1_ID);

  return {
    version: SAVE_VERSION,
    unlockedChapters,
    clearedStages: normalizeClearedStages(source.clearedStages),
    ownedWeapons,
    ownedTalismans,
    equippedWeapon,
    equippedTalisman,
    consumables: normalizeConsumables(source.consumables),
    chapterWrongWordIds: normalizeWrongWords(source.chapterWrongWordIds),
  };
}

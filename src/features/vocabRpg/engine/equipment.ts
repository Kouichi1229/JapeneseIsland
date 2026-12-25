/**
 * 裝備效果解析：把「主手法器＋護符＋補給品」換算成一場戰鬥的數值設定。
 * 純函式，無 React／瀏覽器依賴。
 */
import { findVocabRpgItem } from '../../../data/vocabRpg/equipment';
import {
  CHAPTER_3_ID,
  DEFAULT_GAUGE_MAX,
  MISTAKE_PENALTY,
  PLAYER_MAX_HP,
  ULTIMATE_DAMAGE,
} from '../../../data/vocabRpg/constants';
import type { VocabRpgBattleSetup, VocabRpgItemId, VocabRpgSaveData, VocabRpgStageDef } from '../types';

export interface LoadoutInput {
  weaponId: string;
  talismanId: string | null;
  /** 開場使用的補給品（目前僅開運御神籤會影響開場數值）。 */
  consumableId?: VocabRpgItemId | null;
}

export function resolveBattleSetup(loadout: LoadoutInput, enemyMaxHp: number): VocabRpgBattleSetup {
  const weapon = findVocabRpgItem(loadout.weaponId);
  const talisman = loadout.talismanId ? findVocabRpgItem(loadout.talismanId) : null;
  const consumable = loadout.consumableId ? findVocabRpgItem(loadout.consumableId) : null;

  const gaugeMax = weapon?.gaugeMax ?? DEFAULT_GAUGE_MAX;
  const startingGauge = Math.min(gaugeMax, consumable?.startingGauge ?? 0);

  return {
    playerMaxHp: PLAYER_MAX_HP,
    enemyMaxHp,
    gaugeMax,
    ultimateDamage: weapon?.ultimateDamage ?? ULTIMATE_DAMAGE,
    substitutes: weapon?.substitutes ?? 0,
    mistakePenalty: talisman?.mistakePenaltyMultiplier
      ? MISTAKE_PENALTY * talisman.mistakePenaltyMultiplier
      : MISTAKE_PENALTY,
    rewardMultiplier: talisman?.rewardMultiplier ?? 1,
    canRemoveOption: Boolean(talisman?.canRemoveOption),
    syncsNotebookOnUltimate: Boolean(weapon?.syncsNotebookOnUltimate),
    goldBonus: talisman?.goldBonus ?? 0,
    startingCombo: consumable?.startingCombo ?? 0,
    startingGauge,
  };
}

/** 一般關卡是否自動顯示振假名（振假名放大鏡）。 */
export function showsFurigana(save: VocabRpgSaveData): boolean {
  return Boolean(findVocabRpgItem(save.equippedTalisman ?? '')?.showsFurigana);
}

/**
 * 神域盲測：高階第 11 關的守關首領戰封鎖一切讀音提示，
 * 即使裝備「振假名放大鏡」也只看得到純假名題幹，逼玩家憑語意作答。
 */
export function isBlindTestStage(stage: VocabRpgStageDef): boolean {
  if (stage.blindTest) return true;
  return stage.kind === 'boss' && stage.chapterId === CHAPTER_3_ID;
}

/** 該場戰鬥實際是否顯示振假名（盲測優先於裝備效果）。 */
export function showsFuriganaForStage(save: VocabRpgSaveData, stage: VocabRpgStageDef): boolean {
  return !isBlindTestStage(stage) && showsFurigana(save);
}

export function healAmountOf(itemId: string): number {
  return findVocabRpgItem(itemId)?.healsHp ?? 0;
}

/** 購買裝備：回傳新的存檔；已擁有或不存在的品項原樣回傳。 */
export function applyItemPurchase(save: VocabRpgSaveData, itemId: string): VocabRpgSaveData {
  const item = findVocabRpgItem(itemId);
  if (!item) return save;
  if (item.slot === 'weapon') {
    if (save.ownedWeapons.includes(item.id)) return save;
    return { ...save, ownedWeapons: [...save.ownedWeapons, item.id] };
  }
  if (item.slot === 'talisman') {
    if (save.ownedTalismans.includes(item.id)) return save;
    return { ...save, ownedTalismans: [...save.ownedTalismans, item.id] };
  }
  return {
    ...save,
    consumables: { ...save.consumables, [item.id]: (save.consumables[item.id] ?? 0) + 1 },
  };
}

/** 裝備／卸下目前持有的法器與護符。 */
export function applyEquip(save: VocabRpgSaveData, itemId: string): VocabRpgSaveData {
  const item = findVocabRpgItem(itemId);
  if (!item) return save;
  if (item.slot === 'weapon' && save.ownedWeapons.includes(item.id)) {
    return { ...save, equippedWeapon: item.id };
  }
  if (item.slot === 'talisman' && save.ownedTalismans.includes(item.id)) {
    return { ...save, equippedTalisman: save.equippedTalisman === item.id ? null : item.id };
  }
  return save;
}

export function consumeItem(save: VocabRpgSaveData, itemId: string): VocabRpgSaveData {
  const count = save.consumables[itemId] ?? 0;
  if (count <= 0) return save;
  const next = { ...save.consumables };
  if (count - 1 <= 0) delete next[itemId];
  else next[itemId] = count - 1;
  return { ...save, consumables: next };
}

import { describe, expect, it } from 'vitest';
import { CHAPTER_1_BOSS, CHAPTER_1_REVIEW, CHAPTER_1_STAGES } from '../../data/vocabRpg/chapters';
import { createDefaultSave } from '../../utils/vocabRpg/progressMigration';
import {
  applyStageClear,
  bossUnlocked,
  chapterProgressPercent,
  clearedStageCount,
  isStageUnlocked,
  nextStageId,
  wrongWordIdsOf,
} from '../../utils/vocabRpg/stageFlow';
import { applyEquip, applyItemPurchase, consumeItem } from '../../utils/vocabRpg/equipment';
import { VOCAB_RPG_ITEMS, WEAPON_GAUGE_VARIANT } from '../../data/vocabRpg/equipment';
import type { VocabRpgSaveData } from '../../utils/vocabRpg/types';

function clearAllStages(save: VocabRpgSaveData): VocabRpgSaveData {
  return CHAPTER_1_STAGES.reduce((acc, stage) => applyStageClear(acc, stage.id, 3), save);
}

describe('章節關卡推進', () => {
  it('第 1 關預設解鎖，第 2 關需先通關第 1 關', () => {
    const save = createDefaultSave();
    expect(isStageUnlocked(save, CHAPTER_1_STAGES[0].id)).toBe(true);
    expect(isStageUnlocked(save, CHAPTER_1_STAGES[1].id)).toBe(false);
    const cleared = applyStageClear(save, CHAPTER_1_STAGES[0].id, 2);
    expect(isStageUnlocked(cleared, CHAPTER_1_STAGES[1].id)).toBe(true);
  });

  it('Boss 需要 10 關全清才開啟', () => {
    let save = createDefaultSave();
    expect(bossUnlocked(save)).toBe(false);
    save = applyStageClear(save, CHAPTER_1_STAGES[0].id, 3);
    expect(bossUnlocked(save)).toBe(false);
    save = clearAllStages(save);
    expect(bossUnlocked(save)).toBe(true);
    expect(isStageUnlocked(save, CHAPTER_1_BOSS.id)).toBe(true);
  });

  it('錯題復習戰需要至少一筆錯題', () => {
    const save = createDefaultSave();
    expect(isStageUnlocked(save, CHAPTER_1_REVIEW.id)).toBe(false);
    const withWrong = { ...save, chapterWrongWordIds: { ch1: ['n5-003'] } };
    expect(isStageUnlocked(withWrong, CHAPTER_1_REVIEW.id)).toBe(true);
    expect(wrongWordIdsOf(withWrong)).toEqual(['n5-003']);
  });

  it('星數只保留最佳成績，且限制在 1～3 星', () => {
    const save = applyStageClear(createDefaultSave(), CHAPTER_1_STAGES[0].id, 3);
    expect(applyStageClear(save, CHAPTER_1_STAGES[0].id, 1)).toBe(save);
    expect(applyStageClear(createDefaultSave(), CHAPTER_1_STAGES[0].id, 9).clearedStages[CHAPTER_1_STAGES[0].id]).toBe(3);
  });

  it('進度百分比與下一個建議關卡', () => {
    let save = createDefaultSave();
    expect(chapterProgressPercent(save)).toBe(0);
    expect(nextStageId(save)).toBe(CHAPTER_1_STAGES[0].id);
    save = clearAllStages(save);
    expect(clearedStageCount(save)).toBe(10);
    expect(chapterProgressPercent(save)).toBe(91);
    expect(nextStageId(save)).toBe(CHAPTER_1_BOSS.id);
    save = applyStageClear(save, CHAPTER_1_BOSS.id, 3);
    expect(chapterProgressPercent(save)).toBe(100);
  });

  it('未知關卡一律視為未解鎖', () => {
    expect(isStageUnlocked(createDefaultSave(), 'ch1-stage-99')).toBe(false);
  });
});

describe('茶屋購買與裝備', () => {
  it('購買法器後可裝備，重複購買不會變成兩把', () => {
    let save = applyItemPurchase(createDefaultSave(), 'gold_fan');
    expect(save.ownedWeapons).toEqual(['wooden_ema', 'gold_fan']);
    save = applyItemPurchase(save, 'gold_fan');
    expect(save.ownedWeapons.filter((id) => id === 'gold_fan')).toHaveLength(1);
    expect(applyEquip(save, 'gold_fan').equippedWeapon).toBe('gold_fan');
  });

  it('未擁有的護符不能裝備；再次點擊可卸下', () => {
    const base = createDefaultSave();
    expect(applyEquip(base, 'maneki_bell').equippedTalisman).toBeNull();
    const owned = applyItemPurchase(base, 'maneki_bell');
    const equipped = applyEquip(owned, 'maneki_bell');
    expect(equipped.equippedTalisman).toBe('maneki_bell');
    expect(applyEquip(equipped, 'maneki_bell').equippedTalisman).toBeNull();
  });

  it('補給品購買會累加，使用後遞減並在歸零時移除', () => {
    let save = applyItemPurchase(createDefaultSave(), 'matcha_daifuku');
    save = applyItemPurchase(save, 'matcha_daifuku');
    expect(save.consumables.matcha_daifuku).toBe(2);
    save = consumeItem(save, 'matcha_daifuku');
    expect(save.consumables.matcha_daifuku).toBe(1);
    save = consumeItem(save, 'matcha_daifuku');
    expect(save.consumables.matcha_daifuku).toBeUndefined();
    expect(consumeItem(save, 'matcha_daifuku')).toBe(save);
  });

  it('每把法師法器都有對應的奧義蓄力條皮膚', () => {
    const weapons = VOCAB_RPG_ITEMS.filter((item) => item.slot === 'weapon');
    expect(weapons.length).toBeGreaterThan(0);
    for (const weapon of weapons) {
      expect(WEAPON_GAUGE_VARIANT[weapon.id], weapon.id).toBeTruthy();
    }
  });

  it('不存在的品項不會改變存檔', () => {
    const save = createDefaultSave();
    expect(applyItemPurchase(save, 'unknown_sword')).toBe(save);
    expect(applyEquip(save, 'unknown_sword')).toBe(save);
  });
});

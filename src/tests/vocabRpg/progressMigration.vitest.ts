import { describe, expect, it } from 'vitest';
import { createDefaultSave, progressMigration } from '../../utils/vocabRpg/progressMigration';
import { readVocabRpgSave, withWrongWords, withoutWrongWords, writeVocabRpgSave } from '../../utils/vocabRpg/storage';
import { VOCAB_RPG_STORAGE_KEY } from '../../utils/vocabRpg/constants';
import type { VocabRpgStorageLike } from '../../features/vocabRpg/persistence/storageAccess';

function memoryStorage(initial: Record<string, string> = {}): VocabRpgStorageLike & { data: Record<string, string> } {
  const data = { ...initial };
  return {
    data,
    getItem: (key) => data[key] ?? null,
    setItem: (key, value) => { data[key] = value; },
    removeItem: (key) => { delete data[key]; },
  };
}

describe('progressMigration 預設值防呆', () => {
  it('空資料回傳規格預設值', () => {
    expect(createDefaultSave()).toEqual({
      version: 1,
      unlockedChapters: ['ch1'],
      clearedStages: {},
      ownedWeapons: ['wooden_ema'],
      ownedTalismans: [],
      equippedWeapon: 'wooden_ema',
      equippedTalisman: null,
      consumables: {},
      chapterWrongWordIds: {},
    });
  });

  it('null／undefined／字串等壞資料都能安全回退', () => {
    for (const bad of [null, undefined, 'oops', 42, []]) {
      expect(progressMigration(bad)).toEqual(createDefaultSave());
    }
  });

  it('缺欄位的舊存檔會補齊預設值並保留既有進度', () => {
    const migrated = progressMigration({
      clearedStages: { 'ch1-stage-1': 3, 'ch1-stage-2': 9 },
      ownedWeapons: ['wooden_ema', 'gold_fan'],
      equippedWeapon: 'gold_fan',
    });
    expect(migrated.clearedStages).toEqual({ 'ch1-stage-1': 3, 'ch1-stage-2': 3 });
    expect(migrated.equippedWeapon).toBe('gold_fan');
    expect(migrated.unlockedChapters).toEqual(['ch1']);
    expect(migrated.equippedTalisman).toBeNull();
    expect(migrated.consumables).toEqual({});
  });

  it('未擁有的裝備不能裝備，會回退木製祈願牌', () => {
    const migrated = progressMigration({ ownedWeapons: ['wooden_ema'], equippedWeapon: 'festival_lanterns' });
    expect(migrated.equippedWeapon).toBe('wooden_ema');
    const talisman = progressMigration({ ownedTalismans: [], equippedTalisman: 'maneki_bell' });
    expect(talisman.equippedTalisman).toBeNull();
  });

  it('不存在的品項、負數補給品與重複錯題都會被清理', () => {
    const migrated = progressMigration({
      ownedWeapons: ['wooden_ema', 'legendary_sword'],
      ownedTalismans: ['maneki_bell', 'maneki_bell', 'fake_charm'],
      consumables: { matcha_daifuku: 2, unknown_item: 5, lucky_omikuji: -3 },
      chapterWrongWordIds: { ch1: ['n5-001', 'n5-001', 7, 'n5-002'], ch2: [] },
    });
    expect(migrated.ownedWeapons).toEqual(['wooden_ema']);
    expect(migrated.ownedTalismans).toEqual(['maneki_bell']);
    expect(migrated.consumables).toEqual({ matcha_daifuku: 2 });
    expect(migrated.chapterWrongWordIds).toEqual({ ch1: ['n5-001', 'n5-002'] });
  });

  it('version 一律升級為目前版本', () => {
    expect(progressMigration({ version: 0 }).version).toBe(1);
    expect(progressMigration({ version: 'legacy' }).version).toBe(1);
  });
});

describe('獨立存檔鍵讀寫', () => {
  it('寫入後可讀回，且只使用 jli_vocab_rpg_v1', () => {
    const storage = memoryStorage();
    const save = withWrongWords(createDefaultSave(), 'ch1', ['n5-004']);
    expect(writeVocabRpgSave(save, storage)).toBe(true);
    expect(Object.keys(storage.data)).toEqual([VOCAB_RPG_STORAGE_KEY]);
    expect(readVocabRpgSave(storage).chapterWrongWordIds.ch1).toEqual(['n5-004']);
  });

  it('壞 JSON 不會拋出例外，直接回退預設存檔', () => {
    const storage = memoryStorage({ [VOCAB_RPG_STORAGE_KEY]: '{not json' });
    expect(() => readVocabRpgSave(storage)).not.toThrow();
    expect(readVocabRpgSave(storage)).toEqual(createDefaultSave());
  });

  it('沒有 storage（SSR）時回傳預設值且不寫入', () => {
    expect(readVocabRpgSave(null)).toEqual(createDefaultSave());
    expect(writeVocabRpgSave(createDefaultSave(), null)).toBe(false);
  });

  it('錯題加入去重、移除後消失', () => {
    const withWords = withWrongWords(withWrongWords(createDefaultSave(), 'ch1', ['a']), 'ch1', ['a', 'b']);
    expect(withWords.chapterWrongWordIds.ch1).toEqual(['a', 'b']);
    expect(withoutWrongWords(withWords, 'ch1', ['a']).chapterWrongWordIds.ch1).toEqual(['b']);
    expect(withoutWrongWords(withWords, 'ch1', ['a', 'b']).chapterWrongWordIds.ch1).toEqual([]);
  });

  it('不更動既有存檔鍵（jli-progress 等）', () => {
    const storage = memoryStorage({ 'jli-progress': '{"coins":10}' });
    writeVocabRpgSave(createDefaultSave(), storage);
    expect(storage.data['jli-progress']).toBe('{"coins":10}');
  });
});

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { vocabRpgEn, vocabRpgZh, vocabRpgT, VOCAB_RPG_TEXT_KEYS } from '../../i18n/vocabRpg';
import { VOCAB_LOW_CH1 } from '../../data/vocabRpg/vocabLow';
import { VOCAB_RPG_ITEMS } from '../../data/vocabRpg/equipment';

const ROOT = join(__dirname, '../../..');
const HAN = /[\u3400-\u9fff]/;

function walk(dir: string): string[] {
  return readdirSync(join(ROOT, dir)).flatMap((name) => {
    const path = join(ROOT, dir, name);
    return statSync(path).isDirectory() ? walk(join(dir, name)) : [path];
  });
}
const CJK_PUNCT = /[、。「」『』（）：；！？]/;

describe('單字冒險島雙語字典', () => {
  it('中英字典鍵完全對齊', () => {
    expect(Object.keys(vocabRpgEn).sort()).toEqual(Object.keys(vocabRpgZh).sort());
    for (const key of VOCAB_RPG_TEXT_KEYS) {
      expect(vocabRpgZh[key], `zh 缺少 ${key}`).toBeTruthy();
      expect(vocabRpgEn[key], `en 缺少 ${key}`).toBeTruthy();
    }
  });

  it('英文模式零中文殘留（無漢字、無中文標點）', () => {
    for (const [key, value] of Object.entries(vocabRpgEn)) {
      expect(HAN.test(value), `${key} → ${value}`).toBe(false);
      expect(CJK_PUNCT.test(value), `${key} → ${value}`).toBe(false);
    }
  });

  it('英文模式的裝備名稱與說明全部來自英文字典', () => {
    for (const item of VOCAB_RPG_ITEMS) {
      expect(vocabRpgT('en', `vrpg.item.${item.id}.name`)).not.toBe(`vrpg.item.${item.id}.name`);
      expect(vocabRpgT('en', `vrpg.item.${item.id}.desc`)).not.toBe(`vrpg.item.${item.id}.desc`);
      expect(HAN.test(vocabRpgT('en', `vrpg.item.${item.id}.desc`))).toBe(false);
    }
  });

  it('中英字典涵蓋所有妖怪名稱', () => {
    for (const id of ['daruma', 'tanuki', 'chochin', 'scroll', 'scroll_boss', 'kappa', 'tengu', 'tengu_boss', 'kitsune', 'oni_boss']) {
      expect(vocabRpgT('zh', `vrpg.yokai.${id}`)).not.toBe(`vrpg.yokai.${id}`);
      expect(HAN.test(vocabRpgT('en', `vrpg.yokai.${id}`))).toBe(false);
    }
  });

  it('插值變數正確套用', () => {
    expect(vocabRpgT('zh', 'vrpg.battle.combo', { count: 4 })).toContain('4');
    expect(vocabRpgT('en', 'vrpg.battle.stageProgress', { current: 3, total: 10 })).toBe('Battle 3 / 10');
    expect(vocabRpgT('zh', 'vrpg.battle.stageProgress', { current: 3, total: 10 })).toBe('第 3 / 10 戰');
    expect(vocabRpgT('en', 'vrpg.shop.buy', { price: 120 })).toContain('120');
  });

  it('未知鍵回退原鍵名而不拋錯', () => {
    expect(vocabRpgT('en', 'vrpg.not.exist')).toBe('vrpg.not.exist');
    expect(vocabRpgT('zh', 'vrpg.not.exist')).toBe('vrpg.not.exist');
  });

  it('100 個單字的英文釋義都不含中文', () => {
    for (const word of VOCAB_LOW_CH1) {
      expect(HAN.test(word.meaning.en), `${word.id} ${word.meaning.en}`).toBe(false);
      expect(CJK_PUNCT.test(word.meaning.en), `${word.id} ${word.meaning.en}`).toBe(false);
      expect(word.example?.en ? HAN.test(word.example.en) : false, `${word.id} example.en`).toBe(false);
    }
  });

  it('元件中每個靜態 t() 鍵都存在於中英字典', () => {
    const missing = new Set<string>();
    for (const path of walk('src/components/vocabRpg')) {
      const source = readFileSync(path, 'utf8');
      for (const match of source.matchAll(/\bt\('((?:[^'\\]|\\.)*)'/g)) {
        if (!(match[1] in vocabRpgZh)) missing.add(match[1]);
        if (!(match[1] in vocabRpgEn)) missing.add(`${match[1]} (en)`);
      }
    }
    expect([...missing].sort()).toEqual([]);
  });

  it('英文模式與中文模式的同一句話不同', () => {
    expect(vocabRpgT('en', 'vrpg.island.name')).not.toBe(vocabRpgT('zh', 'vrpg.island.name'));
  });
});

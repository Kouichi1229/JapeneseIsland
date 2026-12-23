import { describe, expect, it } from 'vitest';
import { N3_HOMOPHONE_READINGS, VOCAB_MID_N3 } from '../../data/vocabRpg/vocab-mid-n3';
import { distractorCandidates, homophoneWords, SIMILAR_KANJI_GROUPS, similarKanjiWords } from '../../data/vocabRpg/kanjiDistractors';
import { N3_CATEGORY_WORDS, semanticCategoryOf } from '../../data/vocabRpg/semanticCategories';
import type { VocabRpgWord } from '../../data/vocabRpg/types';

const KANA_ONLY = /^[\u3040-\u30ff\u30fc]+$/;
const HAN = /[\u3400-\u9fff]/;
const CJK_PUNCT = /[、。「」『』（）：；！？]/;

function wordsOfReading(reading: string): string[] {
  return VOCAB_MID_N3.filter((word) => word.reading === reading).map((word) => word.word);
}

function wordOf(surface: string): VocabRpgWord {
  const word = VOCAB_MID_N3.find((entry) => entry.word === surface);
  if (!word) throw new Error(`缺少 N3 單字：${surface}`);
  return word;
}

describe('中階 N3 題庫完整性', () => {
  it('恰好 100 詞、id 唯一，且全部標記為 N3', () => {
    expect(VOCAB_MID_N3).toHaveLength(100);
    expect(new Set(VOCAB_MID_N3.map((word) => word.id)).size).toBe(100);
    for (const word of VOCAB_MID_N3) {
      expect(word.level).toBe('N3');
      expect(word.id).toMatch(/^n3-\d{3}$/);
    }
  });

  it('每詞都有平假名讀音、中英釋義與包含表記本身的日語例句', () => {
    for (const word of VOCAB_MID_N3) {
      expect(word.word.length, word.id).toBeGreaterThan(0);
      expect(word.reading, word.id).toMatch(KANA_ONLY);
      expect(word.meaning.en.length, word.id).toBeGreaterThan(0);
      expect(word.meaning.zh?.length ?? 0, word.id).toBeGreaterThan(0);
      expect(word.example?.ja, word.id).toContain(word.word);
      expect(word.example?.zh?.length ?? 0, word.id).toBeGreaterThan(0);
      expect(word.example?.en?.length ?? 0, word.id).toBeGreaterThan(0);
    }
  });

  it('每詞都帶語意分類標記，且語意索引與標記一致', () => {
    for (const word of VOCAB_MID_N3) {
      expect(word.category, word.id).toBeTruthy();
      expect(semanticCategoryOf(word), word.id).toBe(word.category);
    }
    const indexed = Object.values(N3_CATEGORY_WORDS).flat();
    expect(indexed).toHaveLength(VOCAB_MID_N3.length);
  });

  it('英文釋義與英文例句不含中文與中文標點', () => {
    for (const word of VOCAB_MID_N3) {
      expect(HAN.test(word.meaning.en), `${word.id} ${word.meaning.en}`).toBe(false);
      expect(CJK_PUNCT.test(word.meaning.en), `${word.id} ${word.meaning.en}`).toBe(false);
      expect(HAN.test(word.example?.en ?? ''), `${word.id} example.en`).toBe(false);
      expect(CJK_PUNCT.test(word.example?.en ?? ''), `${word.id} example.en`).toBe(false);
    }
  });
});

describe('N3 同音異義與相似漢字誘答', () => {
  it('三大指定同音詞對都存在', () => {
    expect(wordsOfReading('はやい')).toEqual(expect.arrayContaining(['早い', '速い']));
    expect(wordsOfReading('きく')).toEqual(expect.arrayContaining(['聞く', '効く']));
    expect(wordsOfReading('あう')).toEqual(expect.arrayContaining(['合う', '会う']));
  });

  it('所有宣告的同音讀音都至少對應兩個單字', () => {
    for (const reading of N3_HOMOPHONE_READINGS) {
      expect(wordsOfReading(reading).length, reading).toBeGreaterThanOrEqual(2);
    }
  });

  it('同音詞互為 homophoneWords，且誘答候選優先放入同音詞', () => {
    for (const reading of N3_HOMOPHONE_READINGS) {
      const group = VOCAB_MID_N3.filter((word) => word.reading === reading);
      for (const word of group) {
        const homophones = homophoneWords(word, VOCAB_MID_N3).map((entry) => entry.word);
        expect(homophones.length, word.word).toBeGreaterThanOrEqual(1);
        const candidates = distractorCandidates(word, VOCAB_MID_N3);
        expect(homophones, word.word).toContain(candidates[0].word);
      }
    }
  });

  it('相似漢字索引涵蓋 N3 形近字並可找到對應詞', () => {
    expect(SIMILAR_KANJI_GROUPS.flat()).toEqual(expect.arrayContaining(['早', '速', '効', '治', '越', '超', '像', '象', '械']));
    expect(similarKanjiWords(wordOf('像'), VOCAB_MID_N3).map((word) => word.word)).toContain('象');
    expect(similarKanjiWords(wordOf('越える'), VOCAB_MID_N3).map((word) => word.word)).toContain('超える');
    expect(similarKanjiWords(wordOf('機械'), VOCAB_MID_N3).map((word) => word.word)).toContain('機会');
  });
});

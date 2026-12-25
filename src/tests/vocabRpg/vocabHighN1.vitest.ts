import { describe, expect, it } from 'vitest';
import { N1_HOMOPHONE_READINGS, VOCAB_HIGH_N1 } from '../../data/vocabRpg/vocab-high-n1';
import {
  distractorCandidates,
  homophoneWords,
  SIMILAR_KANJI_GROUPS,
  similarKanjiWords,
} from '../../data/vocabRpg/kanjiDistractors';
import { N1_CATEGORY_WORDS, semanticCategoryOf } from '../../data/vocabRpg/semanticCategories';
import { CHAPTER_3_BOSS, CHAPTER_3_STAGES } from '../../data/vocabRpg/chapters';
import type { VocabRpgWord } from '../../data/vocabRpg/types';
import { blankSentence, generateQuestions } from '../../utils/vocabRpg/questionGenerator';

const KANA_ONLY = /^[\u3040-\u30ff\u30fc]+$/;
const KANJI = /[\u3400-\u9fff]/;
const HAN = /[\u3400-\u9fff]/;
const CJK_PUNCT = /[、。「」『』（）：；！？]/;

function wordsOfReading(reading: string): string[] {
  return VOCAB_HIGH_N1.filter((word) => word.reading === reading).map((word) => word.word);
}

function wordOf(surface: string): VocabRpgWord {
  const word = VOCAB_HIGH_N1.find((entry) => entry.word === surface);
  if (!word) throw new Error(`缺少 N1 單字：${surface}`);
  return word;
}

describe('高階 N1 題庫完整性', () => {
  it('恰好 100 詞、id 唯一，且全部標記為 N1', () => {
    expect(VOCAB_HIGH_N1).toHaveLength(100);
    expect(new Set(VOCAB_HIGH_N1.map((word) => word.id)).size).toBe(100);
    for (const word of VOCAB_HIGH_N1) {
      expect(word.level).toBe('N1');
      expect(word.id).toMatch(/^n1-\d{3}$/);
      expect(word.word.length, word.id).toBeGreaterThan(0);
    }
    expect(new Set(VOCAB_HIGH_N1.map((word) => word.word)).size).toBe(100);
  });

  it('每詞都有平假名讀音、中英釋義與包含表記本身的日語例句', () => {
    for (const word of VOCAB_HIGH_N1) {
      expect(word.reading, word.id).toMatch(KANA_ONLY);
      expect(word.meaning.en.length, word.id).toBeGreaterThan(0);
      expect(word.meaning.zh?.length ?? 0, word.id).toBeGreaterThan(0);
      expect(word.example?.ja, word.id).toContain(word.word);
      expect(word.example?.zh?.length ?? 0, word.id).toBeGreaterThan(0);
      expect(word.example?.en?.length ?? 0, word.id).toBeGreaterThan(0);
    }
  });

  it('每詞都帶語意分類標記，且語意索引與標記一致', () => {
    for (const word of VOCAB_HIGH_N1) {
      expect(word.category, word.id).toBeTruthy();
      expect(semanticCategoryOf(word), word.id).toBe(word.category);
    }
    const indexed = Object.values(N1_CATEGORY_WORDS).flat();
    expect(indexed).toHaveLength(VOCAB_HIGH_N1.length);
    expect([...indexed].sort()).toEqual(VOCAB_HIGH_N1.map((word) => word.word).sort());
  });

  it('英文釋義與英文例句不含中文與中文標點', () => {
    for (const word of VOCAB_HIGH_N1) {
      expect(HAN.test(word.meaning.en), `${word.id} ${word.meaning.en}`).toBe(false);
      expect(CJK_PUNCT.test(word.meaning.en), `${word.id} ${word.meaning.en}`).toBe(false);
      expect(HAN.test(word.example?.en ?? ''), `${word.id} example.en`).toBe(false);
      expect(CJK_PUNCT.test(word.example?.en ?? ''), `${word.id} example.en`).toBe(false);
    }
  });
});

describe('N1 高難度同音異義詞', () => {
  it('指定同音詞對都存在：異議／意義、干渉／緩衝、撤回／撤廃', () => {
    expect(wordsOfReading('いぎ')).toEqual(expect.arrayContaining(['異議', '意義']));
    expect(wordsOfReading('かんしょう')).toEqual(expect.arrayContaining(['干渉', '緩衝']));
    expect(wordsOfReading('てっかい')).toEqual(expect.arrayContaining(['撤回', '撤廃']));
  });

  it('所有宣告的同音讀音都至少對應兩個單字', () => {
    for (const reading of N1_HOMOPHONE_READINGS) {
      expect(wordsOfReading(reading).length, reading).toBeGreaterThanOrEqual(2);
    }
  });

  it('同音詞互為 homophoneWords，且誘答候選優先放入同音詞', () => {
    for (const reading of N1_HOMOPHONE_READINGS) {
      for (const word of VOCAB_HIGH_N1.filter((entry) => entry.reading === reading)) {
        const homophones = homophoneWords(word, VOCAB_HIGH_N1).map((entry) => entry.word);
        expect(homophones.length, word.word).toBeGreaterThanOrEqual(1);
        expect(distractorCandidates(word, VOCAB_HIGH_N1)[0].word, word.word).toBe(homophones[0]);
      }
    }
  });

  it('同音雙胞胎釋義互不相同，逆向選字不會出現兩個正解', () => {
    for (const reading of N1_HOMOPHONE_READINGS) {
      const group = VOCAB_HIGH_N1.filter((word) => word.reading === reading);
      for (const word of group) {
        for (const other of group) {
          if (other.id === word.id) continue;
          expect(other.meaning.en, `${reading} ${word.word}/${other.word}`).not.toBe(word.meaning.en);
          expect(other.meaning.zh, `${reading} ${word.word}/${other.word}`).not.toBe(word.meaning.zh);
        }
      }
    }
  });

  it('相似漢字索引涵蓋 N1 形近字並可找到對應詞', () => {
    expect(SIMILAR_KANJI_GROUPS.flat()).toEqual(expect.arrayContaining(['異', '義', '緩', '撤', '障', '規']));
    expect(similarKanjiWords(wordOf('異議'), VOCAB_HIGH_N1).map((word) => word.word)).toContain('意義');
    expect(similarKanjiWords(wordOf('保障'), VOCAB_HIGH_N1).map((word) => word.word)).toContain('補償');
  });
});

describe('N1 出題品質', () => {
  it('例句填空的干擾項全部來自不同語意類別', () => {
    const bySurface = new Map(VOCAB_HIGH_N1.map((word) => [word.word, word]));
    for (const word of VOCAB_HIGH_N1) {
      if (!blankSentence(word)) continue;
      const [question] = generateQuestions({
        stage: CHAPTER_3_STAGES[0],
        pool: VOCAB_HIGH_N1,
        targetWords: [word],
        locale: 'zh',
        seed: 'n1-category',
        kindOverride: ['example'],
      });
      for (const option of question.options) {
        if (option === question.answer) continue;
        const distractor = bySurface.get(option);
        expect(distractor, `${word.word} 的選項 ${option} 不在題庫內`).toBeDefined();
        expect(semanticCategoryOf(distractor!), `${word.word} 混入同類別誘答 ${option}`)
          .not.toBe(semanticCategoryOf(word));
      }
    }
  });

  it('神域首領戰全部是逆向選字，每題都有同音漢字陷阱與 7 秒限時', () => {
    const boss = CHAPTER_3_BOSS;
    const questions = generateQuestions({
      stage: boss,
      pool: VOCAB_HIGH_N1,
      targetWords: VOCAB_HIGH_N1,
      locale: 'zh',
    });
    expect(questions).toHaveLength(8);
    for (const question of questions) {
      expect(question.kind).toBe('kanji_reverse');
      expect(question.timeLimitMs).toBe(7000);
      expect(question.prompt).toMatch(KANA_ONLY);
      expect(question).not.toHaveProperty('clue');
      if (question.contextSentence) {
        expect(question.contextSentence, question.prompt).toContain('（　）');
        expect(question.contextSentence, question.prompt).not.toContain(question.answer);
        for (const char of [...question.answer].filter((entry) => KANJI.test(entry))) {
          expect(question.contextSentence.includes(char), question.prompt).toBe(false);
        }
      } else {
        expect(question.pos, question.prompt).toBeTruthy();
      }
      const answer = VOCAB_HIGH_N1.find((word) => word.id === question.wordId)!;
      const traps = question.options.filter((option) => option !== question.answer
        && VOCAB_HIGH_N1.some((word) => word.word === option && word.reading === answer.reading));
      expect(traps.length, question.prompt).toBeGreaterThanOrEqual(1);
    }
  });
});

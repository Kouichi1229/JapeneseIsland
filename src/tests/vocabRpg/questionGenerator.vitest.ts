import { describe, expect, it } from 'vitest';
import { CHAPTER_1_BOSS, CHAPTER_1_REVIEW, CHAPTER_1_STAGES, stageWords } from '../../data/vocabRpg/chapters';
import { distractorCandidates, homophoneWords } from '../../data/vocabRpg/kanjiDistractors';
import { VOCAB_LOW_CH1 } from '../../data/vocabRpg/vocabLow';
import { generateQuestions, meaningText, bossPromptText } from '../../utils/vocabRpg/questionGenerator';

const KANA_ONLY = /^[\u3040-\u30ff\u30fc]+$/;
const HAN = /[\u3400-\u9fff]/;

describe('N5 第一章題庫', () => {
  it('恰好 100 詞，id 唯一，且每詞都有讀音與中英釋義', () => {
    expect(VOCAB_LOW_CH1).toHaveLength(100);
    expect(new Set(VOCAB_LOW_CH1.map((word) => word.id)).size).toBe(100);
    for (const word of VOCAB_LOW_CH1) {
      expect(word.word.length).toBeGreaterThan(0);
      expect(word.reading).toMatch(KANA_ONLY);
      expect(word.meaning.en.length).toBeGreaterThan(0);
      expect(word.meaning.zh?.length ?? 0).toBeGreaterThan(0);
    }
  });

  it('每個例句都包含單字本身，填空題才挖得到空', () => {
    for (const word of VOCAB_LOW_CH1) {
      expect(word.example?.ja).toContain(word.word);
    }
  });

  it('保留同音詞對供 Boss 誘答使用', () => {
    const bridge = VOCAB_LOW_CH1.find((word) => word.word === '橋')!;
    const homophones = homophoneWords(bridge, VOCAB_LOW_CH1).map((word) => word.word);
    expect(homophones).toContain('箸');
  });
});

describe('出題器', () => {
  it('一般關卡每關 10 題、4 個不重複選項且正解只出現一次', () => {
    for (const stage of CHAPTER_1_STAGES) {
      const questions = generateQuestions({
        stage,
        pool: VOCAB_LOW_CH1,
        targetWords: stageWords(stage),
        locale: 'zh',
      });
      expect(questions).toHaveLength(10);
      for (const question of questions) {
        expect(question.options).toHaveLength(4);
        expect(new Set(question.options).size).toBe(4);
        expect(question.options.filter((option) => option === question.answer)).toHaveLength(1);
        expect(question.options[question.answerIndex]).toBe(question.answer);
      }
    }
  });

  it('三種基礎題型會輪換出現（選義／選讀音／例句填空）', () => {
    const stage = CHAPTER_1_STAGES[0];
    const questions = generateQuestions({
      stage,
      pool: VOCAB_LOW_CH1,
      targetWords: stageWords(stage),
      locale: 'zh',
    });
    expect(new Set(questions.map((question) => question.kind))).toEqual(new Set(['meaning', 'reading', 'example']));
  });

  it('選讀音題的選項都是假名', () => {
    const stage = CHAPTER_1_STAGES[2];
    const questions = generateQuestions({
      stage,
      pool: VOCAB_LOW_CH1,
      targetWords: stageWords(stage),
      locale: 'zh',
      kindOverride: ['reading'],
    });
    for (const question of questions) {
      expect(question.options.every((option) => KANA_ONLY.test(option))).toBe(true);
    }
  });

  it('英文模式只出現英文釋義，中文模式只出現繁中釋義', () => {
    const stage = CHAPTER_1_STAGES[1];
    const word = stageWords(stage)[0];
    const zhQuestions = generateQuestions({
      stage,
      pool: VOCAB_LOW_CH1,
      targetWords: [word],
      locale: 'zh',
      kindOverride: ['meaning'],
    });
    const enQuestions = generateQuestions({
      stage,
      pool: VOCAB_LOW_CH1,
      targetWords: [word],
      locale: 'en',
      kindOverride: ['meaning'],
    });
    expect(zhQuestions[0].options).toContain(word.meaning.zh);
    expect(enQuestions[0].options).toContain(word.meaning.en);
    expect(enQuestions[0].options.some((option) => HAN.test(option))).toBe(false);
  });

  it('同一 seed 產生相同題序，換 seed 會洗出不一樣的選項順序', () => {
    const stage = CHAPTER_1_STAGES[3];
    const args = { stage, pool: VOCAB_LOW_CH1, targetWords: stageWords(stage), locale: 'zh' as const };
    const first = generateQuestions({ ...args, seed: 'fixed-seed' });
    const second = generateQuestions({ ...args, seed: 'fixed-seed' });
    const third = generateQuestions({ ...args, seed: 'other-seed' });
    expect(first.map((question) => question.options)).toEqual(second.map((question) => question.options));
    expect(first.map((question) => question.options)).not.toEqual(third.map((question) => question.options));
  });
});

describe('Boss 戰逆向選字與同音誘答', () => {
  const bossQuestions = generateQuestions({
    stage: CHAPTER_1_BOSS,
    pool: VOCAB_LOW_CH1,
    targetWords: VOCAB_LOW_CH1,
    locale: 'zh',
  });

  it('全部為逆向選字題，題幹是釋義且不得洩漏答案的日文漢字', () => {
    expect(bossQuestions).toHaveLength(8);
    for (const question of bossQuestions) {
      const word = VOCAB_LOW_CH1.find((entry) => entry.id === question.wordId)!;
      expect(question.kind).toBe('boss_reverse');
      expect(question.prompt).toBe(bossPromptText(word, 'zh'));
      expect(question.prompt).not.toContain(word.word);
      expect(question.options.every((option) => HAN.test(option) || KANA_ONLY.test(option))).toBe(true);
    }
  });

  it('繁中釋義含有答案漢字時，自動改用英文釋義', () => {
    const rain = VOCAB_LOW_CH1.find((word) => word.word === '雨')!;
    expect(rain.meaning.zh).toBe('雨');
    expect(bossPromptText(rain, 'zh')).toBe(rain.meaning.en);
    const friend = VOCAB_LOW_CH1.find((word) => word.word === '友達')!;
    expect(bossPromptText(friend, 'zh')).toBe(friend.meaning.zh);
  });

  it('英文模式的 Boss 題幹不會出現中文', () => {
    const englishBoss = generateQuestions({
      stage: CHAPTER_1_BOSS,
      pool: VOCAB_LOW_CH1,
      targetWords: VOCAB_LOW_CH1,
      locale: 'en',
    });
    for (const question of englishBoss) {
      expect(HAN.test(question.prompt)).toBe(false);
    }
  });

  it('每題都帶 8 秒限時', () => {
    expect(bossQuestions.every((question) => question.timeLimitMs === 8000)).toBe(true);
  });

  it('同音詞會優先成為誘答選項', () => {
    const bridge = VOCAB_LOW_CH1.find((word) => word.word === '橋')!;
    const candidates = distractorCandidates(bridge, VOCAB_LOW_CH1);
    expect(candidates[0].word).toBe('箸');
  });

  it('Boss 題組中至少出現一次同音陷阱', () => {
    const traps = bossQuestions.filter((question) => {
      const word = VOCAB_LOW_CH1.find((entry) => entry.id === question.wordId)!;
      const homophones = homophoneWords(word, VOCAB_LOW_CH1).map((entry) => entry.word);
      return homophones.some((homophone) => question.options.includes(homophone));
    });
    expect(traps.length).toBeGreaterThan(0);
  });
});

describe('錯題複習戰出題', () => {
  it('只考錯題單字，題數固定 8 題並循環使用錯題', () => {
    const wrongWords = VOCAB_LOW_CH1.filter((word) => ['n5-054', 'n5-056'].includes(word.id));
    const questions = generateQuestions({
      stage: CHAPTER_1_REVIEW,
      pool: VOCAB_LOW_CH1,
      targetWords: wrongWords,
      locale: 'zh',
    });
    expect(questions).toHaveLength(8);
    expect(new Set(questions.map((question) => question.wordId))).toEqual(new Set(wrongWords.map((word) => word.id)));
  });

  it('沒有錯題時不產生任何題目', () => {
    expect(generateQuestions({
      stage: CHAPTER_1_REVIEW,
      pool: VOCAB_LOW_CH1,
      targetWords: [],
      locale: 'zh',
    })).toEqual([]);
  });
});

describe('釋義文字', () => {
  it('英文模式回傳英文釋義，中文模式回傳繁中釋義', () => {
    const word = VOCAB_LOW_CH1[0];
    expect(meaningText(word, 'en')).toBe(word.meaning.en);
    expect(meaningText(word, 'zh')).toBe(word.meaning.zh);
  });
});

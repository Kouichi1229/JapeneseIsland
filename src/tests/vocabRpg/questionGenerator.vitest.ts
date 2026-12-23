import { describe, expect, it } from 'vitest';
import { CHAPTER_1_BOSS, CHAPTER_1_REVIEW, CHAPTER_1_STAGES, stageWords } from '../../data/vocabRpg/chapters';
import { distractorCandidates, homophoneWords } from '../../data/vocabRpg/kanjiDistractors';
import { VOCAB_LOW_CH1 } from '../../data/vocabRpg/vocabLow';
import {
  blankSentence,
  generateQuestions,
  meaningText,
  supportsKanji,
  supportsReading,
} from '../../utils/vocabRpg/questionGenerator';

const KANA_ONLY = /^[\u3040-\u30ff\u30fc]+$/;
const HAN = /[\u3400-\u9fff]/;
const LATIN = /[A-Za-z]/;

function wordOf(wordId: string) {
  return VOCAB_LOW_CH1.find((word) => word.id === wordId)!;
}

describe('N5 第一章題庫', () => {
  it('恰好 100 詞，id 唯一，且每詞都有讀音與中英釋義', () => {
    expect(VOCAB_LOW_CH1).toHaveLength(100);
    expect(new Set(VOCAB_LOW_CH1.map((word) => word.id)).size).toBe(100);
    for (const word of VOCAB_LOW_CH1) {
      expect(word.word.length).toBeGreaterThan(0);
      expect(word.reading).toMatch(KANA_ONLY);
      expect(word.meaning.en.length).toBeGreaterThan(0);
      expect(word.meaning.zh?.length ?? 0).toBeGreaterThan(0);
      expect(word.example?.ja).toContain(word.word);
    }
  });

  it('保留同音詞對供 Boss 誘答使用', () => {
    const bridge = VOCAB_LOW_CH1.find((word) => word.word === '橋')!;
    expect(homophoneWords(bridge, VOCAB_LOW_CH1).map((word) => word.word)).toContain('箸');
  });
});

describe('純日語出題器', () => {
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

  it('基礎關卡輪換選讀音與例句填空，進階關卡再加入逆向選字', () => {
    const beginner = CHAPTER_1_STAGES[0];
    const basic = generateQuestions({
      stage: beginner,
      pool: VOCAB_LOW_CH1,
      targetWords: stageWords(beginner),
      locale: 'zh',
    });
    expect(new Set(basic.map((question) => question.kind)))
      .toEqual(new Set(['reading', 'example']));

    const advanced = CHAPTER_1_STAGES[5];
    const questions = generateQuestions({
      stage: advanced,
      pool: VOCAB_LOW_CH1,
      targetWords: stageWords(advanced),
      locale: 'zh',
    });
    expect(new Set(questions.map((question) => question.kind)))
      .toEqual(new Set(['reading', 'example', 'kanji_reverse']));
  });

  it('任何題幹與選項都不含英文或中文釋義', () => {
    const stage = CHAPTER_1_STAGES[4];
    const questions = generateQuestions({
      stage,
      pool: VOCAB_LOW_CH1,
      targetWords: stageWords(stage),
      locale: 'zh',
    });
    for (const question of questions) {
      expect(LATIN.test(question.prompt), question.prompt).toBe(false);
      for (const option of question.options) {
        expect(LATIN.test(option), option).toBe(false);
      }
    }
  });

  it('選讀音題：題幹是漢字，四個選項都是假名', () => {
    const stage = CHAPTER_1_STAGES[2];
    const questions = generateQuestions({
      stage,
      pool: VOCAB_LOW_CH1,
      targetWords: stageWords(stage).filter((word) => supportsReading(word)),
      locale: 'zh',
      kindOverride: ['reading'],
    });
    expect(questions.length).toBeGreaterThan(0);
    for (const question of questions) {
      expect(question.kind).toBe('reading');
      expect(HAN.test(question.prompt)).toBe(true);
      expect(question.options.every((option) => KANA_ONLY.test(option))).toBe(true);
      expect(question.options).toContain(wordOf(question.wordId).reading);
    }
  });

  it('逆向選字題：題幹是假名讀音，選項是日文漢字（含同音誘答）', () => {
    const stage = CHAPTER_1_STAGES[5];
    const questions = generateQuestions({
      stage,
      pool: VOCAB_LOW_CH1,
      targetWords: stageWords(stage),
      locale: 'zh',
      kindOverride: ['kanji_reverse'],
    });
    for (const question of questions) {
      expect(question.kind).toBe('kanji_reverse');
      expect(question.prompt).toMatch(KANA_ONLY);
      expect(question.prompt).toBe(wordOf(question.wordId).reading);
      expect(question.options.every((option) => HAN.test(option))).toBe(true);
    }
    const bridge = VOCAB_LOW_CH1.find((word) => word.word === '橋')!;
    const trap = generateQuestions({
      stage,
      pool: VOCAB_LOW_CH1,
      targetWords: [bridge],
      locale: 'zh',
      kindOverride: ['kanji_reverse'],
    })[0];
    expect(trap.prompt).toBe('はし');
    expect(trap.options).toContain('箸');
  });

  it('例句填空題：挖空完整日語句子，選項是日語單字', () => {
    const stage = CHAPTER_1_STAGES[1];
    const questions = generateQuestions({
      stage,
      pool: VOCAB_LOW_CH1,
      targetWords: stageWords(stage),
      locale: 'zh',
      kindOverride: ['example'],
    });
    for (const question of questions) {
      const word = wordOf(question.wordId);
      expect(question.kind).toBe('example');
      expect(question.sentence).toBe(blankSentence(word));
      expect(question.prompt).toContain('（　）');
      expect(question.prompt).toBe(word.example?.ja.replace(word.word, '（　）'));
      expect(question.options.every((option) => LATIN.test(option) === false)).toBe(true);
    }
  });

  it('切換語系不會改變任何題幹或選項（題目永遠是日語）', () => {
    const stage = CHAPTER_1_STAGES[3];
    const args = { stage, pool: VOCAB_LOW_CH1, targetWords: stageWords(stage), seed: 'locale-seed' };
    const zh = generateQuestions({ ...args, locale: 'zh' });
    const en = generateQuestions({ ...args, locale: 'en' });
    expect(zh.map((question) => [question.prompt, question.options])).toEqual(
      en.map((question) => [question.prompt, question.options]),
    );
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

  it('假名-only 單字會自動退回可作答的題型，不會洩漏答案', () => {
    const kanaWord = VOCAB_LOW_CH1.find((word) => !supportsKanji(word));
    if (!kanaWord) return;
    const stage = CHAPTER_1_STAGES[0];
    const [question] = generateQuestions({
      stage,
      pool: VOCAB_LOW_CH1,
      targetWords: [kanaWord],
      locale: 'zh',
      kindOverride: ['reading'],
    });
    expect(question.kind).not.toBe('reading');
    if (question.kind === 'kanji_reverse') expect(question.prompt).not.toBe(question.answer);
  });

  it('題型可用性判斷與例句挖空正確', () => {
    const rain = VOCAB_LOW_CH1.find((word) => word.word === '雨')!;
    expect(supportsReading(rain)).toBe(true);
    expect(supportsKanji(rain)).toBe(true);
    expect(blankSentence(rain)).toBe('（　）が降っています。');
  });
});

describe('Boss 戰：假名 → 日文漢字與同音誘答', () => {
  const bossQuestions = generateQuestions({
    stage: CHAPTER_1_BOSS,
    pool: VOCAB_LOW_CH1,
    targetWords: VOCAB_LOW_CH1,
    locale: 'zh',
  });

  it('全部為逆向選字題，題幹是平假名讀音且不得洩漏答案漢字', () => {
    expect(bossQuestions).toHaveLength(8);
    for (const question of bossQuestions) {
      const word = wordOf(question.wordId);
      expect(question.kind).toBe('kanji_reverse');
      expect(question.prompt).toBe(word.reading);
      expect(question.prompt).not.toContain(word.word);
      expect(question.options.every((option) => HAN.test(option))).toBe(true);
      expect(LATIN.test(question.prompt)).toBe(false);
    }
  });

  it('每題都帶 8 秒限時', () => {
    expect(bossQuestions.every((question) => question.timeLimitMs === 8000)).toBe(true);
  });

  it('同音詞會優先成為誘答選項', () => {
    const bridge = VOCAB_LOW_CH1.find((word) => word.word === '橋')!;
    expect(distractorCandidates(bridge, VOCAB_LOW_CH1)[0].word).toBe('箸');
  });

  it('Boss 題組中至少出現一次同音陷阱', () => {
    const traps = bossQuestions.filter((question) => {
      const word = wordOf(question.wordId);
      const homophones = homophoneWords(word, VOCAB_LOW_CH1).map((entry) => entry.word);
      return homophones.some((homophone) => question.options.includes(homophone));
    });
    expect(traps.length).toBeGreaterThan(0);
  });

  it('英文語系的 Boss 題目依然是日語，不會出現英文釋義', () => {
    const englishBoss = generateQuestions({
      stage: CHAPTER_1_BOSS,
      pool: VOCAB_LOW_CH1,
      targetWords: VOCAB_LOW_CH1,
      locale: 'en',
    });
    for (const question of englishBoss) {
      expect(LATIN.test(question.prompt)).toBe(false);
      expect(question.prompt).toMatch(KANA_ONLY);
    }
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

describe('解析抽屜用的釋義', () => {
  it('英文模式回傳英文釋義，中文模式回傳繁中釋義', () => {
    const word = VOCAB_LOW_CH1[0];
    expect(meaningText(word, 'en')).toBe(word.meaning.en);
    expect(meaningText(word, 'zh')).toBe(word.meaning.zh);
  });
});

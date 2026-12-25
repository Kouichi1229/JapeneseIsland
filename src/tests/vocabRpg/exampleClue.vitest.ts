import React from 'react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  ALL_STAGE_DEFS,
  CHAPTER_1_STAGES,
  CHAPTER_2_STAGES,
  chapterPool,
  stageWords,
} from '../../data/vocabRpg/chapters';
import { VOCAB_LOW_CH1 } from '../../data/vocabRpg/vocabLow';
import { VOCAB_MID_N3 } from '../../data/vocabRpg/vocab-mid-n3';
import { VOCAB_HIGH_N1 } from '../../data/vocabRpg/vocab-high-n1';
import { isTimeWord, semanticCategoryOf } from '../../data/vocabRpg/semanticCategories';
import { vocabRpgT } from '../../i18n/vocabRpg';
import { QuestionCard } from '../../components/vocabRpg/QuestionCard';
import {
  blankSentence,
  buildOptions,
  generateQuestions,
  meaningText,
} from '../../utils/vocabRpg/questionGenerator';
import type { VocabRpgWord } from '../../data/vocabRpg/types';

const HAN = /[\u3400-\u9fff]/;
const TIME_SURFACES = ['今日', '明日', '昨日', '毎日', '朝', '昼', '夜', '時間'];
const CSS = readFileSync(join(__dirname, '../../styles/vocabRpg.css'), 'utf8');
const FULL_BANK: VocabRpgWord[] = [...VOCAB_LOW_CH1, ...VOCAB_MID_N3, ...VOCAB_HIGH_N1];

function wordOfBank(wordId: string): VocabRpgWord {
  const word = FULL_BANK.find((entry) => entry.id === wordId);
  if (!word) throw new Error(`缺少單字：${wordId}`);
  return word;
}

/** 全題庫（N5 第一章＋N3 第二章，含 Boss 與錯題復習關）的實際出題結果。 */
function allQuestions(locale: 'zh' | 'en' = 'zh') {
  return ALL_STAGE_DEFS.flatMap((stage) => generateQuestions({
    stage,
    pool: chapterPool(stage.chapterId),
    targetWords: stageWords(stage),
    locale,
  }));
}

/** 提示若就是答案表記本身（如「文化」→ 文化），顯示出來等於直接送分。 */
function clueRevealsAnswer(word: VocabRpgWord, clue: string): boolean {
  return clue === word.word || clue.includes(word.word);
}

function wordOf(surface: string): VocabRpgWord {
  const word = VOCAB_LOW_CH1.find((entry) => entry.word === surface);
  if (!word) throw new Error(`缺少單字：${surface}`);
  return word;
}

function exampleQuestionOf(word: VocabRpgWord, locale: 'zh' | 'en' = 'zh', seed = 'clue-seed') {
  const [question] = generateQuestions({
    stage: CHAPTER_1_STAGES[0],
    pool: VOCAB_LOW_CH1,
    targetWords: [word],
    locale,
    seed,
    kindOverride: ['example'],
  });
  return question;
}

function visibleText(html: string): string {
  const withoutJapanese = html.replace(/<([a-z0-9]+)[^>]*lang="ja"[^>]*>[\s\S]*?<\/\1>/gi, ' ');
  return withoutJapanese.replace(/<[^>]+>/g, ' ');
}

describe('例句填空：語意提示膠囊', () => {
  it('例句提示與釋義一致；同形詞（如「文化」）則隱藏提示', () => {
    const exampleQuestions = allQuestions().filter((question) => question.kind === 'example');

    expect(exampleQuestions.length).toBeGreaterThan(0);
    for (const question of exampleQuestions) {
      const word = wordOfBank(question.wordId);
      const meaning = meaningText(word, 'zh');
      expect(question.clue, question.prompt).toBe(clueRevealsAnswer(word, meaning) ? undefined : meaning);
      if (question.clue) expect(question.clue.length).toBeGreaterThan(0);
    }
  });

  it('全題庫例句題的提示膠囊絕不與正解日文單字相同', () => {
    const exampleQuestions = allQuestions().filter((question) => question.kind === 'example');
    expect(exampleQuestions.length).toBeGreaterThan(0);
    for (const question of exampleQuestions) {
      const word = wordOfBank(question.wordId);
      expect(question.clue, question.prompt).not.toBe(word.word);
      if (question.clue) expect(question.clue.includes(word.word), question.prompt).toBe(false);
    }
  });

  it('中日同形詞「文化」隱藏提示，非同形詞「今日」維持顯示', () => {
    const culture = FULL_BANK.find((word) => word.word === '文化')!;
    const [cultureQuestion] = generateQuestions({
      stage: CHAPTER_2_STAGES[0],
      pool: VOCAB_MID_N3,
      targetWords: [culture],
      locale: 'zh',
      kindOverride: ['example'],
    });
    expect(cultureQuestion.kind).toBe('example');
    expect(cultureQuestion.prompt).toContain('（　）');
    expect(cultureQuestion.clue).toBeUndefined();
    expect(exampleQuestionOf(wordOf('今日')).clue).toBe('今天');
  });

  it('英文模式顯示英文提示，中文題幹與選項不受影響', () => {
    const today = exampleQuestionOf(wordOf('今日'), 'en');
    expect(today.clue).toBe('today');
    expect(HAN.test(today.clue!)).toBe(false);
    expect(today.prompt).toBe('（　）は寒いです。');
    expect(today.options).toHaveLength(4);
  });

  it('時間詞題目：提示膠囊指出唯一正解（同形詞「時間」除外），選項只保留正解本身是時間詞', () => {
    for (const surface of TIME_SURFACES) {
      const word = wordOf(surface);
      const meaning = meaningText(word, 'zh');
      expect(isTimeWord(word), surface).toBe(true);
      for (const seed of ['a', 'b', 'c']) {
        const question = exampleQuestionOf(word, 'zh', seed);
        expect(question.kind).toBe('example');
        expect(question.clue).toBe(clueRevealsAnswer(word, meaning) ? undefined : meaning);
        expect(question.options.filter((option) => TIME_SURFACES.includes(option))).toEqual([surface]);
      }
    }
  });

  it('同日語意誘答被排除：今日題的錯誤選項不會是明日／昨日／毎日', () => {
    const today = wordOf('今日');
    const question = exampleQuestionOf(today);
    const distractors = question.options.filter((option) => option !== question.answer);
    expect(distractors).toHaveLength(3);
    for (const distractor of distractors) {
      expect(semanticCategoryOf(wordOf(distractor))).not.toBe(semanticCategoryOf(today));
    }
  });
});

describe('例句填空：干擾項語意分類', () => {
  it('所有例句填空題的三個干擾項都來自不同語意類別', () => {
    const bySurface = new Map(VOCAB_LOW_CH1.map((word) => [word.word, word]));
    for (const word of VOCAB_LOW_CH1) {
      if (!blankSentence(word)) continue;
      const question = exampleQuestionOf(word);
      for (const option of question.options) {
        if (option === question.answer) continue;
        const distractor = bySurface.get(option);
        expect(distractor, `${word.word} 的選項 ${option} 不在題庫內`).toBeDefined();
        expect(
          semanticCategoryOf(distractor!),
          `${word.word} 混入同類別誘答 ${option}`,
        ).not.toBe(semanticCategoryOf(word));
      }
    }
  });

  it('buildOptions 對例句題套用同一套分類規則', () => {
    const today = wordOf('今日');
    const { options, answer } = buildOptions(today, 'example', VOCAB_LOW_CH1);
    expect(answer).toBe('今日');
    expect(options.filter((option) => option !== answer)).toHaveLength(3);
    expect(options.filter((option) => TIME_SURFACES.includes(option))).toEqual(['今日']);
  });
});

describe('例句填空：提示膠囊 UI', () => {
  it('中文模式在挖空例句下方輸出「提示：今天」', () => {
    const html = renderToStaticMarkup(React.createElement(QuestionCard, {
      t: (key: string, vars?: Record<string, string | number>) => vocabRpgT('zh', key, vars),
      question: exampleQuestionOf(wordOf('今日')),
    }));
    expect(html).toContain('提示：今天');
    expect(html).toContain('lang="ja"');
    expect(html.indexOf('（　）は寒いです。')).toBeLessThan(html.indexOf('提示：今天'));
  });

  it('英文模式輸出「Clue: today」且不殘留中文', () => {
    const html = renderToStaticMarkup(React.createElement(QuestionCard, {
      t: (key: string, vars?: Record<string, string | number>) => vocabRpgT('en', key, vars),
      question: exampleQuestionOf(wordOf('今日'), 'en'),
    }));
    expect(html).toContain('Clue: today');
    expect(HAN.test(visibleText(html))).toBe(false);
  });

  it('提示膠囊樣式為精緻膠囊（圓角、金邊、深色主題支援）', () => {
    expect(CSS).toMatch(/\.vrpg-clue-badge\{[^}]*border-radius:999px/);
    expect(CSS).toMatch(/\.vrpg-clue-badge\{[^}]*border:1px solid #D4AF37/);
    expect(CSS).toContain('html[data-theme="night-sea"] .vrpg-clue-badge');
  });

  it('讀音題不會出現提示膠囊（提示只給例句與逆向選字題）', () => {
    const [reading] = generateQuestions({
      stage: CHAPTER_1_STAGES[0],
      pool: VOCAB_LOW_CH1,
      targetWords: [wordOf('水')],
      locale: 'zh',
      kindOverride: ['reading'],
    });
    const html = renderToStaticMarkup(React.createElement(QuestionCard, {
      t: (key: string, vars?: Record<string, string | number>) => vocabRpgT('zh', key, vars),
      question: reading,
    }));
    expect(html).not.toContain('vrpg-clue-badge');
  });

  it('同形詞例句題不輸出提示膠囊，畫面不殘留「提示：文化」', () => {
    const culture = FULL_BANK.find((word) => word.word === '文化')!;
    const [question] = generateQuestions({
      stage: CHAPTER_2_STAGES[0],
      pool: VOCAB_MID_N3,
      targetWords: [culture],
      locale: 'zh',
      kindOverride: ['example'],
    });
    const html = renderToStaticMarkup(React.createElement(QuestionCard, {
      t: (key: string, vars?: Record<string, string | number>) => vocabRpgT('zh', key, vars),
      question,
    }));
    expect(html).not.toContain('vrpg-clue-badge');
    expect(html).not.toContain('提示：文化');
  });
});

describe('假名→漢字（kanjiReverse）：同音異義防雙胞胎', () => {
  function kanjiQuestionOf(surface: string, locale: 'zh' | 'en' = 'zh') {
    const word = FULL_BANK.find((entry) => entry.word === surface)!;
    const [question] = generateQuestions({
      stage: CHAPTER_2_STAGES[0],
      pool: VOCAB_MID_N3,
      targetWords: [word],
      locale,
      kindOverride: ['kanji_reverse'],
    });
    return question;
  }

  it('全題庫逆向選字題不再給中文直譯，改以挖空例句作語境線索', () => {
    const questions = allQuestions().filter((question) => question.kind === 'kanji_reverse');
    expect(questions.length).toBeGreaterThan(0);
    for (const question of questions) {
      const word = wordOfBank(question.wordId);
      expect(question.prompt).toBe(word.reading);
      expect(question.clue, question.prompt).toBeUndefined();
      expect(question.contextSentence, question.prompt).toContain('（　）');
      expect(question.contextSentence, question.prompt).not.toContain(word.word);
    }
  });

  it('全題庫：kanjiReverse 的同音選項釋義都與正解不同（不會出現兩個正解）', () => {
    for (const locale of ['zh', 'en'] as const) {
      const questions = allQuestions(locale).filter((question) => question.kind === 'kanji_reverse');
      for (const question of questions) {
        const word = wordOfBank(question.wordId);
        for (const option of question.options) {
          if (option === question.answer) continue;
          const other = FULL_BANK.find((entry) => entry.word === option);
          if (!other || other.reading !== word.reading) continue;
          expect(meaningText(other, locale), `${locale} ${question.prompt} → ${option}`)
            .not.toBe(meaningText(word, locale));
        }
      }
    }
  });

  it('あう 的同音誘答以語境例句區隔：会う 與 合う 的挖空句子不同', () => {
    const question = kanjiQuestionOf('会う');
    expect(question.prompt).toBe('あう');
    expect(question.answer).toBe('会う');
    expect(question.clue).toBeUndefined();
    expect(question.contextSentence).toBe(blankSentence(wordOfBank(question.wordId)));
    expect(question.contextSentence).not.toContain('会う');
    expect(question.options.filter((option) => option === question.answer)).toHaveLength(1);
    const match = kanjiQuestionOf('合う');
    expect(match.contextSentence).not.toBe(question.contextSentence);
    expect(match.contextSentence).not.toContain('合う');
  });

  it('真實題庫的 かわ：英文釋義同為 river 的 川 不會與 河 同時出現', () => {
    const question = kanjiQuestionOf('河');
    expect(question.prompt).toBe('かわ');
    expect(question.answer).toBe('河');
    expect(question.clue).toBeUndefined();
    expect(question.contextSentence).toContain('（　）');
    expect(question.options).not.toContain('川');
  });

  it('釋義完全相同的同音雙胞胎會被排除，不會出現兩個正解', () => {
    const river: VocabRpgWord = { id: 't-river', word: '河', reading: 'かわ', level: 'N3', meaning: { en: 'river', zh: '河' } };
    const stream: VocabRpgWord = { id: 't-stream', word: '川', reading: 'かわ', level: 'N3', meaning: { en: 'river', zh: '河' } };
    const fillers: VocabRpgWord[] = ['山', '海', '空'].map((word) => ({
      id: `t-${word}`, word, reading: word, level: 'N3', meaning: { en: word, zh: word },
    }));
    const { options } = buildOptions(river, 'kanji_reverse', [river, stream, ...fillers]);
    expect(options).toHaveLength(4);
    expect(options).toContain('河');
    expect(options).not.toContain('川');
  });

  it('英文模式輸出「Context clue」與挖空例句，且零中文殘留', () => {
    const html = renderToStaticMarkup(React.createElement(QuestionCard, {
      t: (key: string, vars?: Record<string, string | number>) => vocabRpgT('en', key, vars),
      question: kanjiQuestionOf('会う', 'en'),
    }));
    expect(html).toContain('Context clue');
    expect(html).toContain('（　）');
    expect(html).not.toContain('Clue: to meet');
    expect(HAN.test(visibleText(html))).toBe(false);
  });
});

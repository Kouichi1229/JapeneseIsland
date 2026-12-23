import React from 'react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CHAPTER_1_STAGES, stageWords } from '../../data/vocabRpg/chapters';
import { VOCAB_LOW_CH1 } from '../../data/vocabRpg/vocabLow';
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
  it('每一道例句填空題都帶有與釋義一致的提示', () => {
    const exampleQuestions = CHAPTER_1_STAGES.flatMap((stage) => generateQuestions({
      stage,
      pool: VOCAB_LOW_CH1,
      targetWords: stageWords(stage),
      locale: 'zh',
    })).filter((question) => question.kind === 'example');

    expect(exampleQuestions.length).toBeGreaterThan(0);
    for (const question of exampleQuestions) {
      const word = VOCAB_LOW_CH1.find((entry) => entry.id === question.wordId)!;
      expect(question.clue, question.prompt).toBe(meaningText(word, 'zh'));
      expect(question.clue!.length).toBeGreaterThan(0);
    }
  });

  it('英文模式顯示英文提示，中文題幹與選項不受影響', () => {
    const today = exampleQuestionOf(wordOf('今日'), 'en');
    expect(today.clue).toBe('today');
    expect(HAN.test(today.clue!)).toBe(false);
    expect(today.prompt).toBe('（　）は寒いです。');
    expect(today.options).toHaveLength(4);
  });

  it('時間詞題目：提示膠囊指出唯一正解，選項只保留正解本身是時間詞', () => {
    for (const surface of TIME_SURFACES) {
      const word = wordOf(surface);
      expect(isTimeWord(word), surface).toBe(true);
      for (const seed of ['a', 'b', 'c']) {
        const question = exampleQuestionOf(word, 'zh', seed);
        expect(question.kind).toBe('example');
        expect(question.clue).toBe(meaningText(word, 'zh'));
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

  it('讀音題與逆向選字題不會出現提示膠囊', () => {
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
});

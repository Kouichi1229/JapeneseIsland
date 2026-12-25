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
import { buildOptions, generateQuestions } from '../../utils/vocabRpg/questionGenerator';
import { posFamilyOf } from '../../features/vocabRpg/engine/exampleDistractors';
import type { VocabRpgWord } from '../../data/vocabRpg/types';
import type { VocabSemanticCategory } from '../../data/vocabRpg/types';

const HAN = /[\u3400-\u9fff]/;
const TIME_SURFACES = ['今日', '明日', '昨日', '毎日', '朝', '昼', '夜', '時間'];
const CSS = readFileSync(join(__dirname, '../../styles/vocabRpg.css'), 'utf8');
const FULL_BANK: VocabRpgWord[] = [...VOCAB_LOW_CH1, ...VOCAB_MID_N3, ...VOCAB_HIGH_N1];

function wordOfBank(wordId: string): VocabRpgWord {
  const word = FULL_BANK.find((entry) => entry.id === wordId);
  if (!word) throw new Error(`缺少單字：${wordId}`);
  return word;
}

function wordOf(surface: string): VocabRpgWord {
  const word = VOCAB_LOW_CH1.find((entry) => entry.word === surface);
  if (!word) throw new Error(`缺少單字：${surface}`);
  return word;
}

/** 全題庫（三章、含 Boss 與錯題復習關）的實際出題結果。 */
function allQuestions(locale: 'zh' | 'en' = 'zh') {
  return ALL_STAGE_DEFS.flatMap((stage) => generateQuestions({
    stage,
    pool: chapterPool(stage.chapterId),
    targetWords: stageWords(stage),
    locale,
  }));
}

function exampleQuestions(locale: 'zh' | 'en' = 'zh') {
  return allQuestions(locale).filter((question) => question.kind === 'example');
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

function syntheticWord(
  surface: string,
  en: string,
  category: VocabSemanticCategory,
): VocabRpgWord {
  return {
    id: `t-${surface}`,
    word: surface,
    reading: surface,
    level: 'N5',
    meaning: { en, zh: surface },
    example: { ja: `${surface}はここです。`, zh: `${surface}在這裡。`, en: `Here is ${en}.` },
    category,
  };
}

describe('作答前的題目純淨度', () => {
  it('全題庫題目物件都沒有作答前的中文提示欄位', () => {
    for (const locale of ['zh', 'en'] as const) {
      const questions = allQuestions(locale);
      expect(questions.length).toBeGreaterThan(0);
      for (const question of questions) {
        expect(question, question.prompt).not.toHaveProperty('clue');
      }
    }
  });

  it('例句填空卡只顯示日文挖空例句，沒有「提示：」中文直譯', () => {
    const html = renderToStaticMarkup(React.createElement(QuestionCard, {
      t: (key: string, vars?: Record<string, string | number>) => vocabRpgT('zh', key, vars),
      question: exampleQuestionOf(wordOf('今日')),
    }));
    expect(html).toContain('（　）は寒いです。');
    expect(html).toContain('lang="ja"');
    expect(html).not.toContain('提示：');
    expect(html).not.toContain('今天');
    expect(html).not.toContain('vrpg-clue-badge');
  });

  it('英文模式沒有任何 clue 文案，也不殘留中文', () => {
    const html = renderToStaticMarkup(React.createElement(QuestionCard, {
      t: (key: string, vars?: Record<string, string | number>) => vocabRpgT('en', key, vars),
      question: exampleQuestionOf(wordOf('今日'), 'en'),
    }));
    expect(html).not.toMatch(/Clue/i);
    expect(html).not.toContain('today');
    expect(HAN.test(visibleText(html))).toBe(false);
  });

  it('中日同形詞（如「文化」）同樣不顯示任何提示', () => {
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
    expect(question).not.toHaveProperty('clue');
    expect(html).not.toContain('提示：文化');
    expect(html).not.toContain('vrpg-clue-badge');
  });
});

describe('例句填空：詞性＋語意雙軸干擾項過濾', () => {
  it('全題庫例句題的三個干擾項都與正解不同詞性家族、不同語意類別', () => {
    const questions = exampleQuestions();
    expect(questions.length).toBeGreaterThan(0);
    for (const question of questions) {
      const answer = wordOfBank(question.wordId);
      const distractors = question.options.filter((option) => option !== question.answer);
      expect(distractors, question.prompt).toHaveLength(3);
      for (const option of distractors) {
        const distractor = FULL_BANK.find((entry) => entry.word === option);
        expect(distractor, `${question.answer} 的選項 ${option} 不在題庫內`).toBeDefined();
        expect(posFamilyOf(distractor!), `${question.answer} 混入同詞性誘答 ${option}`)
          .not.toBe(posFamilyOf(answer));
        expect(semanticCategoryOf(distractor!), `${question.answer} 混入同類別誘答 ${option}`)
          .not.toBe(semanticCategoryOf(answer));
      }
    }
  });

  it('時間詞題目只保留正解本身是時間詞，不會出現第二個時間詞', () => {
    for (const surface of TIME_SURFACES) {
      const word = wordOf(surface);
      expect(isTimeWord(word), surface).toBe(true);
      for (const seed of ['a', 'b', 'c']) {
        const question = exampleQuestionOf(word, 'zh', seed);
        expect(question.options.filter((option) => TIME_SURFACES.includes(option)), surface).toEqual([surface]);
      }
    }
  });

  it('buildOptions 對例句題套用同一套詞性過濾規則，且結果可重現', () => {
    const today = wordOf('今日');
    const first = buildOptions(today, 'example', VOCAB_LOW_CH1);
    const second = buildOptions(today, 'example', VOCAB_LOW_CH1);
    expect(first).toEqual(second);
    expect(first.answer).toBe('今日');
    for (const option of first.options) {
      if (option === first.answer) continue;
      expect(posFamilyOf(wordOf(option))).not.toBe(posFamilyOf(today));
    }
  });

  it('同詞性同類別誘答充足時，仍優先挑不同詞性的單字', () => {
    const answer = syntheticWord('水', 'water (noun)', 'food');
    const samePosSameCategory = ['肉', '魚', '卵'].map((surface) => syntheticWord(surface, `${surface} (noun)`, 'food'));
    const crossPos = ['食べる', '飲む', '見る'].map((surface) => syntheticWord(surface, `to ${surface}`, 'action'));
    const { options } = buildOptions(answer, 'example', [answer, ...samePosSameCategory, ...crossPos]);
    expect(options).toHaveLength(4);
    const distractors = options.filter((option) => option !== '水');
    expect(distractors.sort()).toEqual(['食べる', '飲む', '見る'].sort());
  });

  it('誘答不會與正解同表記，四個選項皆不重複', () => {
    for (const question of exampleQuestions()) {
      expect(question.options.filter((option) => option === question.answer)).toHaveLength(1);
      expect(new Set(question.options).size).toBe(4);
    }
  });

  it('提示膠囊樣式已從題目卡移除，僅保留語境線索與詞性標籤', () => {
    const card = readFileSync(join(__dirname, '../../components/vocabRpg/QuestionCard.tsx'), 'utf8');
    expect(card).not.toContain('vrpg.battle.clue');
    expect(card).not.toContain('question.clue');
    expect(card).toContain('vrpg-context-clue');
    expect(CSS).not.toContain("'提示：'");
  });
});

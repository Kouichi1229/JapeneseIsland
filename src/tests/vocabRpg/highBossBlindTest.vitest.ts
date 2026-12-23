import React from 'react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { QuestionCard } from '../../components/vocabRpg/QuestionCard';
import { vocabRpgT } from '../../i18n/vocabRpg';
import {
  CHAPTER_2_BOSS,
  CHAPTER_3_BOSS,
  CHAPTER_3_REVIEW,
  CHAPTER_3_STAGES,
} from '../../data/vocabRpg/chapters';
import { VOCAB_HIGH_N1 } from '../../data/vocabRpg/vocab-high-n1';
import {
  isBlindTestStage,
  showsFurigana,
  showsFuriganaForStage,
} from '../../utils/vocabRpg/equipment';
import { createDefaultSave } from '../../utils/vocabRpg/progressMigration';
import { generateQuestions } from '../../utils/vocabRpg/questionGenerator';
import { HIGH_BOSS_TIME_LIMIT_MS } from '../../utils/vocabRpg/constants';
import type { VocabQuestion } from '../../utils/vocabRpg/types';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const HAN = /[\u3400-\u9fff]/;
const CJK_PUNCT = /[、。「」『』（）：；！？]/;

const LOUPE_SAVE = { ...createDefaultSave(), equippedTalisman: 'furigana_loupe' };

function assertNoChinese(html: string, label: string) {
  const text = html.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ');
  expect(HAN.test(text), `${label} 仍殘留漢字：${text.slice(0, 240)}`).toBe(false);
  expect(CJK_PUNCT.test(text), `${label} 仍殘留中文標點：${text.slice(0, 240)}`).toBe(false);
}

function assertNoChineseOutsideJapanese(html: string, label: string) {
  const stripped = html.replace(/<([a-z0-9]+)[^>]*lang="ja"[^>]*>[\s\S]*?<\/\1>/gi, ' ');
  assertNoChinese(stripped, label);
}

const readingQuestion: VocabQuestion = {
  id: 'blind-1',
  kind: 'reading',
  wordId: 'n1-001',
  prompt: '異議',
  options: ['いぎ', 'きせい', 'ほしょう', 'てっかい'],
  answer: 'いぎ',
  answerIndex: 0,
  timeLimitMs: HIGH_BOSS_TIME_LIMIT_MS,
};

describe('神域盲測規則（高階第 11 關）', () => {
  it('只有高階首領戰是盲測關卡，其餘高階小關與中階首領都不受影響', () => {
    expect(isBlindTestStage(CHAPTER_3_BOSS)).toBe(true);
    expect(isBlindTestStage(CHAPTER_3_STAGES[0])).toBe(false);
    expect(isBlindTestStage(CHAPTER_3_REVIEW)).toBe(false);
    expect(isBlindTestStage(CHAPTER_2_BOSS)).toBe(false);
  });

  it('裝備振假名放大鏡時一般關卡顯示讀音，但盲測首領戰一律封鎖', () => {
    expect(showsFurigana(LOUPE_SAVE)).toBe(true);
    expect(showsFuriganaForStage(LOUPE_SAVE, CHAPTER_3_STAGES[0])).toBe(true);
    expect(showsFuriganaForStage(LOUPE_SAVE, CHAPTER_3_REVIEW)).toBe(true);
    expect(showsFuriganaForStage(LOUPE_SAVE, CHAPTER_3_BOSS)).toBe(false);
    expect(showsFuriganaForStage(createDefaultSave(), CHAPTER_3_STAGES[0])).toBe(false);
  });

  it('首領戰 7 秒限時，且每題都帶 7000ms 倒數', () => {
    expect(CHAPTER_3_BOSS.timeLimitMs).toBe(HIGH_BOSS_TIME_LIMIT_MS);
    const questions = generateQuestions({
      stage: CHAPTER_3_BOSS,
      pool: VOCAB_HIGH_N1,
      targetWords: VOCAB_HIGH_N1,
      locale: 'en',
    });
    expect(questions.length).toBeGreaterThan(0);
    for (const question of questions) {
      expect(question.timeLimitMs).toBe(7000);
    }
  });

  it('神域盲測提示在戰鬥畫面顯示，英文模式零中文殘留', () => {
    const source = read('src/components/vocabRpg/BattleView.tsx');
    expect(source).toContain('isBlindTestStage');
    expect(source).toContain("t('vrpg.battle.blindTest')");
    expect(source).toContain('vrpg-blind-test');
    const notice = vocabRpgT('en', 'vrpg.battle.blindTest');
    assertNoChinese(notice, 'blindTest notice');
    expect(vocabRpgT('zh', 'vrpg.battle.blindTest')).toContain('神域盲測');
  });

  it('盲測時題目卡不輸出振假名，一般關卡才顯示讀音', () => {
    const t = (key: string, vars?: Record<string, string | number>) => vocabRpgT('en', key, vars);
    const hidden = renderToStaticMarkup(React.createElement(QuestionCard, {
      t, question: readingQuestion, furigana: null,
    }));
    expect(hidden).not.toContain('vrpg-question-furigana');
    assertNoChineseOutsideJapanese(hidden, 'QuestionCard(blind)');

    const shown = renderToStaticMarkup(React.createElement(QuestionCard, {
      t, question: readingQuestion, furigana: 'いぎ',
    }));
    expect(shown).toContain('vrpg-question-furigana');
    expect(shown).toContain('いぎ');
  });
});

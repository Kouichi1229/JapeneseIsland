import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CHAPTER_2_ID, CHAPTER_3_ID } from '../../data/vocabRpg/constants';
import { generateJlptMockExam, gradeJlptMockExam } from '../../features/vocabRpg/engine/jlptMockExamEngine';
import {
  calculateMockExamCoins,
  formatExamClock,
  isTimerUrgent,
} from '../../features/vocabRpg/engine/jlptMockTimerAndCoins';
import { vocabRpgT } from '../../i18n/vocabRpg';
import { JlptMockLobby } from '../../components/vocabRpg/JlptMockLobby';
import { JlptMockExamView } from '../../components/vocabRpg/JlptMockExamView';
import { JlptMockResultView } from '../../components/vocabRpg/JlptMockResultView';

const ROOT = join(__dirname, '../../..');
const HAN = /[\u3400-\u9fff]/;
const CJK_PUNCT = /[、。「」『』（）：；！？]/;
const tEn = (key: string, vars?: Record<string, string | number>) => vocabRpgT('en', key, vars);

function stripJa(html: string): string {
  return html.replace(/<([a-z0-9]+)[^>]*lang="ja"[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<svg[\s\S]*?<\/svg>/g, ' ')
    .replace(/<[^>]+>/g, ' ');
}

describe('JLPT 模擬試卷（N3–N1）組卷與閱卷引擎', () => {
  it('N3 嚴格 5 大題共 20 題（每大題 4 題）', () => {
    const exam = generateJlptMockExam({ level: 'N3', seed: 'test-n3' });
    expect(exam.sections.map((s) => [s.kind, s.count])).toEqual([
      ['kanji_reading', 4],
      ['kanji_writing', 4],
      ['context_cloze', 4],
      ['synonym', 4],
      ['usage', 4],
    ]);
    expect(exam.questions).toHaveLength(20);
    for (const q of exam.questions) {
      expect(q.options).toHaveLength(4);
      expect(new Set(q.options).size).toBe(4);
      expect(q.options[q.answerIndex]).toBe(q.answer);
    }
  });

  it('N2 嚴格 6 大題共 24 題（每大題 4 題，含語形成）', () => {
    const exam = generateJlptMockExam({ level: 'N2', seed: 'test-n2' });
    expect(exam.sections.map((s) => [s.kind, s.count])).toEqual([
      ['kanji_reading', 4],
      ['kanji_writing', 4],
      ['word_formation', 4],
      ['context_cloze', 4],
      ['synonym', 4],
      ['usage', 4],
    ]);
    expect(exam.questions).toHaveLength(24);
  });

  it('N1 嚴格 4 大題共 20 題（不考表記與語形成，每大題 5 題）', () => {
    const exam = generateJlptMockExam({ level: 'N1', seed: 'test-n1' });
    expect(exam.sections.map((s) => [s.kind, s.count])).toEqual([
      ['kanji_reading', 5],
      ['context_cloze', 5],
      ['synonym', 5],
      ['usage', 5],
    ]);
    expect(exam.questions).toHaveLength(20);
  });

  it('交卷批改：80 分合格印章、金幣發放與錯題自動歸類到對應章節淨化池', () => {
    const examN3 = generateJlptMockExam({ level: 'N3', seed: 'grade-n3' });
    const answers: Record<string, string> = {};
    examN3.questions.forEach((q, idx) => {
      answers[q.id] = idx < 16 ? q.answer : q.options.find((o) => o !== q.answer)!;
    });
    const result = gradeJlptMockExam(examN3, answers);
    expect(result.score).toBe(80);
    expect(result.passed).toBe(true);
    expect(result.goldEarned).toBeGreaterThan(0);
    expect(result.sectionScores).toHaveLength(5);
    expect(result.wrongWordIds.length).toBeGreaterThan(0);
    expect(result.chapterWrongMap[CHAPTER_2_ID]?.length).toBeGreaterThan(0);

    const examN1 = generateJlptMockExam({ level: 'N1', seed: 'grade-n1' });
    const wrongAll: Record<string, string> = {};
    for (const q of examN1.questions) wrongAll[q.id] = q.options.find((o) => o !== q.answer)!;
    const failRes = gradeJlptMockExam(examN1, wrongAll);
    expect(failRes.score).toBe(0);
    expect(failRes.passed).toBe(false);
    expect(failRes.chapterWrongMap[CHAPTER_3_ID]?.length).toBeGreaterThan(0);
  });

  it('計時格式化與警示門檻：≤ 60 秒轉為警示狀態', () => {
    expect(formatExamClock(15 * 60)).toBe('15:00');
    expect(formatExamClock(61)).toBe('01:01');
    expect(formatExamClock(60)).toBe('01:00');
    expect(formatExamClock(0)).toBe('00:00');
    expect(isTimerUrgent(61)).toBe(false);
    expect(isTimerUrgent(60)).toBe(true);
    expect(isTimerUrgent(0)).toBe(true);
  });

  it('金幣結算規則：N3 +10／N2 +15／N1 +20，合格 +100，計時合格再 +50', () => {
    expect(calculateMockExamCoins({ level: 'N3', correctCount: 16, passed: true, timed: false })).toEqual({
      perQuestionRate: 10,
      baseCoins: 160,
      passBonus: 100,
      timedBonus: 0,
      totalCoins: 260,
    });
    expect(calculateMockExamCoins({ level: 'N2', correctCount: 20, passed: true, timed: true })).toEqual({
      perQuestionRate: 15,
      baseCoins: 300,
      passBonus: 100,
      timedBonus: 50,
      totalCoins: 450,
    });
    expect(calculateMockExamCoins({ level: 'N1', correctCount: 12, passed: false, timed: true })).toEqual({
      perQuestionRate: 20,
      baseCoins: 240,
      passBonus: 0,
      timedBonus: 0,
      totalCoins: 240,
    });
  });

  it('引擎與資料層禁引入 React／Three.js，且所有新增與修改檔 ≤ 400 行', () => {
    const files = [
      'src/data/vocabRpg/jlptMockN2Vocab.ts',
      'src/data/vocabRpg/jlptMockAffixes.ts',
      'src/data/vocabRpg/jlptMockSynonyms.ts',
      'src/data/vocabRpg/jlptMockSynonymsN2.ts',
      'src/data/vocabRpg/jlptMockSynonymsN1.ts',
      'src/data/vocabRpg/jlptMockUsageN3.ts',
      'src/data/vocabRpg/jlptMockUsageN2.ts',
      'src/data/vocabRpg/jlptMockUsageN1.ts',
      'src/features/vocabRpg/jlptMockTypes.ts',
      'src/features/vocabRpg/engine/jlptMockDistractors.ts',
      'src/features/vocabRpg/engine/jlptMockExamEngine.ts',
      'src/features/vocabRpg/engine/jlptMockTimerAndCoins.ts',
      'src/components/vocabRpg/JlptMockLobby.tsx',
      'src/components/vocabRpg/JlptMockExamView.tsx',
      'src/components/vocabRpg/JlptMockResultView.tsx',
      'src/components/vocabRpg/VocabRpgIslandPage.tsx',
    ];
    for (const f of files) {
      const src = readFileSync(join(ROOT, f), 'utf8');
      expect(src.split('\n').length, `${f} 超過 400 行`).toBeLessThanOrEqual(400);
      if (f.startsWith('src/data/') || f.startsWith('src/features/')) {
        expect(/from\s+['"](react|three|@react-three)['"]/.test(src), `${f} 禁引入 react/three`).toBe(false);
      }
    }
  });

  it('英文模式 SSR 零中文殘留', () => {
    const exam = generateJlptMockExam({ level: 'N2', timed: true, seed: 'ssr-en' });
    const lobbyHtml = stripJa(renderToStaticMarkup(React.createElement(JlptMockLobby, {
      t: tEn,
      timed: false,
      onToggleTimed: () => {},
      onStartExam: () => {},
    })));
    expect(HAN.test(lobbyHtml)).toBe(false);
    expect(CJK_PUNCT.test(lobbyHtml)).toBe(false);

    const examHtml = stripJa(renderToStaticMarkup(React.createElement(JlptMockExamView, {
      t: tEn,
      exam,
      onSubmit: () => {},
      onExit: () => {},
    })));
    expect(HAN.test(examHtml)).toBe(false);
    expect(CJK_PUNCT.test(examHtml)).toBe(false);

    const graded = gradeJlptMockExam(exam, {});
    const resHtml = stripJa(renderToStaticMarkup(React.createElement(JlptMockResultView, {
      t: tEn,
      lang: 'en',
      result: graded,
      onRetry: () => {},
      onBackLobby: () => {},
    })));
    expect(HAN.test(resHtml)).toBe(false);
    expect(CJK_PUNCT.test(resHtml)).toBe(false);
  });
});

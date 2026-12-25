import React from 'react';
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
import { vocabRpgT } from '../../i18n/vocabRpg';
import { QuestionCard } from '../../components/vocabRpg/QuestionCard';
import { ResultSheet } from '../../components/vocabRpg/ResultSheet';
import { blankSentence, exampleTranslationText, generateQuestions } from '../../utils/vocabRpg/questionGenerator';
import { BLANK_MARK, maskTargetWord, partOfSpeechOf } from '../../features/vocabRpg/engine/wordHints';
import { buildRevealRows } from '../../features/vocabRpg/engine/answerReveal';
import type { VocabRpgWord } from '../../data/vocabRpg/types';
import type { VocabQuestion } from '../../utils/vocabRpg/types';

const HAN = /[\u3400-\u9fff]/;
const FULL_BANK: VocabRpgWord[] = [...VOCAB_LOW_CH1, ...VOCAB_MID_N3, ...VOCAB_HIGH_N1];

const zhT = (key: string, vars?: Record<string, string | number>) => vocabRpgT('zh', key, vars);
const enT = (key: string, vars?: Record<string, string | number>) => vocabRpgT('en', key, vars);

function wordOfBank(wordId: string): VocabRpgWord {
  const word = FULL_BANK.find((entry) => entry.id === wordId);
  if (!word) throw new Error(`缺少單字：${wordId}`);
  return word;
}

function wordOf(surface: string, pool: readonly VocabRpgWord[] = FULL_BANK): VocabRpgWord {
  const word = pool.find((entry) => entry.word === surface);
  if (!word) throw new Error(`缺少單字：${surface}`);
  return word;
}

function kanjiQuestionOf(
  word: VocabRpgWord,
  locale: 'zh' | 'en' = 'zh',
  pool: readonly VocabRpgWord[] = VOCAB_MID_N3,
): VocabQuestion {
  const [question] = generateQuestions({
    stage: CHAPTER_2_STAGES[0],
    pool,
    targetWords: [word],
    locale,
    seed: `context:${word.id}`,
    kindOverride: ['kanji_reverse'],
  });
  return question;
}

function allQuestions(locale: 'zh' | 'en' = 'zh'): VocabQuestion[] {
  return ALL_STAGE_DEFS.flatMap((stage) => generateQuestions({
    stage,
    pool: chapterPool(stage.chapterId),
    targetWords: stageWords(stage),
    locale,
  }));
}

function visibleText(html: string): string {
  const withoutJapanese = html.replace(/<([a-z0-9]+)[^>]*lang="ja"[^>]*>[\s\S]*?<\/\1>/gi, ' ');
  return withoutJapanese.replace(/<[^>]+>/g, ' ');
}

describe('同音字辨析：不再用中文直譯破題', () => {
  it('全題庫假名→漢字題都沒有中文釋義提示，語境例句必為不洩漏正解的挖空句', () => {
    const questions = allQuestions().filter((question) => question.kind === 'kanji_reverse');
    expect(questions.length).toBeGreaterThan(0);
    let withContext = 0;
    for (const question of questions) {
      expect(question).not.toHaveProperty('clue');
      if (!question.contextSentence) {
        expect(question.pos, question.prompt).toBeTruthy();
        continue;
      }
      withContext += 1;
      expect(question.contextSentence, question.prompt).toContain(BLANK_MARK);
      // 挖空後若還殘留任何正解漢字（例如「大学の学生」），等於直接送分。
      for (const char of [...question.answer].filter((entry) => HAN.test(entry))) {
        expect(question.contextSentence.includes(char), `${question.answer} → ${question.contextSentence}`).toBe(false);
      }
    }
    expect(withContext).toBeGreaterThan(questions.length / 2);
  });

  it('有語境例句的題目，例句就是「原例句把所有目標單字挖空」的結果', () => {
    for (const question of allQuestions().filter((entry) => entry.kind === 'kanji_reverse')) {
      if (!question.contextSentence) continue;
      const word = wordOfBank(question.wordId);
      const expected = word.example?.ja.split(word.word).join(BLANK_MARK);
      expect(question.contextSentence, question.prompt).toBe(expected);
    }
  });

  it('任何假名→漢字題的題幹與例句都不會提前洩漏目標漢字', () => {
    for (const question of allQuestions().filter((entry) => entry.kind === 'kanji_reverse')) {
      expect(question.prompt, question.prompt).not.toContain(question.answer);
      expect(question.contextSentence ?? '', question.prompt).not.toContain(question.answer);
    }
  });

  it('同音雙胞胎（開く／空く、意思／意志）各有不同的語境例句', () => {
    const pairs: [string, string][] = [['開く', '空く'], ['意思', '意志']];
    for (const [left, right] of pairs) {
      const leftQuestion = kanjiQuestionOf(wordOf(left));
      const rightQuestion = kanjiQuestionOf(wordOf(right));
      expect(leftQuestion.contextSentence, left).toContain(BLANK_MARK);
      expect(rightQuestion.contextSentence, right).toContain(BLANK_MARK);
      expect(leftQuestion.contextSentence).not.toBe(rightQuestion.contextSentence);
      expect(leftQuestion.contextSentence).not.toContain(left);
      expect(rightQuestion.contextSentence).not.toContain(right);
      expect(leftQuestion).not.toHaveProperty('clue');
      expect(rightQuestion).not.toHaveProperty('clue');
    }
  });

  it('答對後的解析仍可取得完整釋義與例句（不影響複習）', () => {
    const open = wordOf('開く');
    expect(blankSentence(open)).toBe('店は十時に（　）。');
    expect(open.example?.zh).toBeTruthy();
    expect(exampleTranslationText(open, 'zh')).toBe(open.example?.zh);
    expect(exampleTranslationText(open, 'en')).toBe(open.example?.en);
  });
});

describe('例句挖空遮罩', () => {
  it('同一句子出現多次目標單字時全部挖空', () => {
    expect(maskTargetWord('雨の日は雨。', '雨')).toBe('（　）の日は（　）。');
  });

  it('沒有例句或句子不含目標單字時回傳 null，由上層改用詞性線索', () => {
    expect(maskTargetWord(undefined, '雨')).toBeNull();
    expect(maskTargetWord('', '雨')).toBeNull();
    expect(maskTargetWord('今日は晴れです。', '雨')).toBeNull();
  });

  it('沒有例句的單字改用詞性標籤，且不顯示中文直譯', () => {
    const desk: VocabRpgWord = {
      id: 't-desk',
      word: '机',
      reading: 'つくえ',
      level: 'N5',
      meaning: { en: 'desk', zh: '桌子' },
    };
    const question = kanjiQuestionOf(desk, 'zh', VOCAB_LOW_CH1);
    expect(question.kind).toBe('kanji_reverse');
    expect(question.contextSentence).toBeUndefined();
    expect(question).not.toHaveProperty('clue');
    expect(question.pos).toBe('noun');
    const html = renderToStaticMarkup(React.createElement(QuestionCard, { t: zhT, question }));
    expect(html).toContain('[名詞]');
    expect(html).not.toContain('桌子');
  });

  it('詞性推測：及物／不及物動詞、形容詞、副詞與名詞', () => {
    const word = (en: string, surface: string, reading: string): VocabRpgWord => ({
      id: `t-${surface}`,
      word: surface,
      reading,
      level: 'N5',
      meaning: { en, zh: surface },
    });
    expect(partOfSpeechOf(word('to open (intransitive)', '開く', 'あく'))).toBe('intransitive_verb');
    expect(partOfSpeechOf(word('to open (transitive)', '開ける', 'あける'))).toBe('transitive_verb');
    expect(partOfSpeechOf(word('to eat', '食べる', 'たべる'))).toBe('verb');
    expect(partOfSpeechOf(word('big', '大きい', 'おおきい'))).toBe('i_adjective');
    expect(partOfSpeechOf(word('quickly (adverb)', 'すぐに', 'すぐに'))).toBe('adverb');
    expect(partOfSpeechOf(word('bridge', '橋', 'はし'))).toBe('noun');
  });
});

describe('題目卡：語境線索顯示', () => {
  it('中文模式顯示挖空例句與「語境線索」，且沒有「提示：」或目標漢字', () => {
    const question = kanjiQuestionOf(wordOf('空く'));
    const html = renderToStaticMarkup(React.createElement(QuestionCard, { t: zhT, question }));
    expect(html).toContain('語境線索');
    expect(html).toContain('お腹が（　）。');
    expect(html).toContain('lang="ja"');
    expect(html).not.toContain('提示：');
    expect(html).not.toContain('空く');
    expect(html).not.toContain('開く');
  });

  it('英文模式零中文殘留，並顯示英文語境標籤', () => {
    const question = kanjiQuestionOf(wordOf('空く'), 'en');
    const html = renderToStaticMarkup(React.createElement(QuestionCard, { t: enT, question }));
    expect(html).toContain('Context clue');
    expect(HAN.test(visibleText(html))).toBe(false);
  });
});

describe('答題後完整解析卡片', () => {
  const entry = {
    reading: 'あく',
    meaning: '開',
    example: '店は十時に開く。',
    exampleTranslation: '店十點開門。',
  };

  it('答對與答錯都列出正解漢字、讀音、字義、例句與例句翻譯', () => {
    const rows = buildRevealRows('開く', entry);
    expect(rows.map((row) => row.key)).toEqual([
      'answer',
      'reading',
      'meaning',
      'example',
      'exampleTranslation',
    ]);
    expect(rows.map((row) => row.value)).toEqual([
      '開く',
      'あく',
      '開',
      '店は十時に開く。',
      '店十點開門。',
    ]);
  });

  it('缺少資料的列會自動省略', () => {
    expect(buildRevealRows('開く').map((row) => row.key)).toEqual(['answer']);
    expect(buildRevealRows('', { reading: 'あく', meaning: '開' })).toEqual([
      { key: 'reading', value: 'あく' },
      { key: 'meaning', value: '開' },
    ]);
  });

  it('解析卡片以區塊直排渲染例句與翻譯', () => {
    const labelOf: Record<string, string> = {
      answer: 'vrpg.battle.answerReveal',
      reading: 'vrpg.battle.readingLabel',
      meaning: 'vrpg.battle.meaningLabel',
      example: 'vrpg.battle.exampleLabel',
      exampleTranslation: 'vrpg.battle.exampleTranslationLabel',
    };
    const html = renderToStaticMarkup(React.createElement(ResultSheet, {
      t: zhT,
      title: '淨化成功！',
      reveal: buildRevealRows('開く', entry).map((row) => ({
        label: zhT(labelOf[row.key]),
        value: row.value,
        japanese: row.key === 'answer' || row.key === 'example',
      })),
      actions: [],
    }));
    expect(html).toContain('vrpg-reveal');
    expect(html).toContain('例句翻譯');
    expect(html).toContain('店十點開門。');
    expect(html).toContain('lang="ja"');
  });
});

describe('例句填空題不再提供語意提示', () => {
  it('例句填空題沒有 clue 欄位，畫面上也不會出現任何提示文案', () => {
    const [question] = generateQuestions({
      stage: CHAPTER_1_STAGES[0],
      pool: VOCAB_LOW_CH1,
      targetWords: [wordOf('今日', VOCAB_LOW_CH1)],
      locale: 'zh',
      seed: 'example-clue-still-on',
      kindOverride: ['example'],
    });
    expect(question.kind).toBe('example');
    expect(question).not.toHaveProperty('clue');
    expect(question.contextSentence).toBeUndefined();
    const html = renderToStaticMarkup(React.createElement(QuestionCard, { t: zhT, question }));
    expect(html).not.toContain('提示：');
    expect(html).not.toContain('今天');
  });
});

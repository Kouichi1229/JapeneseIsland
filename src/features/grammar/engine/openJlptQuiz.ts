/**
 * OpenJLPT 文法題庫抽題引擎。
 *
 * 純函式，不碰 React 或瀏覽器 API：把 `src/data/grammars/openjlpt/` 的文法點
 * 轉成選擇題與例句填空題，並依 JLPT 級別篩選。文法島的「OpenJLPT 題庫」只做
 * 本局計分，不寫入存檔，因此不會動到既有島嶼的測驗分母。
 */

import type { GrammarExample, GrammarItem, QuizItem } from '../../../types';
import {
  OPENJLPT_ISLAND_ID,
  OPENJLPT_LEVELS,
  openJlptGrammars,
  openJlptGrammarsByLevel,
  type OpenJlptLevel,
} from '../../../data/grammars/openjlpt';
import { deterministicShuffle } from '../../quiz/engine/optionShuffler';
import { localizeGrammar } from '../../../i18n/localize';
import type { ActiveLocale } from '../../../i18n/types';

export type OpenJlptLevelFilter = 'all' | OpenJlptLevel;

export const OPENJLPT_LEVEL_FILTERS: { value: OpenJlptLevelFilter; label: string }[] = [
  { value: 'all', label: '全部級別' },
  ...OPENJLPT_LEVELS.map((level) => ({ value: level, label: level })),
];

export const OPENJLPT_ROUND_SIZE = 10;

const PARTICLE_TOKENS = new Set(['は', 'が', 'に', 'で', 'を', 'も', 'と', 'へ', 'や', 'の']);

/** 句型括號內的補充若是中文（本專案翻譯），就視為說明並移除；(よ) 這類日文假名則保留並另外產生省略版。 */
function expandPattern(pattern: string): string[] {
  const keepInner = pattern.replace(/[（(]([^）)]*)[）)]/g, (whole: string, inner: string) => (
    /[\u4e00-\u9fff]/.test(inner) ? ' ' : inner
  ));
  const dropInner = pattern.replace(/[（(]([^）)]*)[）)]/g, (whole: string, inner: string) => (
    /[\u4e00-\u9fff]/.test(inner) ? ' ' : ' '
  ));
  return keepInner === dropInner ? [keepInner] : [keepInner, dropInner];
}

/** 從句型取出可出現在例句中的關鍵字，長字優先。 */
export function patternKeywords(pattern: string): string[] {
  const tokens = expandPattern(pattern)
    .flatMap((variant) => variant.replace(/[〜~～]/g, ' ').split(/[／/・、，,\s]+/u))
    .map((part) => part.trim())
    .filter(Boolean);
  return [...new Set(tokens)].sort((a, b) => b.length - a.length);
}

export function findPatternKeyword(sentence: string, pattern: string): string | null {
  const tokens = patternKeywords(pattern);
  const particleOnly = tokens.length > 0 && tokens.every((token) => PARTICLE_TOKENS.has(token));
  for (const token of tokens) {
    const usable = token.length >= 2 || (particleOnly && PARTICLE_TOKENS.has(token));
    if (usable && sentence.includes(token)) return token;
  }
  return null;
}

export function filterOpenJlptGrammars(level: OpenJlptLevelFilter, locale: ActiveLocale = 'zh-TW'): GrammarItem[] {
  const pool = level === 'all' ? openJlptGrammars : openJlptGrammars.filter((grammar) => grammar.jlptLevel === level);
  return locale === 'en' ? pool.map((grammar) => localizeGrammar(grammar, locale)) : pool;
}

export interface OpenJlptQuizCard {
  quiz: QuizItem;
  grammar: GrammarItem;
  /** 答題後顯示的示範例句（含假名標註）。 */
  example: GrammarExample | null;
  /** 例句填空挖掉的關鍵字；選擇題為 null。 */
  keyword: string | null;
}

function meaningOf(grammar: GrammarItem): string {
  return grammar.meaningZh ?? grammar.explanationZh;
}

function buildChoiceCard(grammar: GrammarItem, locale: ActiveLocale): OpenJlptQuizCard {
  const levelPool = openJlptGrammarsByLevel[grammar.jlptLevel as OpenJlptLevel] ?? openJlptGrammars;
  const distractors = deterministicShuffle(
    levelPool.filter((item) => item.id !== grammar.id && item.pattern !== grammar.pattern),
    `${grammar.id}-choice`,
  ).slice(0, 3).map((item) => item.pattern);
  const options = deterministicShuffle([grammar.pattern, ...distractors], `${grammar.id}-options`);
  if (options.length !== 4) throw new Error(`OpenJLPT 選擇題選項不足：${grammar.id}`);

  return {
    grammar,
    example: grammar.examples[0] ?? null,
    keyword: null,
    quiz: {
      id: `openjlpt-quiz-choice-${grammar.id}`,
      islandId: OPENJLPT_ISLAND_ID,
      grammarId: grammar.id,
      type: 'multiple-choice',
      question: [
        locale === 'en' ? `【${grammar.jlptLevel} Grammar Choice】` : `【${grammar.jlptLevel} 文法選擇】`,
        locale === 'en' ? `Meaning: ${meaningOf(grammar)}` : `中文釋義：${meaningOf(grammar)}`,
        locale === 'en' ? `Formation: ${grammar.connection}` : `接續提示：${grammar.connection}`,
        locale === 'en' ? 'Choose the matching Japanese pattern.' : '請選出對應的日文句型。',
      ].join('\n'),
      options,
      correctAnswers: [grammar.pattern],
      explanation: grammar.explanationZh,
      jlptLevel: grammar.jlptLevel,
    },
  };
}

function pickFillInExample(grammar: GrammarItem): { example: GrammarExample; keyword: string } | null {
  for (const example of grammar.examples) {
    const keyword = findPatternKeyword(example.japanese, grammar.pattern);
    // 單字助詞挖空容易誤挖同句其他助詞，留給選擇題處理。
    if (keyword && keyword.length >= 2) return { example, keyword };
  }
  return null;
}

function buildFillInCard(grammar: GrammarItem, picked: { example: GrammarExample; keyword: string }, locale: ActiveLocale): OpenJlptQuizCard {
  const blanked = picked.example.japanese.replace(picked.keyword, '＿＿');
  return {
    grammar,
    example: picked.example,
    keyword: picked.keyword,
    quiz: {
      id: `openjlpt-quiz-fill-${grammar.id}`,
      islandId: OPENJLPT_ISLAND_ID,
      grammarId: grammar.id,
      type: 'fill-in',
      question: [
        locale === 'en' ? `【${grammar.jlptLevel} Fill in the Blank】` : `【${grammar.jlptLevel} 例句填空】`,
        locale === 'en' ? `Meaning: ${meaningOf(grammar)}` : `中文釋義：${meaningOf(grammar)}`,
        locale === 'en' ? `Formation: ${grammar.connection}` : `接續提示：${grammar.connection}`,
        locale === 'en' ? `Japanese example: ${blanked}` : `日文例句：${blanked}`,
        locale === 'en' ? 'Fill in the pattern (the pattern only, not the whole sentence).' : '請填入空格中的句型（只填句型本身，不必輸入整句）。',
      ].join('\n'),
      correctAnswers: [picked.keyword],
      explanation: grammar.explanationZh,
      jlptLevel: grammar.jlptLevel,
    },
  };
}

export interface BuildOpenJlptDeckOptions {
  level: OpenJlptLevelFilter;
  /** 同一 seed 會得到同一份題目，切換級別或按「換一批」時再換 seed。 */
  seed: string;
  size?: number;
  locale?: ActiveLocale;
}

/** 混合選擇題與例句填空，依級別抽題；題庫不足或選項不完整時直接拋錯。 */
export function buildOpenJlptQuizDeck({ level, seed, size = OPENJLPT_ROUND_SIZE, locale = 'zh-TW' }: BuildOpenJlptDeckOptions): OpenJlptQuizCard[] {
  const pool = filterOpenJlptGrammars(level, locale);
  if (pool.length < 4) throw new Error(`OpenJLPT 題庫在 ${level} 級別不足 4 個文法點`);

  const picked = deterministicShuffle(pool, seed).slice(0, size);
  return picked.map((grammar, index) => {
    const fillIn = index % 2 === 1 ? pickFillInExample(grammar) : null;
    return fillIn ? buildFillInCard(grammar, fillIn, locale) : buildChoiceCard(grammar, locale);
  });
}

/** 填空題比對：忽略前後空白與日文全形空白。 */
export function matchesOpenJlptAnswer(card: OpenJlptQuizCard, input: string): boolean {
  const normalized = input.replace(/[\s\u3000]/g, '');
  if (!normalized) return false;
  return card.quiz.correctAnswers.some((answer) => answer.replace(/[\s\u3000]/g, '') === normalized);
}

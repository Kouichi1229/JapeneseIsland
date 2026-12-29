import type { GrammarItem, GrammarQuickCheck } from '../../../types';
import type { ActiveLocale } from '../../../i18n/types';
import { resolveEnglishText } from '../../../i18n/translate';
import { deterministicShuffle } from '../../../utils/shuffle';

const HAN = /[\u3400-\u9fff]/;
const KANA = /[\u3040-\u30ff]/;
const QUIZ_NOTE_MAX = 42;
const PARTICLE_TOKENS = new Set(['は', 'が', 'に', 'で', 'を', 'も', 'と', 'へ', 'や', 'の']);

export interface GrammarQuizView {
  question: string;
  options: [string, string];
  correctIndex: 0 | 1;
  hint?: string;
}

function hasUntranslatedChinese(value: string): boolean {
  return HAN.test(value) && !KANA.test(value);
}

function hashString(text: string): number {
  let hash = 0;
  for (let index = 0; index < text.length; index += 1) {
    hash = (hash * 31 + text.charCodeAt(index)) >>> 0;
  }
  return hash;
}

function stripTildes(pattern: string): string {
  return pattern.replace(/[〜~～]/g, '').trim();
}

/** 從句型（如「〜だけ／〜ほど」）取出可出現在例句中的關鍵字，長字優先。 */
function patternKeywords(pattern: string): string[] {
  const tokens = pattern
    .replace(/[（(][^）)]*[）)]/g, ' ')
    .split(/[／/・、，,\s：:＋+]+/u)
    .map((part) => stripTildes(part))
    .filter(Boolean);
  return [...new Set(tokens)].sort((a, b) => b.length - a.length);
}

export function findKeyword(sentence: string, pattern: string): string | null {
  const tokens = patternKeywords(pattern);
  const particleOnly = tokens.length > 0 && tokens.every((token) => PARTICLE_TOKENS.has(token));
  for (const token of tokens) {
    const usable = token.length >= 2
      || (particleOnly && PARTICLE_TOKENS.has(token))
      || stripTildes(pattern) === token;
    if (usable && sentence.includes(token)) return token;
  }
  return null;
}

function blankSentence(sentence: string, keyword: string): string {
  return sentence.replace(keyword, '＿＿');
}

function truncateQuizNote(text: string, max = QUIZ_NOTE_MAX): string {
  const trimmed = text.trim();
  return trimmed.length > max ? `${trimmed.slice(0, max)}...` : trimmed;
}

/**
 * English mode never falls back to a Chinese quick-check field. If a hand-written
 * quick check has no reviewed English text, the generated quiz below is used
 * instead, so the card stays playable without leaking source Chinese.
 */
export function localizeQuickCheck(quickCheck: GrammarQuickCheck, locale: ActiveLocale): GrammarQuizView | null {
  if (locale !== 'en') return quickCheck;
  const question = resolveEnglishText(quickCheck.question) ?? quickCheck.question;
  const options = quickCheck.options.map((option) => resolveEnglishText(option) ?? option) as [string, string];
  const hint = quickCheck.hint ? resolveEnglishText(quickCheck.hint) ?? quickCheck.hint : undefined;
  if (hasUntranslatedChinese(question) || options.some(hasUntranslatedChinese)) return null;
  if (hint && hasUntranslatedChinese(hint)) return null;
  return { question, options, correctIndex: quickCheck.correctIndex, hint };
}

export function buildGrammarQuiz(grammar: GrammarItem, siblings: GrammarItem[], locale: ActiveLocale = 'zh-TW'): GrammarQuizView {
  const quickCheck = grammar.quickCheck
    ? localizeQuickCheck(grammar.quickCheck, locale)
    : null;
  if (quickCheck) return quickCheck;

  const example = grammar.examples[0];
  const keyword = example ? findKeyword(example.japanese, grammar.pattern) : null;
  const correctIndex = (hashString(grammar.id) % 2) as 0 | 1;

  if (example && keyword) {
    const pool = siblings.filter((item) => item.id !== grammar.id && item.pattern !== grammar.pattern);
    const sameLevel = pool.filter((item) => item.jlptLevel === grammar.jlptLevel);
    const candidates = sameLevel.length > 0 ? sameLevel : pool;
    const fallbackDistractor = locale === 'en' ? 'Another pattern' : '其他句型';
    const distractor = candidates.length > 0
      ? deterministicShuffle(candidates, grammar.id)[0].pattern
      : fallbackDistractor;
    const options: [string, string] = correctIndex === 0
      ? [grammar.pattern, distractor]
      : [distractor, grammar.pattern];

    return {
      question: locale === 'en'
        ? `Example cloze: “${blankSentence(example.japanese, keyword)}” — which pattern fills the blank?`
        : `例句填空：「${blankSentence(example.japanese, keyword)}」空格中應填入哪個句型？`,
      options,
      correctIndex,
      hint: example.chinese
        ? (locale === 'en' ? `Translation: ${example.chinese}` : `中譯：${example.chinese}`)
        : grammar.comparisonNote,
    };
  }

  // 概念卡（如「五段動詞」）無法從例句挖空，改考核心用法與差異重點。
  const correct = truncateQuizNote(grammar.comparisonNote || grammar.explanationZh || grammar.connection);
  const pool = siblings.filter((item) =>
    item.id !== grammar.id
    && item.comparisonNote.trim().length > 0
    && truncateQuizNote(item.comparisonNote) !== correct,
  );
  const sameLevel = pool.filter((item) => item.jlptLevel === grammar.jlptLevel);
  const candidates = sameLevel.length > 0 ? sameLevel : pool;
  const fallbackDistractor = locale === 'en'
    ? 'The core usage or key difference of another pattern'
    : '其他句型的用法與差異重點';
  const distractor = candidates.length > 0
    ? truncateQuizNote(deterministicShuffle(candidates, grammar.id)[0].comparisonNote)
    : fallbackDistractor;
  const options: [string, string] = correctIndex === 0
    ? [correct, distractor]
    : [distractor, correct];

  return {
    question: locale === 'en'
      ? `What is the core usage or key difference of “${grammar.pattern}”?`
      : `「${grammar.pattern}」的核心用法或差異重點是？`,
    options,
    correctIndex,
    hint: example?.chinese
      ? (locale === 'en' ? `Example translation: ${example.chinese}` : `例句中譯：${example.chinese}`)
      : (locale === 'en' ? `Formation: ${grammar.connection}` : `接續方式：${grammar.connection}`),
  };
}

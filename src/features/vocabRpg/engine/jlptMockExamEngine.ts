/**
 * JLPT 模擬試卷（N3–N1）組卷與閱卷引擎（純函式，禁 React／Three.js／瀏覽器 API）。
 *
 * 100% 對齊新制 JLPT 官方「言語知識（文字・語彙）」大題配置：
 * - N3：5 大題 × 4 題 = 20 題（漢字読み、表記、文脈規定、言い換え類義、用法）
 * - N2：6 大題 × 4 題 = 24 題（漢字読み、表記、語形成、文脈規定、言い換え類義、用法）
 * - N1：4 大題 × 5 題 = 20 題（漢字読み、文脈規定、言い換え類義、用法）
 */
import { VOCAB_MID_N3 } from '../../../data/vocabRpg/vocab-mid-n3';
import { VOCAB_HIGH_N1 } from '../../../data/vocabRpg/vocab-high-n1';
import { JLPT_MOCK_N2_VOCAB } from '../../../data/vocabRpg/jlptMockN2Vocab';
import { JLPT_MOCK_AFFIX_ITEMS } from '../../../data/vocabRpg/jlptMockAffixes';
import { JLPT_MOCK_SYNONYMS_N3 } from '../../../data/vocabRpg/jlptMockSynonyms';
import { JLPT_MOCK_SYNONYMS_N2 } from '../../../data/vocabRpg/jlptMockSynonymsN2';
import { JLPT_MOCK_SYNONYMS_N1 } from '../../../data/vocabRpg/jlptMockSynonymsN1';
import { JLPT_MOCK_USAGE_N3, type JlptMockUsageItem } from '../../../data/vocabRpg/jlptMockUsageN3';
import { JLPT_MOCK_USAGE_N2 } from '../../../data/vocabRpg/jlptMockUsageN2';
import { JLPT_MOCK_USAGE_N1 } from '../../../data/vocabRpg/jlptMockUsageN1';
import type { VocabRpgWord } from '../../../data/vocabRpg/types';
import { deterministicShuffle } from '../../quiz/engine/optionShuffler';
import {
  generateContextClozeDistractors,
  generateKanjiReadingDistractors,
  generateKanjiWritingDistractors,
} from './jlptMockDistractors';
import { maskTargetWord } from './wordHints';
export { gradeJlptMockExam, JLPT_MOCK_PASS_SCORE } from './jlptMockTimerAndCoins';
import type {
  JlptMockExam,
  JlptMockLevel,
  JlptMockQuestion,
  JlptMockSectionSpec,
} from '../jlptMockTypes';

export const JLPT_MOCK_TIME_LIMIT_SEC = 15 * 60;

const HAN = /[\u3400-\u9fff]/;

const SECTION_META: Record<JlptMockSectionSpec['kind'], [string, string]> = {
  kanji_reading: ['vrpg.mock.sec.kanjiReading', 'vrpg.mock.inst.kanjiReading'],
  kanji_writing: ['vrpg.mock.sec.kanjiWriting', 'vrpg.mock.inst.kanjiWriting'],
  word_formation: ['vrpg.mock.sec.wordFormation', 'vrpg.mock.inst.wordFormation'],
  context_cloze: ['vrpg.mock.sec.contextCloze', 'vrpg.mock.inst.contextCloze'],
  synonym: ['vrpg.mock.sec.synonym', 'vrpg.mock.inst.synonym'],
  usage: ['vrpg.mock.sec.usage', 'vrpg.mock.inst.usage'],
};

const sec = (index: number, kind: JlptMockSectionSpec['kind'], count: number): JlptMockSectionSpec => ({
  index,
  kind,
  count,
  titleKey: SECTION_META[kind][0],
  instructionKey: SECTION_META[kind][1],
});

export const JLPT_MOCK_BLUEPRINTS: Record<JlptMockLevel, readonly JlptMockSectionSpec[]> = {
  N3: [sec(1, 'kanji_reading', 4), sec(2, 'kanji_writing', 4), sec(3, 'context_cloze', 4), sec(4, 'synonym', 4), sec(5, 'usage', 4)],
  N2: [sec(1, 'kanji_reading', 4), sec(2, 'kanji_writing', 4), sec(3, 'word_formation', 4), sec(4, 'context_cloze', 4), sec(5, 'synonym', 4), sec(6, 'usage', 4)],
  N1: [sec(1, 'kanji_reading', 5), sec(2, 'context_cloze', 5), sec(3, 'synonym', 5), sec(4, 'usage', 5)],
};

function vocabPoolFor(level: JlptMockLevel): readonly VocabRpgWord[] {
  if (level === 'N3') return VOCAB_MID_N3;
  if (level === 'N2') return JLPT_MOCK_N2_VOCAB;
  return VOCAB_HIGH_N1;
}

function synonymPoolFor(level: JlptMockLevel) {
  if (level === 'N3') return JLPT_MOCK_SYNONYMS_N3;
  if (level === 'N2') return JLPT_MOCK_SYNONYMS_N2;
  return JLPT_MOCK_SYNONYMS_N1;
}

function usagePoolFor(level: JlptMockLevel): readonly JlptMockUsageItem[] {
  if (level === 'N3') return JLPT_MOCK_USAGE_N3;
  if (level === 'N2') return JLPT_MOCK_USAGE_N2;
  return JLPT_MOCK_USAGE_N1;
}

function underlineWord(sentence: string, target: string): string {
  if (sentence.includes(`<u>${target}</u>`)) return sentence;
  const idx = sentence.indexOf(target);
  if (idx < 0) return `<u>${target}</u>（${sentence}）`;
  return `${sentence.slice(0, idx)}<u>${target}</u>${sentence.slice(idx + target.length)}`;
}

function buildOptionNotes(
  options: readonly string[],
  lookup: Record<string, string>,
  fallback: string,
): Record<string, string> {
  const result: Record<string, string> = {};
  for (const opt of options) result[opt] = lookup[opt] ?? fallback;
  return result;
}

function wordNoteZh(word: VocabRpgWord): string {
  return `${word.word}（${word.reading}）：${word.meaning.zh ?? word.meaning.en}`;
}

function wordNoteEn(word: VocabRpgWord): string {
  return `${word.word} (${word.reading}): ${word.meaning.en}`;
}

function makeReadingQuestion(
  word: VocabRpgWord,
  pool: readonly VocabRpgWord[],
  number: number,
  sectionIndex: number,
  seed: string,
): JlptMockQuestion {
  const distractors = generateKanjiReadingDistractors(word, pool, `${seed}:r:${word.id}`);
  const options = deterministicShuffle([word.reading, ...distractors], `${seed}:ropt:${word.id}`);
  const ja = word.example?.ja ?? word.word;
  const zhLookup: Record<string, string> = { [word.reading]: `正解：${wordNoteZh(word)}` };
  const enLookup: Record<string, string> = { [word.reading]: `Correct: ${wordNoteEn(word)}` };
  for (const d of distractors) {
    const match = pool.find((w) => w.reading === d);
    zhLookup[d] = match ? `干擾項：${wordNoteZh(match)}` : `干擾假名「${d}」（音韻混淆選項）`;
    enLookup[d] = match ? `Distractor: ${wordNoteEn(match)}` : `Phonetic distractor "${d}".`;
  }
  return {
    id: `mock-${sectionIndex}-${number}-${word.id}`,
    number,
    sectionIndex,
    kind: 'kanji_reading',
    wordId: word.id,
    targetWord: word.word,
    targetReading: word.reading,
    promptJa: underlineWord(ja, word.word),
    options,
    answer: word.reading,
    answerIndex: options.indexOf(word.reading),
    sentenceZh: word.example?.zh ?? wordNoteZh(word),
    sentenceEn: word.example?.en ?? wordNoteEn(word),
    optionNotesZh: buildOptionNotes(options, zhLookup, ''),
    optionNotesEn: buildOptionNotes(options, enLookup, ''),
  };
}

function makeWritingQuestion(
  word: VocabRpgWord,
  pool: readonly VocabRpgWord[],
  number: number,
  sectionIndex: number,
  seed: string,
): JlptMockQuestion {
  const distractors = generateKanjiWritingDistractors(word, pool, `${seed}:w:${word.id}`);
  const options = deterministicShuffle([word.word, ...distractors], `${seed}:wopt:${word.id}`);
  const ja = (word.example?.ja ?? word.word).replace(word.word, `<u>${word.reading}</u>`);
  const zhLookup: Record<string, string> = { [word.word]: `正解：${wordNoteZh(word)}` };
  const enLookup: Record<string, string> = { [word.word]: `Correct: ${wordNoteEn(word)}` };
  for (const d of distractors) {
    const match = pool.find((w) => w.word === d);
    zhLookup[d] = match ? `干擾項：${wordNoteZh(match)}` : `干擾表記「${d}」（形近／同音字組合）`;
    enLookup[d] = match ? `Distractor: ${wordNoteEn(match)}` : `Orthographic distractor "${d}".`;
  }
  return {
    id: `mock-${sectionIndex}-${number}-${word.id}`,
    number,
    sectionIndex,
    kind: 'kanji_writing',
    wordId: word.id,
    targetWord: word.word,
    targetReading: word.reading,
    promptJa: ja,
    options,
    answer: word.word,
    answerIndex: options.indexOf(word.word),
    sentenceZh: word.example?.zh ?? wordNoteZh(word),
    sentenceEn: word.example?.en ?? wordNoteEn(word),
    optionNotesZh: buildOptionNotes(options, zhLookup, ''),
    optionNotesEn: buildOptionNotes(options, enLookup, ''),
  };
}

function makeClozeQuestion(
  word: VocabRpgWord,
  pool: readonly VocabRpgWord[],
  number: number,
  sectionIndex: number,
  seed: string,
): JlptMockQuestion {
  const distractorWords = generateContextClozeDistractors(word, pool, `${seed}:c:${word.id}`);
  const options = deterministicShuffle(
    [word.word, ...distractorWords.map((w) => w.word)],
    `${seed}:copt:${word.id}`,
  );
  const masked = maskTargetWord(word.example?.ja, word.word) ?? `（　　）`;
  const zhLookup: Record<string, string> = { [word.word]: `正解：${wordNoteZh(word)}` };
  const enLookup: Record<string, string> = { [word.word]: `Correct: ${wordNoteEn(word)}` };
  for (const d of distractorWords) {
    zhLookup[d.word] = `干擾項：${wordNoteZh(d)}`;
    enLookup[d.word] = `Distractor: ${wordNoteEn(d)}`;
  }
  return {
    id: `mock-${sectionIndex}-${number}-${word.id}`,
    number,
    sectionIndex,
    kind: 'context_cloze',
    wordId: word.id,
    targetWord: word.word,
    targetReading: word.reading,
    promptJa: masked,
    options,
    answer: word.word,
    answerIndex: options.indexOf(word.word),
    sentenceZh: word.example?.zh ?? wordNoteZh(word),
    sentenceEn: word.example?.en ?? wordNoteEn(word),
    optionNotesZh: buildOptionNotes(options, zhLookup, ''),
    optionNotesEn: buildOptionNotes(options, enLookup, ''),
  };
}

export interface GenerateJlptMockExamInput {
  level: JlptMockLevel;
  timed?: boolean;
  seed?: string;
}

/** 依級別生成完全對齊新制 JLPT 官方結構的模擬試卷。 */
export function generateJlptMockExam({
  level,
  timed = false,
  seed = 'jlpt-mock-default',
}: GenerateJlptMockExamInput): JlptMockExam {
  const sections = JLPT_MOCK_BLUEPRINTS[level].map((s) => ({ ...s }));
  const pool = vocabPoolFor(level);
  const kanjiExampleWords = deterministicShuffle(
    pool.filter((w) => HAN.test(w.word) && w.reading !== w.word && Boolean(w.example?.ja?.includes(w.word))),
    `${seed}:pool`,
  );
  const usedWordIds = new Set<string>();
  const pickUnusedWords = (count: number) => {
    const picked = kanjiExampleWords.filter((w) => !usedWordIds.has(w.id)).slice(0, count);
    picked.forEach((w) => usedWordIds.add(w.id));
    if (picked.length < count) {
      for (const w of kanjiExampleWords) {
        if (!picked.some((p) => p.id === w.id)) picked.push(w);
        if (picked.length >= count) break;
      }
    }
    return picked;
  };

  const questions: JlptMockQuestion[] = [];
  let qNum = 1;

  for (const sec of sections) {
    if (sec.kind === 'kanji_reading') {
      pickUnusedWords(sec.count).forEach((w) => questions.push(makeReadingQuestion(w, pool, qNum++, sec.index, seed)));
    } else if (sec.kind === 'kanji_writing') {
      pickUnusedWords(sec.count).forEach((w) => questions.push(makeWritingQuestion(w, pool, qNum++, sec.index, seed)));
    } else if (sec.kind === 'context_cloze') {
      pickUnusedWords(sec.count).forEach((w) => questions.push(makeClozeQuestion(w, pool, qNum++, sec.index, seed)));
    } else if (sec.kind === 'word_formation') {
      const items = deterministicShuffle(JLPT_MOCK_AFFIX_ITEMS, `${seed}:affix`).slice(0, sec.count);
      for (const item of items) {
        const options = deterministicShuffle([item.answer, ...item.distractors], `${seed}:aopt:${item.id}`);
        questions.push({
          id: `mock-${sec.index}-${qNum}-${item.id}`,
          number: qNum++,
          sectionIndex: sec.index,
          kind: 'word_formation',
          wordId: item.wordId,
          targetWord: item.targetWord,
          targetReading: item.reading,
          promptJa: item.sentence,
          options,
          answer: item.answer,
          answerIndex: options.indexOf(item.answer),
          sentenceZh: item.sentenceZh,
          sentenceEn: item.sentenceEn,
          optionNotesZh: item.optionNotesZh,
          optionNotesEn: item.optionNotesEn,
        });
      }
    } else if (sec.kind === 'synonym') {
      const items = deterministicShuffle(
        synonymPoolFor(level),
        `${seed}:syn`,
      ).slice(0, sec.count);
      for (const item of items) {
        const options = deterministicShuffle([item.answer, ...item.distractors], `${seed}:sopt:${item.id}`);
        questions.push({
          id: `mock-${sec.index}-${qNum}-${item.id}`,
          number: qNum++,
          sectionIndex: sec.index,
          kind: 'synonym',
          wordId: item.wordId,
          targetWord: item.targetWord,
          promptJa: underlineWord(item.sentence, item.targetWord),
          options,
          answer: item.answer,
          answerIndex: options.indexOf(item.answer),
          sentenceZh: item.sentenceZh,
          sentenceEn: item.sentenceEn,
          optionNotesZh: item.optionNotesZh,
          optionNotesEn: item.optionNotesEn,
        });
      }
    } else if (sec.kind === 'usage') {
      const items = deterministicShuffle(usagePoolFor(level), `${seed}:use`).slice(0, sec.count);
      for (const item of items) {
        const options = deterministicShuffle(
          [item.correctSentence, ...item.wrongSentences],
          `${seed}:uopt:${item.id}`,
        );
        questions.push({
          id: `mock-${sec.index}-${qNum}-${item.id}`,
          number: qNum++,
          sectionIndex: sec.index,
          kind: 'usage',
          wordId: item.wordId,
          targetWord: item.targetWord,
          targetReading: item.reading,
          promptJa: `${item.targetWord}（${item.reading}）`,
          options,
          answer: item.correctSentence,
          answerIndex: options.indexOf(item.correctSentence),
          sentenceZh: `${item.meaningZh}｜例：${item.sentenceZh}`,
          sentenceEn: `${item.meaningEn} | Ex: ${item.sentenceEn}`,
          optionNotesZh: item.optionNotesZh,
          optionNotesEn: item.optionNotesEn,
        });
      }
    }
  }

  return {
    id: `${level}-${seed}`,
    level,
    timed,
    timeLimitSec: JLPT_MOCK_TIME_LIMIT_SEC,
    sections,
    questions,
  };
}

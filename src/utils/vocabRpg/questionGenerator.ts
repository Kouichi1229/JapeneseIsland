/**
 * 出題器：把題庫轉成可以開打的題目陣列（選字義／選讀音／例句填空／Boss 逆向選字）。
 *
 * 全部為純函式，同一組輸入與 seed 會產生完全相同的題目與選項順序，
 * 方便單元測試與「同一關卡重打時題序一致」的體驗。
 */
import { distractorCandidates } from '../../data/vocabRpg/kanjiDistractors';
import type { VocabRpgWord } from '../../data/vocabRpg/types';
import { deterministicShuffle } from '../../features/quiz/engine/optionShuffler';
import { OPTION_COUNT } from './constants';
import type {
  VocabRpgLocaleCode,
  VocabRpgStageDef,
  VocabQuestion,
  VocabQuestionKind,
} from './types';

export const STAGE_KIND_ROTATION: VocabQuestionKind[] = ['meaning', 'reading', 'example'];

export function meaningText(word: VocabRpgWord, locale: VocabRpgLocaleCode): string {
  return locale === 'en' ? word.meaning.en : word.meaning.zh ?? word.meaning.en;
}

function leaksAnswer(text: string, word: string): boolean {
  return text.includes(word);
}

/**
 * Boss 逆向題幹：顯示釋義而非答案本身。
 * 繁中釋義若直接包含答案的日文表記（例如「雨」的釋義就是「雨」），
 * 改用英文釋義，避免把正解直接印在題目上。
 */
export function bossPromptText(word: VocabRpgWord, locale: VocabRpgLocaleCode): string {
  const zh = word.meaning.zh;
  if (locale === 'zh' && zh && !leaksAnswer(zh, word.word)) return zh;
  return word.meaning.en;
}

export function blankSentence(word: VocabRpgWord): string | null {
  const ja = word.example?.ja;
  if (!ja || !ja.includes(word.word)) return null;
  return ja.replace(word.word, '（　）');
}

function optionTextFor(word: VocabRpgWord, kind: VocabQuestionKind, locale: VocabRpgLocaleCode): string {
  switch (kind) {
    case 'meaning':
      return meaningText(word, locale);
    case 'reading':
      return word.reading;
    case 'example':
    case 'boss_reverse':
    default:
      return word.word;
  }
}

/** 依題型挑選三個不重複的誘答，並保留正確答案。 */
export function buildOptions(
  word: VocabRpgWord,
  kind: VocabQuestionKind,
  pool: readonly VocabRpgWord[],
  locale: VocabRpgLocaleCode,
): { options: string[]; answer: string } {
  const answer = optionTextFor(word, kind, locale);
  const picked: string[] = [];
  for (const candidate of distractorCandidates(word, pool)) {
    const text = optionTextFor(candidate, kind, locale);
    if (text === answer || picked.includes(text)) continue;
    picked.push(text);
    if (picked.length >= OPTION_COUNT - 1) break;
  }
  return { options: [answer, ...picked], answer };
}

function pickKind(
  stage: VocabRpgStageDef,
  index: number,
  word: VocabRpgWord,
  override?: VocabQuestionKind[],
): VocabQuestionKind {
  if (stage.kind === 'boss') return 'boss_reverse';
  const rotation = override ?? STAGE_KIND_ROTATION;
  const kind = rotation[(index + stage.index) % rotation.length];
  if (kind === 'example' && !blankSentence(word)) return 'meaning';
  return kind;
}

export interface GenerateQuestionsInput {
  stage: VocabRpgStageDef;
  /** 章節完整題庫（誘答來源）。 */
  pool: readonly VocabRpgWord[];
  /** 本關要考的單字（一般關卡為 10 詞，複習戰為錯題）。 */
  targetWords: readonly VocabRpgWord[];
  locale: VocabRpgLocaleCode;
  seed?: string;
  kindOverride?: VocabQuestionKind[];
}

/**
 * 決定這一關要依序考哪些單字。
 * Boss 戰優先抽「有同音詞」的單字，確保逆向選字一定會出現同音陷阱；
 * 其他關卡照錯題／關卡順序循環。
 */
export function buildWordSequence(
  stage: VocabRpgStageDef,
  targetWords: readonly VocabRpgWord[],
  seed: string,
): VocabRpgWord[] {
  if (targetWords.length === 0) return [];
  let ordered: VocabRpgWord[];
  if (stage.kind === 'boss') {
    const homophoneBearing = targetWords.filter((word) => (
      targetWords.some((other) => other.id !== word.id && other.reading === word.reading)
    ));
    const bearingIds = new Set(homophoneBearing.map((word) => word.id));
    const rest = targetWords.filter((word) => !bearingIds.has(word.id));
    ordered = [
      ...deterministicShuffle(homophoneBearing, `${seed}:homophone`),
      ...deterministicShuffle(rest, `${seed}:rest`),
    ];
  } else {
    ordered = [...targetWords];
  }
  return Array.from({ length: stage.questionCount }, (_, index) => ordered[index % ordered.length]);
}

export function generateQuestions({
  stage,
  pool,
  targetWords,
  locale,
  seed = stage.id,
  kindOverride,
}: GenerateQuestionsInput): VocabQuestion[] {
  if (targetWords.length === 0) return [];
  const sequence = buildWordSequence(stage, targetWords, seed);
  return sequence.map((word, index) => {
    const kind = pickKind(stage, index, word, kindOverride);
    const { options, answer } = buildOptions(word, kind, pool, locale);
    const shuffled = deterministicShuffle(options, `${seed}:${index}:${word.id}`);
    const sentence = kind === 'example' ? blankSentence(word) ?? undefined : undefined;
    const prompt = kind === 'boss_reverse'
      ? bossPromptText(word, locale)
      : kind === 'example'
        ? sentence ?? word.word
        : word.word;
    return {
      id: `${stage.id}-q${index + 1}`,
      kind,
      wordId: word.id,
      prompt,
      promptSub: kind === 'example' ? word.example?.[locale] : undefined,
      sentence,
      options: shuffled,
      answer,
      answerIndex: shuffled.indexOf(answer),
      timeLimitMs: stage.timeLimitMs,
    } satisfies VocabQuestion;
  });
}

/** 複習戰：錯題單字、混合題型。 */
export function generateReviewQuestions(
  stage: VocabRpgStageDef,
  pool: readonly VocabRpgWord[],
  wrongWords: readonly VocabRpgWord[],
  locale: VocabRpgLocaleCode,
): VocabQuestion[] {
  return generateQuestions({ stage, pool, targetWords: wrongWords, locale, seed: `${stage.id}:review` });
}

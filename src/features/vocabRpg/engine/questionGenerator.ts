/**
 * 出題器：把題庫轉成純日語題目（漢字→假名、假名→漢字、日語例句填空）。
 *
 * 題幹與選項一律是日語；繁中／英文釋義只透過 `meaningText()` 提供給答錯後的解析抽屜。
 * 假名→漢字題不再直接顯示中文直譯，改以「目標單字挖空的日文例句」當語境線索；
 * 沒有例句時才退回詞性標籤。
 * 全部為純函式，同一組輸入與 seed 會產生完全相同的題目與選項順序。
 */
import { distractorCandidates } from '../../../data/vocabRpg/kanjiDistractors';
import { semanticCategoryOf } from '../../../data/vocabRpg/semanticCategories';
import type { VocabRpgWord } from '../../../data/vocabRpg/types';
import { deterministicShuffle } from '../../quiz/engine/optionShuffler';
import { OPTION_COUNT } from '../../../data/vocabRpg/constants';
import type {
  VocabRpgLocaleCode,
  VocabRpgStageDef,
  VocabQuestion,
  VocabQuestionKind,
} from '../types';
import { maskTargetWord, partOfSpeechOf } from './wordHints';

export const STAGE_KIND_ROTATION: VocabQuestionKind[] = ['reading', 'example'];
export const ADVANCED_KIND_ROTATION: VocabQuestionKind[] = ['reading', 'example', 'kanji_reverse'];

/** 第 4 關起加入「假名→漢字」進階題。 */
export const ADVANCED_STAGE_INDEX = 4;

const HAN = /[\u3400-\u9fff]/;

export function meaningText(word: VocabRpgWord, locale: VocabRpgLocaleCode): string {
  return locale === 'en' ? word.meaning.en : word.meaning.zh ?? word.meaning.en;
}

/** 提示與正解共用同一個日文表記（如「文化」→ 提示：文化）會直接破梗。 */
function clueRevealsAnswer(word: VocabRpgWord, clue: string): boolean {
  return clue === word.word || clue.includes(word.word);
}

/**
 * 例句填空的語意提示：中日同形詞（如「文化」）的釋義就是答案本身，
 * 顯示出來等於直接送分，因此回傳 undefined 隱藏提示膠囊；
 * 非同形詞（如「今日」→ 今天）維持顯示，協助辨識唯一正解。
 */
export function exampleClue(word: VocabRpgWord, locale: VocabRpgLocaleCode): string | undefined {
  const clue = meaningText(word, locale);
  return clueRevealsAnswer(word, clue) ? undefined : clue;
}

/** 例句填空：完整日語句子挖空，選項填入日語單字。 */
export function blankSentence(word: VocabRpgWord): string | null {
  return maskTargetWord(word.example?.ja, word.word);
}

/** 解析卡片用的例句翻譯，缺該語系時退回另一語系。 */
export function exampleTranslationText(word: VocabRpgWord, locale: VocabRpgLocaleCode): string | undefined {
  return locale === 'en'
    ? word.example?.en ?? word.example?.zh
    : word.example?.zh ?? word.example?.en;
}

/** 該詞是否能出「漢字→假名」題（表記必須含漢字）。 */
export function supportsReading(word: VocabRpgWord): boolean {
  return HAN.test(word.word) && word.reading !== word.word;
}

/** 該詞是否能出「假名→漢字」題（答案必須是漢字表記）。 */
export function supportsKanji(word: VocabRpgWord): boolean {
  return HAN.test(word.word);
}

function optionTextFor(word: VocabRpgWord, kind: VocabQuestionKind): string {
  return kind === 'reading' ? word.reading : word.word;
}

function stableOffset(seed: string, length: number): number {
  let hash = 0;
  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash * 31 + seed.charCodeAt(index)) % 1000003;
  }
  return hash % length;
}

function rotated<T>(list: readonly T[], seed: string): T[] {
  if (list.length === 0) return [];
  const offset = stableOffset(seed, list.length);
  return [...list.slice(offset), ...list.slice(0, offset)];
}

/**
 * 例句填空專用誘答：只取不同語意類別的單字（時間詞題目絕不混入其他時間詞），
 * 讓錯誤選項放進句子裡明顯不合邏輯，全場只剩提示膠囊指向的唯一正解。
 */
export function exampleDistractorCandidates(
  word: VocabRpgWord,
  pool: readonly VocabRpgWord[],
): VocabRpgWord[] {
  const answerCategory = semanticCategoryOf(word);
  const others = pool.filter((candidate) => candidate.id !== word.id);
  const crossCategory = others.filter((candidate) => semanticCategoryOf(candidate) !== answerCategory);
  if (crossCategory.length >= OPTION_COUNT - 1) return rotated(crossCategory, word.id);
  const sameCategory = others.filter((candidate) => !crossCategory.includes(candidate));
  return rotated([...crossCategory, ...sameCategory], word.id);
}

/**
 * 假名→漢字題的同音異義雙胞胎（如 かわ → 河／川 英文釋義都是 river）無法用提示區隔，
 * 必須排除，否則會出現兩個正解；比對中英釋義可確保切換語系後選項完全一致。
 */
function isAmbiguousTwin(candidate: VocabRpgWord, word: VocabRpgWord, kind: VocabQuestionKind) {
  if (kind !== 'kanji_reverse' || candidate.reading !== word.reading) return false;
  return meaningText(candidate, 'zh') === meaningText(word, 'zh')
    || candidate.meaning.en === word.meaning.en;
}

/** 依題型挑選三個不重複的誘答，並保留正確答案。 */
export function buildOptions(
  word: VocabRpgWord,
  kind: VocabQuestionKind,
  pool: readonly VocabRpgWord[],
): { options: string[]; answer: string } {
  const answer = optionTextFor(word, kind);
  const candidates = kind === 'example'
    ? exampleDistractorCandidates(word, pool)
    : distractorCandidates(word, pool);
  const picked: string[] = [];
  for (const candidate of candidates) {
    const text = optionTextFor(candidate, kind);
    if (text === answer || picked.includes(text) || isAmbiguousTwin(candidate, word, kind)) continue;
    picked.push(text);
    if (picked.length >= OPTION_COUNT - 1) break;
  }
  return { options: [answer, ...picked], answer };
}

function fallbackKind(word: VocabRpgWord): VocabQuestionKind {
  if (supportsReading(word)) return 'reading';
  if (blankSentence(word)) return 'example';
  return 'kanji_reverse';
}

function pickKind(
  stage: VocabRpgStageDef,
  index: number,
  word: VocabRpgWord,
  override?: VocabQuestionKind[],
): VocabQuestionKind {
  if (stage.kind === 'boss') return supportsKanji(word) ? 'kanji_reverse' : fallbackKind(word);
  const rotation = override ?? (stage.index >= ADVANCED_STAGE_INDEX ? ADVANCED_KIND_ROTATION : STAGE_KIND_ROTATION);
  const kind = rotation[(index + stage.index) % rotation.length];
  if (kind === 'example' && !blankSentence(word)) return fallbackKind(word);
  if (kind === 'reading' && !supportsReading(word)) return fallbackKind(word);
  if (kind === 'kanji_reverse' && !supportsKanji(word)) return fallbackKind(word);
  return kind;
}

export interface GenerateQuestionsInput {
  stage: VocabRpgStageDef;
  /** 章節完整題庫（誘答來源）。 */
  pool: readonly VocabRpgWord[];
  /** 本關要考的單字（一般關卡為 10 詞，複習戰為錯題）。 */
  targetWords: readonly VocabRpgWord[];
  /** 僅用於解析抽屜的釋義語系，不影響題幹與選項。 */
  locale: VocabRpgLocaleCode;
  seed?: string;
  kindOverride?: VocabQuestionKind[];
}

/**
 * 決定這一關要依序考哪些單字。
 * Boss 戰優先抽「有同音詞」且「有漢字表記」的單字，確保逆向選字一定會出現同音陷阱；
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
    const kanjiWords = targetWords.filter((word) => supportsKanji(word));
    const homophoneBearing = kanjiWords.filter((word) => (
      kanjiWords.some((other) => other.id !== word.id && other.reading === word.reading)
    ));
    const bearingIds = new Set(homophoneBearing.map((word) => word.id));
    const rest = kanjiWords.filter((word) => !bearingIds.has(word.id));
    ordered = [
      ...deterministicShuffle(homophoneBearing, `${seed}:homophone`),
      ...deterministicShuffle(rest, `${seed}:rest`),
    ];
  } else {
    ordered = [...targetWords];
  }
  if (ordered.length === 0) return [];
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
  if (sequence.length === 0) return [];
  return sequence.map((word, index) => {
    const kind = pickKind(stage, index, word, kindOverride);
    const { options, answer } = buildOptions(word, kind, pool);
    const shuffled = deterministicShuffle(options, `${seed}:${index}:${word.id}`);
    const sentence = kind === 'example' ? blankSentence(word) ?? undefined : undefined;
    // 假名→漢字題的線索是「目標單字已挖空的例句」：中文直譯會讓中文母語者
    // 直接對照漢字秒選，因此預設不顯示；沒有例句才退回詞性標籤。
    const contextSentence = kind === 'kanji_reverse' ? blankSentence(word) ?? undefined : undefined;
    const pos = kind === 'kanji_reverse' && !contextSentence ? partOfSpeechOf(word) : undefined;
    const prompt = kind === 'example'
      ? sentence ?? word.word
      : kind === 'kanji_reverse'
        ? word.reading
        : word.word;
    // 例句填空題保留語意提示（同形詞會破梗時隱藏）；逆向選字題一律不給釋義。
    const clue = kind === 'example' ? exampleClue(word, locale) : undefined;
    return {
      id: `${stage.id}-q${index + 1}`,
      kind,
      wordId: word.id,
      prompt,
      sentence,
      contextSentence,
      pos,
      clue,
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

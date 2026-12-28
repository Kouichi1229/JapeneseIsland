/**
 * 出題器：把題庫轉成純日語題目（漢字→假名、假名→漢字、日語例句填空）。
 *
 * 作答前一律不提供中文直譯提示；題幹與選項都是日語，釋義只出現在答題後的解析抽屜。
 * 假名→漢字題以「不殘留正解漢字的挖空例句」當語境線索，無例句才退回詞性標籤；
 * 例句填空題靠 `exampleDistractors` 的詞性＋語意雙軸過濾，確保沒有第二個選項填得通。
 * 全部為純函式，同一組輸入與 seed 會產生完全相同的題目與選項順序。
 */
import { distractorCandidates } from '../../../data/vocabRpg/kanjiDistractors';
import type { VocabRpgWord } from '../../../data/vocabRpg/types';
import { deterministicShuffle } from '../../quiz/engine/optionShuffler';
import { OPTION_COUNT } from '../../../data/vocabRpg/constants';
import type {
  VocabRpgLocaleCode,
  VocabRpgStageDef,
  VocabQuestion,
  VocabQuestionKind,
} from '../types';
import { maskTargetWord, contextBlankSentence, partOfSpeechOf } from './wordHints';
import { pickExampleDistractors } from './exampleDistractors';

export { exampleDistractorCandidates, pickExampleDistractors } from './exampleDistractors';

export const STAGE_KIND_ROTATION: VocabQuestionKind[] = ['reading', 'example'];
export const ADVANCED_KIND_ROTATION: VocabQuestionKind[] = ['reading', 'example', 'kanji_reverse'];

/** 第 4 關起加入「假名→漢字」進階題。 */
export const ADVANCED_STAGE_INDEX = 4;

const HAN = /[\u3400-\u9fff]/;

export function meaningText(word: VocabRpgWord, locale: VocabRpgLocaleCode): string {
  return locale === 'en' ? word.meaning.en : word.meaning.zh ?? word.meaning.en;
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
  if (kind === 'example') {
    const picked = pickExampleDistractors(word, pool).map((candidate) => candidate.word);
    return { options: [answer, ...picked], answer };
  }
  const candidates = distractorCandidates(word, pool);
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
 * 目標單字先以 seed 洗牌，同一關重打才不會永遠照題庫原始順序出題；
 * 洗牌只重排「已經挑好」的目標單字（複習戰仍只考錯題，錯題優先的規則不變）。
 * Boss 戰另外把「有同音詞」且「有漢字表記」的單字拉到最前面，確保逆向選字一定出現同音陷阱。
 */
export function buildWordSequence(
  stage: VocabRpgStageDef,
  targetWords: readonly VocabRpgWord[],
  seed: string,
): VocabRpgWord[] {
  if (targetWords.length === 0) return [];
  const shuffled = deterministicShuffle(targetWords, `${seed}:words`);
  let ordered: VocabRpgWord[];
  if (stage.kind === 'boss') {
    const kanjiWords = shuffled.filter((word) => supportsKanji(word));
    // 同音雙胞胎（如 川／河 釋義相同）會被 buildOptions 排除，無法當陷阱，
    // 這種詞只能排到後面，才不會佔掉 Boss 前幾題卻做不出同音誘答。
    const hasUsableTwin = (word: VocabRpgWord) => kanjiWords.some((other) => (
      other.id !== word.id
      && other.reading === word.reading
      && !isAmbiguousTwin(other, word, 'kanji_reverse')
    ));
    const trapBearing = kanjiWords.filter(hasUsableTwin);
    const trapIds = new Set(trapBearing.map((word) => word.id));
    const rest = kanjiWords.filter((word) => !trapIds.has(word.id));
    ordered = [
      ...deterministicShuffle(trapBearing, `${seed}:homophone`),
      ...deterministicShuffle(rest, `${seed}:rest`),
    ];
  } else {
    ordered = shuffled;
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
    // 假名→漢字題只給「不殘留正解漢字」的挖空例句；任何中文直譯都不顯示。
    const contextSentence = kind === 'kanji_reverse' ? contextBlankSentence(word) ?? undefined : undefined;
    const pos = kind === 'kanji_reverse' && !contextSentence ? partOfSpeechOf(word) : undefined;
    const prompt = kind === 'example'
      ? sentence ?? word.word
      : kind === 'kanji_reverse'
        ? word.reading
        : word.word;
    return {
      id: `${stage.id}-q${index + 1}`,
      kind,
      wordId: word.id,
      prompt,
      sentence,
      contextSentence,
      pos,
      options: shuffled,
      answer,
      answerIndex: shuffled.indexOf(answer),
      timeLimitMs: stage.timeLimitMs,
    } satisfies VocabQuestion;
  });
}

/** 複習戰：錯題單字、混合題型；種子可覆寫，讓同一批錯題重刷時順序也會變。 */
export function generateReviewQuestions(
  stage: VocabRpgStageDef,
  pool: readonly VocabRpgWord[],
  wrongWords: readonly VocabRpgWord[],
  locale: VocabRpgLocaleCode,
  seed = `${stage.id}:review`,
): VocabQuestion[] {
  return generateQuestions({ stage, pool, targetWords: wrongWords, locale, seed });
}

/**
 * 同音字辨析題的輔助線索：例句挖空遮罩與詞性標籤。
 *
 * 題幹不再直接給中文直譯（中文母語者會對照漢字秒選），改成
 * 「目標單字挖空的日文例句」讓玩家從語境判斷；沒有例句時退回詞性標籤。
 * 全部為純函式。
 */
import type { VocabRpgWord } from '../../../data/vocabRpg/types';
import type { VocabWordPos } from '../types';

/** 題目例句的挖空符號，與既有例句填空題一致。 */
export const BLANK_MARK = '（　）';

/**
 * 把句子中的目標單字全部挖空。
 * 只要殘留任何一處目標漢字，同音字題就等於直接送分，因此這裡置換所有出現位置；
 * 句子缺少該單字（或沒有例句）時回傳 null，由上層改用其他線索。
 */
export function maskTargetWord(sentence: string | undefined, word: string): string | null {
  if (!sentence || !word || !sentence.includes(word)) return null;
  return sentence.split(word).join(BLANK_MARK);
}

const HAN_CHAR = /[\u3400-\u9fff]/;

/**
 * 挖空後仍殘留正解漢字，代表例句裡的另一個詞（如「大学の学生」中的「大学」）
 * 已經把答案的第一個字送出去了；這種線索必須丟棄，改用詞性標籤。
 */
export function blankedSentenceLeaksAnswer(masked: string, word: string): boolean {
  const kanji = [...word].filter((char) => HAN_CHAR.test(char));
  return kanji.some((char) => masked.includes(char));
}

/** 同音字辨析題的語境例句：挖空且保證不殘留任何正解漢字。 */
export function contextBlankSentence(word: VocabRpgWord): string | null {
  const masked = maskTargetWord(word.example?.ja, word.word);
  if (!masked || blankedSentenceLeaksAnswer(masked, word.word)) return null;
  return masked;
}

const INTRANSITIVE = /\bintransitive\b/i;
const TRANSITIVE = /\btransitive\b/i;
const ADVERB = /\badverb\b/i;
const NA_ADJECTIVE = /na-adjective|adjectival noun/i;
const I_ADJECTIVE = /i-adjective|\badjective\b/i;
const NOUN = /\bnoun\b/i;
const TO_INFINITIVE = /^to\s/i;

/**
 * 題庫沒有詞性欄位，這裡用英文釋義的標記（transitive／adjective…）與表記尾端推測，
 * 僅作為「沒有例句」時的輔助標籤；判斷不出來時一律回傳名詞。
 */
export function partOfSpeechOf(word: VocabRpgWord): VocabWordPos {
  const en = word.meaning.en;
  if (INTRANSITIVE.test(en)) return 'intransitive_verb';
  if (TRANSITIVE.test(en)) return 'transitive_verb';
  if (ADVERB.test(en)) return 'adverb';
  if (NA_ADJECTIVE.test(en)) return 'na_adjective';
  if (I_ADJECTIVE.test(en)) return 'i_adjective';
  if (NOUN.test(en)) return 'noun';
  if (TO_INFINITIVE.test(en)) return 'verb';
  if (word.reading.endsWith('する')) return 'verb';
  if (word.word.endsWith('い') && word.reading.endsWith('い')) return 'i_adjective';
  return 'noun';
}

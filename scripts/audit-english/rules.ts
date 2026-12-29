/**
 * English-mode DOM audit: pure text-classification rules.
 *
 * The audit keeps Japanese learning content on screen by design, so a bare Han
 * character is not automatically a residue. Text counts as intentional when it
 * is Japanese learning material (kana present, or an element explicitly marked
 * as Japanese) or one of the decorative hanko glyphs (朱／印).
 */

/** CJK unified ideographs (incl. extension A and compatibility ideographs). */
export const HAN_PATTERN = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/;
/** Hiragana, katakana and half-width katakana. */
export const KANA_PATTERN = /[\u3040-\u30ff\u31f0-\u31ff\uff66-\uff9f]/;

/** Hanko / seal decorations that stay in kanji in English mode. */
export const DECORATIVE_JAPANESE_LABELS: readonly string[] = ['朱', '印', '朱印', '型'];

export type TextClassification = 'clean' | 'japanese' | 'decorative' | 'residual';

export interface TextClassificationContext {
  /** Nearest ancestor is marked `lang="ja"`, `data-japanese` or `.font-jp`. */
  japaneseAncestor?: boolean;
  /** Extra confirmed-decorative labels supplied on the command line. */
  extraAllowlist?: ReadonlySet<string>;
}

export function normalizeAuditText(value: string): string {
  return value.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
}

/** Strip wrapping punctuation so `（朱）` still matches the 朱 seal. */
export function decorativeCore(value: string): string {
  return value.replace(/[\s\u3000・、。，．,.：:;；!！?？'"“”‘’()（）「」『』【】〔〕〈〉《》…\-—_/]/g, '');
}

/**
 * Latin-dominant copy may quote a Japanese grammar term, e.g.
 * `What is ... of “五段動詞”?`. When the only Han characters sit inside
 * quotes, treat the term as Japanese learning content rather than residue.
 */
export function isQuotedJapanese(value: string): boolean {
  const latin = (value.match(/[A-Za-z]/g) ?? []).length;
  const han = (value.match(/[\u3400-\u4dbf\u4e00-\u9fff]/g) ?? []).length;
  if (latin === 0 || han === 0 || latin < han) return false;
  return !HAN_PATTERN.test(value.replace(/[“「『][^”」』]*[”」』]/g, ''));
}

function isDecorative(text: string, extraAllowlist?: ReadonlySet<string>): boolean {
  if (DECORATIVE_JAPANESE_LABELS.includes(text)) return true;
  if (extraAllowlist?.has(text)) return true;
  const core = decorativeCore(text);
  if (core !== text && (DECORATIVE_JAPANESE_LABELS.includes(core) || extraAllowlist?.has(core))) {
    return true;
  }
  return false;
}

export function classifyAuditText(
  value: string,
  context: TextClassificationContext = {},
): TextClassification {
  const text = normalizeAuditText(value);
  if (!text || !HAN_PATTERN.test(text)) return 'clean';
  if (KANA_PATTERN.test(text)) return 'japanese';
  if (context.japaneseAncestor) return 'japanese';
  if (isQuotedJapanese(text)) return 'japanese';
  if (isDecorative(text, context.extraAllowlist)) return 'decorative';
  return 'residual';
}

/**
 * Classify a raw sample and return the residual entry when Han characters were
 * left untranslated (without kana) outside a Japanese-content element.
 */
export function residualText(
  value: string,
  context: TextClassificationContext = {},
): string | null {
  if (classifyAuditText(value, context) !== 'residual') return null;
  const text = normalizeAuditText(value);
  return text.length > 0 ? text : null;
}

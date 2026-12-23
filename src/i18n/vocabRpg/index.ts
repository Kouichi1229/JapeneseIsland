import type { TranslationVars } from '../types';
import { vocabRpgEn } from './en';
import { vocabRpgZh } from './zh';

export { vocabRpgEn, vocabRpgZh };

export type VocabRpgTextKey = keyof typeof vocabRpgZh;

/** 所有需要翻譯的鍵（測試用來檢查 zh／en 對齊）。 */
export const VOCAB_RPG_TEXT_KEYS = Object.keys(vocabRpgZh) as VocabRpgTextKey[];

const HAN = /[\u3400-\u9fff]/;

function interpolate(template: string, vars?: TranslationVars): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (whole, name: string) => (
    Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : whole
  ));
}

/**
 * 單字冒險島文案查詢。`en` 缺少鍵值時回退中文，確保介面不會顯示原始鍵名；
 * 單元測試會驗證 en 字典鍵值齊全且不含中文。
 */
export type VocabRpgTextLocale = 'zh' | 'en';

export function vocabRpgT(locale: VocabRpgTextLocale, key: VocabRpgTextKey | string, vars?: TranslationVars): string {
  const table = locale === 'en' ? vocabRpgEn : vocabRpgZh;
  const value = table[key] ?? vocabRpgZh[key] ?? key;
  return interpolate(value, vars);
}

/** 英文字典中夾帶中文的鍵值（應永遠為空）。 */
export function chineseResidueKeys(): string[] {
  return Object.keys(vocabRpgEn).filter((key) => HAN.test(vocabRpgEn[key]));
}

/** 中文有、英文缺少的鍵值（用於補翻譯清單）。 */
export function missingEnglishKeys(): string[] {
  return Object.keys(vocabRpgZh).filter((key) => !(key in vocabRpgEn));
}

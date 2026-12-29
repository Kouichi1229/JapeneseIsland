import type { ActiveLocale } from './types';
import { kanaMnemonicsEn } from './content/kanaMnemonics.en';

export function kanaMnemonicText(
  locale: ActiveLocale,
  hiragana: string,
  script: 'hiragana' | 'katakana',
  fallback: string,
): string {
  return locale === 'en' ? kanaMnemonicsEn[hiragana]?.[script] ?? fallback : fallback;
}

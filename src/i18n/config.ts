import type { ActiveLocale, Locale } from './types';

export const DEFAULT_LOCALE: ActiveLocale = 'zh-TW';

/**
 * New key: existing save keys (jli-progress, jli-character, ...) must not change.
 * Language preference is deliberately isolated from learning progress.
 */
export const LOCALE_STORAGE_KEY = 'jli-locale';
export const LOCALE_QUERY_KEY = 'lang';

export const HTML_LANG: Record<Locale, string> = {
  'zh-TW': 'zh-Hant',
  en: 'en',
  ko: 'ko',
};

export const HREFLANG: Record<Locale, string> = {
  'zh-TW': 'zh-Hant',
  en: 'en',
  ko: 'ko',
};

export const LOCALE_LABELS: Record<Locale, string> = {
  'zh-TW': 'ZH',
  en: 'EN',
  ko: '한국어',
};

export const LOCALE_NAMES: Record<Locale, string> = {
  'zh-TW': 'Traditional Chinese',
  en: 'English',
  ko: 'Korean',
};

export const LOCALE_OG: Record<ActiveLocale, string> = {
  'zh-TW': 'zh_TW',
  en: 'en_US',
};

export { ACTIVE_LOCALES, LOCALES, RESERVED_LOCALES } from './types';

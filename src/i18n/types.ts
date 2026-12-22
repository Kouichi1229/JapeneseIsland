export const LOCALES = ['zh-TW', 'en', 'ko'] as const;
export type Locale = (typeof LOCALES)[number];

/** Locales that are selectable in this release. `ko` is reserved for the next phase. */
export const ACTIVE_LOCALES = ['zh-TW', 'en'] as const;
export type ActiveLocale = (typeof ACTIVE_LOCALES)[number];

export const RESERVED_LOCALES: readonly Locale[] = ['ko'] as const;

export type TranslationVars = Record<string, string | number>;
export type TranslationDictionary = Record<string, string>;

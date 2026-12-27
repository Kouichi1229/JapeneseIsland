import { DEFAULT_LOCALE } from './config';
import { resolveActiveLocale } from './routing';
import type { ActiveLocale } from './types';

/**
 * First-visit language detection (pure, no browser API required).
 *
 * A stored manual choice always wins. Only when the player has never picked a
 * language do we look at the browser languages: any `zh` variant maps to
 * Traditional Chinese, every other language falls back to English.
 */
export function detectLocaleFromLanguages(
  languages: readonly string[] | null | undefined,
): ActiveLocale {
  const entries = (languages ?? []).map((value) => value.trim().toLowerCase()).filter(Boolean);
  if (entries.length === 0) return DEFAULT_LOCALE;
  for (const entry of entries) {
    if (entry === 'zh' || entry.startsWith('zh-')) return 'zh-TW';
  }
  return 'en';
}

export type InitialLocaleSource = 'url' | 'stored' | 'detected';

export interface InitialLocaleInput {
  /** `?lang=` value from the current URL. */
  urlLocale?: string | null;
  /** Raw `jli-locale` value from localStorage. */
  storedLocale?: string | null;
  /** `navigator.languages` / `navigator.language` of the browser. */
  browserLanguages?: readonly string[] | null;
}

export interface InitialLocaleResult {
  locale: ActiveLocale;
  source: InitialLocaleSource;
}

/**
 * Priority: explicit URL locale → saved manual preference → browser detection.
 * Nothing is written back here; persisting stays in the manual switcher.
 */
export function resolveInitialLocale(input: InitialLocaleInput): InitialLocaleResult {
  const fromUrl = resolveActiveLocale(input.urlLocale);
  if (fromUrl) return { locale: fromUrl, source: 'url' };
  const fromStore = resolveActiveLocale(input.storedLocale);
  if (fromStore) return { locale: fromStore, source: 'stored' };
  return { locale: detectLocaleFromLanguages(input.browserLanguages), source: 'detected' };
}

/** Read the browser languages defensively; returns `null` during SSR. */
export function readBrowserLanguages(): readonly string[] | null {
  if (typeof navigator === 'undefined') return null;
  const languages = navigator.languages;
  if (languages && languages.length > 0) return languages;
  return navigator.language ? [navigator.language] : null;
}

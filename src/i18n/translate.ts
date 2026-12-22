import { DEFAULT_LOCALE } from './config';
import { en } from './dictionaries/en';
import { zhTW } from './dictionaries/zh-TW';
import type { ActiveLocale, Locale, TranslationVars } from './types';

const missingKeys = new Set<string>();

/** Keys that were requested in English but are absent from the English dictionary. */
export function getMissingTranslationKeys(): string[] {
  return [...missingKeys].sort();
}

export function resetMissingTranslationKeys(): void {
  missingKeys.clear();
}

export function hasEnglishTranslation(key: string): boolean {
  return Object.prototype.hasOwnProperty.call(en, key);
}

export function interpolate(template: string, vars?: TranslationVars): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (whole, name: string) => (
    Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : whole
  ));
}

/**
 * Resolve a UI string. English falls back to Chinese (never to a raw key) so a
 * missing translation is visible in review but does not break the page.
 */
export function translate(locale: Locale, key: string, vars?: TranslationVars): string {
  if (locale === 'en') {
    const value = en[key];
    if (value === undefined) missingKeys.add(key);
    return interpolate(value ?? zhTW[key] ?? key, vars);
  }
  return interpolate(zhTW[key] ?? key, vars);
}

export function localeOrDefault(locale: string | null | undefined): ActiveLocale {
  return locale === 'en' ? 'en' : DEFAULT_LOCALE;
}

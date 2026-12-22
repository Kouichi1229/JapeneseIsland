import { ACTIVE_LOCALES, DEFAULT_LOCALE, HREFLANG, LOCALE_QUERY_KEY } from './config';
import type { ActiveLocale, Locale } from './types';

export function parseLocale(raw: string | null | undefined): Locale | null {
  if (!raw) return null;
  const value = raw.trim().toLowerCase();
  if (value === 'zh' || value === 'zh-tw' || value === 'zh-hant') return 'zh-TW';
  if (value === 'en' || value === 'en-us' || value === 'en-gb') return 'en';
  if (value === 'ko' || value === 'ko-kr') return 'ko';
  return null;
}

export function resolveActiveLocale(raw: string | null | undefined): ActiveLocale | null {
  const parsed = parseLocale(raw);
  return parsed === 'en' ? 'en' : parsed === 'zh-TW' ? 'zh-TW' : null;
}

export function withLocaleParam(pathname: string, locale: ActiveLocale, search = ''): string {
  const params = new URLSearchParams(search);
  if (locale === DEFAULT_LOCALE) params.delete(LOCALE_QUERY_KEY);
  else params.set(LOCALE_QUERY_KEY, locale);
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}

export function localeFromSearch(search: string): ActiveLocale | null {
  return resolveActiveLocale(new URLSearchParams(search).get(LOCALE_QUERY_KEY));
}

export interface AlternateLink {
  hreflang: string;
  href: string;
}

/**
 * Build hreflang alternates for the current path. `x-default` points to the
 * Chinese source because it is the canonical learning content.
 */
export function buildAlternateLinks(pathname: string, search = ''): AlternateLink[] {
  const links = ACTIVE_LOCALES.map((locale) => ({
    hreflang: HREFLANG[locale],
    href: withLocaleParam(pathname, locale, search),
  }));
  links.push({ hreflang: 'x-default', href: pathname });
  return links;
}

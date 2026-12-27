'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  ACTIVE_LOCALES,
  DEFAULT_LOCALE,
  HTML_LANG,
  LOCALE_QUERY_KEY,
  LOCALE_STORAGE_KEY,
} from './config';
import { resolveInitialLocale, readBrowserLanguages } from './detectLocale';
import { resolveActiveLocale, withLocaleParam } from './routing';
import { translate } from './translate';
import type { ActiveLocale, TranslationVars } from './types';

interface LocaleContextValue {
  locale: ActiveLocale;
  isEnglish: boolean;
  localeReady: boolean;
  setLocale: (locale: ActiveLocale) => void;
  t: (key: string, vars?: TranslationVars) => string;
  activeLocales: readonly ActiveLocale[];
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

function readUrlLocale(): ActiveLocale | null {
  try {
    return resolveActiveLocale(new URLSearchParams(window.location.search).get(LOCALE_QUERY_KEY));
  } catch {
    return null;
  }
}

function readStoredRaw(): string | null {
  try {
    return window.localStorage.getItem(LOCALE_STORAGE_KEY);
  } catch {
    return null;
  }
}

function readUrlRaw(): string | null {
  try {
    return new URLSearchParams(window.location.search).get(LOCALE_QUERY_KEY);
  } catch {
    return null;
  }
}

/** URL → saved manual preference → browser language detection. */
function resolveCurrentLocale(): ActiveLocale {
  return resolveInitialLocale({
    urlLocale: readUrlRaw(),
    storedLocale: readStoredRaw(),
    browserLanguages: readBrowserLanguages(),
  }).locale;
}

function syncUrl(locale: ActiveLocale) {
  try {
    const url = new URL(window.location.href);
    const next = withLocaleParam(url.pathname, locale, url.search);
    const nextUrl = new URL(next, window.location.origin);
    nextUrl.hash = url.hash;
    window.history.replaceState(window.history.state, '', `${nextUrl.pathname}${nextUrl.search}${nextUrl.hash}`);
  } catch {
    // URL syncing is a convenience; the app still works if it fails.
  }
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<ActiveLocale>(DEFAULT_LOCALE);
  const [localeReady, setLocaleReady] = useState(false);

  useEffect(() => {
    // URL wins over the stored preference so shared English links open in English;
    // a first visit without either falls back to the browser language.
    const initial = resolveCurrentLocale();
    setLocaleState(initial);
    setLocaleReady(true);
    document.documentElement.lang = HTML_LANG[initial];
    document.documentElement.dataset.locale = initial;
    if (readUrlLocale() === null && initial !== DEFAULT_LOCALE) syncUrl(initial);
  }, []);

  useEffect(() => {
    document.documentElement.lang = HTML_LANG[locale];
    document.documentElement.dataset.locale = locale;
    document.title = translate(locale, 'site.title');
    const description = document.querySelector('meta[name="description"]');
    if (description) description.setAttribute('content', translate(locale, 'site.description'));
    const ogLocale = document.querySelector('meta[property="og:locale"]');
    if (ogLocale) ogLocale.setAttribute('content', locale === 'en' ? 'en_US' : 'zh_TW');
  }, [locale]);

  useEffect(() => {
    const onPopState = () => {
      setLocaleState(resolveCurrentLocale());
    };
    const onExternalChange = (event: Event) => {
      const detail = (event as CustomEvent<{ locale?: ActiveLocale }>).detail;
      if (detail?.locale) setLocaleState(detail.locale);
    };
    window.addEventListener('popstate', onPopState);
    window.addEventListener('jli-locale-change', onExternalChange as EventListener);
    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('jli-locale-change', onExternalChange as EventListener);
    };
  }, []);

  const setLocale = useCallback((next: ActiveLocale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // Private mode may block localStorage; the in-memory state still applies.
    }
    syncUrl(next);
    document.documentElement.lang = HTML_LANG[next];
    document.documentElement.dataset.locale = next;
    window.dispatchEvent(new CustomEvent('jli-locale-change', { detail: { locale: next } }));
  }, []);

  const value = useMemo<LocaleContextValue>(() => ({
    locale,
    isEnglish: locale === 'en',
    localeReady,
    setLocale,
    t: (key, vars) => translate(locale, key, vars),
    activeLocales: ACTIVE_LOCALES,
  }), [locale, localeReady, setLocale]);

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useI18n(): LocaleContextValue {
  const value = useContext(LocaleContext);
  if (!value) throw new Error('useI18n must be used inside <LocaleProvider>');
  return value;
}

const DEFAULT_LOCALE_CONTEXT: LocaleContextValue = {
  locale: DEFAULT_LOCALE,
  isEnglish: false,
  localeReady: false,
  setLocale: () => {},
  t: (key, vars) => translate(DEFAULT_LOCALE, key, vars),
  activeLocales: ACTIVE_LOCALES,
};

/** 供獨立渲染（例如靜態行銷卡、單元測試）使用的容錯版本。 */
export function useI18nOrDefault(): LocaleContextValue {
  return useContext(LocaleContext) ?? DEFAULT_LOCALE_CONTEXT;
}

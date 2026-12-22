'use client';

import { LOCALE_LABELS, LOCALE_NAMES } from './config';
import { useI18n } from './LocaleProvider';

export default function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { locale, setLocale, t, activeLocales } = useI18n();

  return <div
    className={`language-switcher${compact ? ' is-compact' : ''}`}
    role="group"
    data-language-switcher
    aria-label={t('language.switcherLabel')}
    title={t('language.urlHint')}
  >
    {activeLocales.map((item) => <button
      key={item}
      type="button"
      className={`language-switcher-option${locale === item ? ' is-active' : ''}`}
      aria-pressed={locale === item}
      aria-label={LOCALE_NAMES[item]}
      onClick={() => setLocale(item)}
    >
      {LOCALE_LABELS[item]}
    </button>)}
    <span className="language-switcher-reserved" aria-hidden="true" title={t('language.koReserved')}>KO</span>
  </div>;
}

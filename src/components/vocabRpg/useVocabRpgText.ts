'use client';

import { useCallback, useEffect, useState } from 'react';
import { useI18n } from '../../i18n';
import { vocabRpgT, type VocabRpgTextKey } from '../../i18n/vocabRpg';
import type { TranslationVars } from '../../i18n/types';
import type { VocabRpgTheme } from '../../utils/vocabRpg/types';

export type VocabRpgLang = 'zh' | 'en';

/** 單字冒險島專屬文案（跟隨全站語言切換）。 */
export function useVocabRpgText() {
  const { locale } = useI18n();
  const lang: VocabRpgLang = locale === 'en' ? 'en' : 'zh';
  const t = useCallback(
    (key: VocabRpgTextKey | string, vars?: TranslationVars) => vocabRpgT(lang, key, vars),
    [lang],
  );
  return { t, lang, isEnglish: lang === 'en' };
}

function readTheme(): VocabRpgTheme {
  if (typeof document === 'undefined') return 'milk-tea';
  return document.documentElement.dataset.theme === 'night-sea' ? 'night-sea' : 'milk-tea';
}

/** 讀取全站「奶茶米／夜海」主題，並跟隨 ThemeSwitcher 即時更新。 */
export function useVocabRpgTheme(): VocabRpgTheme {
  const [theme, setTheme] = useState<VocabRpgTheme>('milk-tea');

  useEffect(() => {
    setTheme(readTheme());
    const onThemeChange = () => setTheme(readTheme());
    window.addEventListener('jli-theme-change', onThemeChange);
    const observer = new MutationObserver(onThemeChange);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => {
      window.removeEventListener('jli-theme-change', onThemeChange);
      observer.disconnect();
    };
  }, []);

  return theme;
}

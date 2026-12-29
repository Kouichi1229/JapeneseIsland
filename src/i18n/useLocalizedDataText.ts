'use client';

import { useCallback } from 'react';
import { useI18n } from './LocaleProvider';
import { resolveEnglishText } from './translate';

/** Translate dictionary-backed data strings at render time; Chinese mode is untouched. */
export function useLocalizedDataText() {
  const { locale } = useI18n();
  return useCallback((value: string | null | undefined): string => {
    if (!value) return '';
    return locale === 'en' ? resolveEnglishText(value) ?? value : value;
  }, [locale]);
}

/**
 * 單字冒險島題庫型別（純資料契約，不引入 React／瀏覽器 API）。
 */
export type SupportedLocale = 'zh' | 'en' | 'ko';

export type JlptLevel = 'N5' | 'N4' | 'N3' | 'N2' | 'N1';

export interface VocabRpgExample {
  /** 日文例句，需包含單字表記本身，供填空題挖空。 */
  ja: string;
  zh?: string;
  en?: string;
  ko?: string;
}

export interface VocabRpgWord {
  id: string;
  word: string;
  reading: string;
  level: JlptLevel;
  meaning: {
    en: string;
    zh?: string;
    ko?: string;
  };
  example?: VocabRpgExample;
}

/** 題庫原始列：word, reading, en, zh, exampleJa, exampleZh, exampleEn。 */
export type RawVocabRow = readonly [string, string, string, string, string, string, string];

export function expandVocabRows(
  rows: readonly RawVocabRow[],
  idPrefix: string,
  level: JlptLevel,
  startIndex = 0,
): VocabRpgWord[] {
  return rows.map(([word, reading, en, zh, exampleJa, exampleZh, exampleEn], index) => ({
    id: `${idPrefix}-${String(startIndex + index + 1).padStart(3, '0')}`,
    word,
    reading,
    level,
    meaning: { en, zh },
    example: { ja: exampleJa, zh: exampleZh, en: exampleEn },
  }));
}

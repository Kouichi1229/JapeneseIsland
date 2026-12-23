/**
 * 單字冒險島題庫型別（純資料契約，不引入 React／瀏覽器 API）。
 */
export type SupportedLocale = 'zh' | 'en' | 'ko';

export type JlptLevel = 'N5' | 'N4' | 'N3' | 'N2' | 'N1';

/** 語意分類：例句填空題靠它排除同類別干擾項，確保提示膠囊指向唯一正解。 */
export type VocabSemanticCategory =
  | 'time'
  | 'person'
  | 'place'
  | 'food'
  | 'vehicle'
  | 'nature'
  | 'body'
  | 'object'
  | 'color'
  | 'action'
  | 'activity'
  | 'adjective'
  | 'other';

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
  /** 語意分類標記；N3 之後的題庫逐詞標註，例句誘答直接依此排除同類別。 */
  category?: VocabSemanticCategory;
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

/** 帶語意分類的題庫列：word, reading, en, zh, exampleJa, exampleZh, exampleEn, category。 */
export type CategorizedVocabRow = readonly [string, string, string, string, string, string, string, VocabSemanticCategory];

export function expandCategorizedVocabRows(
  rows: readonly CategorizedVocabRow[],
  idPrefix: string,
  level: JlptLevel,
  startIndex = 0,
): VocabRpgWord[] {
  return rows.map(([word, reading, en, zh, exampleJa, exampleZh, exampleEn, category], index) => ({
    id: `${idPrefix}-${String(startIndex + index + 1).padStart(3, '0')}`,
    word,
    reading,
    level,
    meaning: { en, zh },
    example: { ja: exampleJa, zh: exampleZh, en: exampleEn },
    category,
  }));
}

/**
 * JLPT 模擬試卷（N3–N1）純型別契約（禁引入 React／Three.js／瀏覽器 API）。
 */
export type JlptMockLevel = 'N3' | 'N2' | 'N1';

export type JlptMockSectionKind =
  | 'kanji_reading'
  | 'kanji_writing'
  | 'word_formation'
  | 'context_cloze'
  | 'synonym'
  | 'usage';

export interface JlptMockSectionSpec {
  index: number;
  kind: JlptMockSectionKind;
  count: number;
  titleKey: string;
  instructionKey: string;
}

export interface JlptMockQuestion {
  id: string;
  number: number;
  sectionIndex: number;
  kind: JlptMockSectionKind;
  /** 關聯單字 ID（若為 `n3-xxx` 或 `n1-xxx` 可直接回寫章節錯題淨化池）。 */
  wordId: string;
  /** 目標單字或片語（用於錯題顯示與詞彙解析）。 */
  targetWord: string;
  targetReading?: string;
  /** 題幹日文句子；若含 `<u>...</u>` 則以日檢官方底線樣式高亮顯示。 */
  promptJa: string;
  /** 4 個隨機排序的日語選項。 */
  options: string[];
  answer: string;
  answerIndex: number;
  /** 完整句子中文／英文翻譯（交卷詳解使用）。 */
  sentenceZh: string;
  sentenceEn: string;
  /** 四個選項各自的意思與用法解析（key 為選項文字）。 */
  optionNotesZh: Record<string, string>;
  optionNotesEn: Record<string, string>;
}

export interface JlptMockExam {
  id: string;
  level: JlptMockLevel;
  timed: boolean;
  timeLimitSec: number;
  sections: JlptMockSectionSpec[];
  questions: JlptMockQuestion[];
}

export interface JlptMockSectionScore {
  sectionIndex: number;
  kind: JlptMockSectionKind;
  titleKey: string;
  correct: number;
  total: number;
  rate: number;
}

export interface JlptMockQuestionReview {
  question: JlptMockQuestion;
  chosen: string | null;
  correct: boolean;
}

export interface JlptMockCoinBreakdown {
  perQuestionRate: number;
  baseCoins: number;
  passBonus: number;
  timedBonus: number;
  totalCoins: number;
}

export interface JlptMockGradeResult {
  level: JlptMockLevel;
  timed: boolean;
  correctCount: number;
  totalCount: number;
  score: number;
  passed: boolean;
  goldEarned: number;
  coinBreakdown: JlptMockCoinBreakdown;
  sectionScores: JlptMockSectionScore[];
  reviews: JlptMockQuestionReview[];
  wrongWordIds: string[];
  /** 依章節分類的可淨化錯題（key 為 chapterId）。 */
  chapterWrongMap: Record<string, string[]>;
}

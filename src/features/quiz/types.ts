/**
 * 測驗（quiz）領域型別契約。
 *
 * 只收題庫與答題工具的型別，不含執行期程式碼，不得匯入 React、Store 或瀏覽器 API。
 * 題庫資料本身留在 `src/data/quizzes/`；純函式引擎（解析、選題、洗牌、判定）
 * 位於 `src/features/quiz/engine/`。
 *
 * 全站共用型別（`JLPTLevel`）由 `src/types/language.ts` 提供，本檔只單向依賴共用層。
 */

import type { JLPTLevel } from '../../types/language';

/** 題型：多選以 `options` 出選項，填空則比對 `correctAnswers`。 */
export type QuizQuestionType = 'multiple-choice' | 'fill-in';

/**
 * 題庫的一筆題目。
 * `correctAnswers` 可容納多個可接受答案（填空題的同義寫法）。
 */
export interface QuizItem {
  id: string;
  islandId: string;
  grammarId: string;
  type: QuizQuestionType;
  question: string;
  options?: string[];
  correctAnswers: string[];
  explanation: string;
  jlptLevel: JLPTLevel;
}

/** `parseQuizQuestion` 的輸出：題庫單一字串欄位拆解後的可渲染片段。 */
export interface QuizQuestionParts {
  titleTag: string;
  zhHint: string;
  contextHint: string;
  jaSentence: string;
  instruction: string;
}

/** `splitExplanation` 的輸出：正解說明與干擾項比較段落。 */
export interface ExplanationParts {
  /** 「正解是…」等開頭說明。 */
  lead: string;
  /** ① 破題線索／關鍵文法。 */
  keyPoint: string;
  /** ② 干擾項比較。 */
  comparison: string;
  /** 沒有編號標記時保留全文。 */
  raw: string;
}

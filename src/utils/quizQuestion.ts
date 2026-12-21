/**
 * 相容入口（PR-02）：解析實作已移至 `src/features/quiz/engine/questionParser.ts`，
 * 型別仍由 `src/features/quiz/types.ts` 提供。
 * 既有 `import { parseQuizQuestion } from '@/utils/quizQuestion'` 不需修改。
 */
export {
  extractOptionComparisons,
  parseQuizQuestion,
  splitExplanation,
} from '../features/quiz/engine/questionParser';
export type { ExplanationParts, QuizQuestionParts } from '../features/quiz/types';

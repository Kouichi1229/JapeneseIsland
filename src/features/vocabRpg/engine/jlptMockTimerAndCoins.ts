/**
 * JLPT 模擬試卷「計時器格式化」與「金幣結算獎勵」純邏輯（禁 React／Three.js／瀏覽器 API）。
 *
 * 金幣規則：
 * - 單題基礎獎金：N3 每題 +10、N2 每題 +15、N1 每題 +20。
 * - 合格加碼（總分 ≥ 80 分）：額外 +100 金幣。
 * - 計時挑戰加碼（開啟 15 分鐘擬真考場且於時限內達成合格）：再額外 +50 金幣。
 */
import { CHAPTER_2_ID, CHAPTER_3_ID } from '../../../data/vocabRpg/constants';
import { VOCAB_MID_N3 } from '../../../data/vocabRpg/vocab-mid-n3';
import { VOCAB_HIGH_N1 } from '../../../data/vocabRpg/vocab-high-n1';
import type {
  JlptMockCoinBreakdown,
  JlptMockExam,
  JlptMockGradeResult,
  JlptMockLevel,
  JlptMockQuestionReview,
  JlptMockSectionScore,
} from '../jlptMockTypes';

export const JLPT_MOCK_PASS_SCORE = 80;
const N3_WORD_IDS = new Set(VOCAB_MID_N3.map((w) => w.id));
const N1_WORD_IDS = new Set(VOCAB_HIGH_N1.map((w) => w.id));

export const JLPT_MOCK_URGENT_SEC = 60;
export const JLPT_MOCK_PASS_BONUS = 100;
export const JLPT_MOCK_TIMED_BONUS = 50;

export const JLPT_MOCK_COIN_PER_CORRECT: Record<JlptMockLevel, number> = {
  N3: 10,
  N2: 15,
  N1: 20,
};

/** 將秒數格式化為 `MM:SS`（例如 `15:00`、`00:59`）。 */
export function formatExamClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/** 擬真考場倒數剩餘 ≤ 1 分鐘（60 秒）時進入朱紅警示狀態。 */
export function isTimerUrgent(secondsLeft: number): boolean {
  return secondsLeft <= JLPT_MOCK_URGENT_SEC;
}

export interface CalculateMockExamCoinsInput {
  level: JlptMockLevel;
  correctCount: number;
  passed: boolean;
  timed: boolean;
  withinTimeLimit?: boolean;
}

/** 計算模擬試卷總金幣與明細。 */
export function calculateMockExamCoins({
  level,
  correctCount,
  passed,
  timed,
  withinTimeLimit = true,
}: CalculateMockExamCoinsInput): JlptMockCoinBreakdown {
  const perQuestionRate = JLPT_MOCK_COIN_PER_CORRECT[level];
  const baseCoins = Math.max(0, correctCount) * perQuestionRate;
  const passBonus = passed ? JLPT_MOCK_PASS_BONUS : 0;
  const timedBonus = passed && timed && withinTimeLimit ? JLPT_MOCK_TIMED_BONUS : 0;
  return {
    perQuestionRate,
    baseCoins,
    passBonus,
    timedBonus,
    totalCoins: baseCoins + passBonus + timedBonus,
  };
}

/** 批改模擬試卷：計算總分、各大題得分率、金幣明細與可匯入淨化池的錯題。 */
export function gradeJlptMockExam(
  exam: JlptMockExam,
  answers: Readonly<Record<string, string>>,
  withinTimeLimit = true,
): JlptMockGradeResult {
  const reviews: JlptMockQuestionReview[] = exam.questions.map((question) => {
    const chosen = answers[question.id] ?? null;
    return { question, chosen, correct: chosen === question.answer };
  });

  const correctCount = reviews.filter((r) => r.correct).length;
  const totalCount = exam.questions.length;
  const score = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
  const passed = score >= JLPT_MOCK_PASS_SCORE;
  const coinBreakdown = calculateMockExamCoins({
    level: exam.level,
    correctCount,
    passed,
    timed: exam.timed,
    withinTimeLimit,
  });

  const sectionScores: JlptMockSectionScore[] = exam.sections.map((sec) => {
    const secReviews = reviews.filter((r) => r.question.sectionIndex === sec.index);
    const secCorrect = secReviews.filter((r) => r.correct).length;
    const secTotal = secReviews.length;
    return {
      sectionIndex: sec.index,
      kind: sec.kind,
      titleKey: sec.titleKey,
      correct: secCorrect,
      total: secTotal,
      rate: secTotal > 0 ? Math.round((secCorrect / secTotal) * 100) : 0,
    };
  });

  const wrongWordIds = [...new Set(reviews.filter((r) => !r.correct).map((r) => r.question.wordId))];
  const chapterWrongMap: Record<string, string[]> = {};
  const n3Wrong = wrongWordIds.filter((id) => N3_WORD_IDS.has(id));
  const n1Wrong = wrongWordIds.filter((id) => N1_WORD_IDS.has(id));
  if (n3Wrong.length > 0) chapterWrongMap[CHAPTER_2_ID] = n3Wrong;
  if (n1Wrong.length > 0) chapterWrongMap[CHAPTER_3_ID] = n1Wrong;

  return {
    level: exam.level,
    timed: exam.timed,
    correctCount,
    totalCount,
    score,
    passed,
    goldEarned: coinBreakdown.totalCoins,
    coinBreakdown,
    sectionScores,
    reviews,
    wrongWordIds,
    chapterWrongMap,
  };
}

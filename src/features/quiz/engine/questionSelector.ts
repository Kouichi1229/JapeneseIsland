/**
 * 題目選取。
 *
 * 純函式，不碰 React 或瀏覽器 API。抽題規則（每級題數、總題數、合格題型）
 * 集中在此，避免各測驗畫面各自實作而產生不一致。
 */

import type { JLPTLevel } from '../../../types';
import type { QuizItem } from '../types';
import { isValidMultipleChoiceQuestion } from './answerEvaluator';
import { shuffleRandom } from './optionShuffler';

/** 複習頁的程度篩選分組。 */
export type JlptLevelFilter = 'all' | 'base' | 'mid' | 'n1';

export function matchesJlptLevelFilter(level: JLPTLevel, filter: JlptLevelFilter): boolean {
  if (filter === 'all') return true;
  if (filter === 'base') return level === 'N5' || level === 'N4' || level === 'pre-jlpt';
  if (filter === 'mid') return level === 'N3' || level === 'N2';
  return level === 'N1';
}

export interface ReviewSelectionFilter {
  /** 使用者目前答錯、需要複習的題目 ID。 */
  incorrectQuizIds: readonly string[];
  /** `'all'` 代表不篩選島嶼。 */
  islandId: string;
  levelFilter: JlptLevelFilter;
}

/** 複習頁題目：只取答錯過的題目，再依島嶼與程度篩選，保留題庫原順序。 */
export function selectReviewQuestions(
  questions: readonly QuizItem[],
  filter: ReviewSelectionFilter,
): QuizItem[] {
  const incorrect = new Set(filter.incorrectQuizIds);
  return questions.filter((quiz) => (
    incorrect.has(quiz.id)
    && (filter.islandId === 'all' || quiz.islandId === filter.islandId)
    && matchesJlptLevelFilter(quiz.jlptLevel, filter.levelFilter)
  ));
}

export interface TrialQuestion {
  item: QuizItem;
  /** 已洗牌的選項；四選一題型必定存在。 */
  options: string[];
}

export interface TrialSelectionOptions {
  /** 依序抽題的等級清單。 */
  levels: readonly JLPTLevel[];
  /** 每個等級抽幾題，預設 3。 */
  perLevel?: number;
  /** 總題數上限，預設 15。 */
  total?: number;
}

/**
 * 全站測驗抽題：每個等級各抽 `perLevel` 題，混合後取 `total` 題，
 * 並為每題洗牌選項。題庫不足或題型不合格時直接拋錯，避免出題不完整。
 */
export function selectTrialQuestions(
  bank: readonly QuizItem[],
  options: TrialSelectionOptions,
): TrialQuestion[] {
  const perLevel = options.perLevel ?? 3;
  const total = options.total ?? 15;
  const picked: QuizItem[] = [];
  for (const level of options.levels) {
    const pool = bank.filter((item) => item.jlptLevel === level && isValidMultipleChoiceQuestion(item));
    if (pool.length < perLevel) {
      throw new Error(`Global trial needs at least ${perLevel} valid multiple-choice questions for ${level}.`);
    }
    picked.push(...shuffleRandom(pool).slice(0, perLevel));
  }
  const selected = shuffleRandom(picked).slice(0, total);
  if (selected.length !== total || selected.some((item) => !isValidMultipleChoiceQuestion(item))) {
    throw new Error(`The global trial question set failed its ${total}-item choice validation.`);
  }
  return selected.map((item) => ({ item, options: shuffleRandom(item.options ?? []) }));
}

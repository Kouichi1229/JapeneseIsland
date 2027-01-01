/**
 * 108 除夜鐘快問快答的抽題與選項洗牌（純計算）。
 *
 * 每次挑戰從 `data/culture/templeBellQuestions` 的題庫隨機抽十題，並把每一題的
 * 四個選項重新打散；`answerId` 綁在選項 id 上，洗牌後仍然正確。
 * 亂數可注入，測試才能固定順序。本檔禁止引入 three／React／瀏覽器 API。
 */
import {
  TEMPLE_BELL_QUESTION_POOL,
  type TempleBellQuizQuestion,
} from '../../../../data/culture/templeBellQuestions';

/** 每次敲鐘挑戰抽出的題數。 */
export const TEMPLE_BELL_QUIZ_SIZE = 10;

/** 回傳 0～1 的亂數函式；預設用 `Math.random`，測試可注入固定序列。 */
export type TempleBellRandom = () => number;

/** Fisher–Yates 洗牌：回傳新陣列，不改動來源。 */
export function templeBellShuffle<T>(items: readonly T[], random: TempleBellRandom = Math.random): T[] {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const target = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[target]] = [shuffled[target], shuffled[index]];
  }
  return shuffled;
}

/** 打散單一題目的四個選項順序。 */
export function templeBellShuffleOptions(
  question: TempleBellQuizQuestion,
  random: TempleBellRandom = Math.random,
): TempleBellQuizQuestion {
  return { ...question, options: templeBellShuffle(question.options, random) };
}

/**
 * 抽一次挑戰的十題：先洗題庫再取前 N 題（同一次挑戰不重複），
 * 再逐題打散選項。題庫少於 N 題時就全出。
 */
export function drawTempleBellQuiz(
  random: TempleBellRandom = Math.random,
  size: number = TEMPLE_BELL_QUIZ_SIZE,
): TempleBellQuizQuestion[] {
  const take = Math.max(1, Math.min(Math.trunc(size), TEMPLE_BELL_QUESTION_POOL.length));
  return templeBellShuffle(TEMPLE_BELL_QUESTION_POOL, random)
    .slice(0, take)
    .map((question) => templeBellShuffleOptions(question, random));
}

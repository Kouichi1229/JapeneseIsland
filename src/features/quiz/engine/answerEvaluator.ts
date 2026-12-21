/**
 * 答題判斷。
 *
 * 純函式，不碰 React 或瀏覽器 API。填空與選項的比對規則不同，不可混用：
 * - 填空：NFKC 正規化＋去頭尾空白＋片假名轉平假名，允許同義輸入。
 * - 選項：只去頭尾空白後完全相等，避免把不同選項誤判為同一個。
 */

import type { QuizItem } from '../types';

/** 填空比對用的正規化：全形轉半形、去頭尾空白、片假名轉平假名。 */
export function normalizeAnswer(value: string): string {
  return value
    .normalize('NFKC')
    .trim()
    .replace(/[\u30A1-\u30F6]/g, (char) => String.fromCharCode(char.charCodeAt(0) - 0x60));
}

/** 填空題是否答對；空白輸入一律視為未作答。 */
export function matchesFillAnswer(quiz: QuizItem, value: string): boolean {
  const target = normalizeAnswer(value);
  return target.length > 0 && quiz.correctAnswers.some((answer) => normalizeAnswer(answer) === target);
}

/** 選項是否為正確答案（只做去空白比對）。 */
export function isOptionCorrect(quiz: QuizItem, option: string): boolean {
  return quiz.correctAnswers.some((answer) => answer.trim() === option.trim());
}

/** 全站測驗只接受「四個互異選項，且第一個正解確實列在選項中」的多選題。 */
export function isValidMultipleChoiceQuestion(item: QuizItem): boolean {
  return item.type === 'multiple-choice'
    && item.options?.length === 4
    && new Set(item.options).size === 4
    && item.correctAnswers.length > 0
    && item.options.includes(item.correctAnswers[0]);
}

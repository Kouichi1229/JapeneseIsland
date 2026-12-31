/**
 * 分區 B「白川鄉村長・假設達人進階挑戰」的純邏輯。
 *
 * 村長題組與主線共用同一套對話狀態機，只是站號為 null；
 * 九題全數通過後在結算畫面額外發一枚「金色合掌達人印章」。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import { SHIRAKAWA_CHIEF_LESSON, shirakawaLesson } from '../../../data/shirakawa/kasetsu';
import type { ShirakawaLessonId } from '../../../data/shirakawa/kasetsu';
import { createKasetsuState, type ShirakawaKasetsuState } from './shirakawaKasetsuFlow';

export const SHIRAKAWA_CHIEF_LESSON_ID: ShirakawaLessonId = 'chief-challenge';

/** 村長挑戰題數（N2–N1 共 9 題）。 */
export const SHIRAKAWA_CHIEF_QUESTION_TOTAL = shirakawaLesson(SHIRAKAWA_CHIEF_LESSON_ID).questions.length;

/** 走進木亭和村長搭話時開一輪新的挑戰。 */
export function createShirakawaChiefState(): ShirakawaKasetsuState {
  return createKasetsuState(SHIRAKAWA_CHIEF_LESSON_ID);
}

/** 是否為村長挑戰的對話狀態。 */
export function shirakawaIsChiefLesson(lessonId: ShirakawaLessonId): boolean {
  return lessonId === SHIRAKAWA_CHIEF_LESSON_ID;
}

/** 九題全數通過（狀態機走到本次對話完成）。 */
export function shirakawaChiefChallengePassed(state: ShirakawaKasetsuState): boolean {
  return shirakawaIsChiefLesson(state.lessonId)
    && state.phase === 'lesson-complete'
    && state.correctCount >= SHIRAKAWA_CHIEF_QUESTION_TOTAL;
}

/** 村長挑戰的開場白與題組（給對話浮層直接取用）。 */
export function shirakawaChiefLesson() {
  return SHIRAKAWA_CHIEF_LESSON;
}

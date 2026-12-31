/**
 * 白川鄉冬夜・假設句型對話的純狀態機。
 *
 * 一次對話只跑一站（或村長挑戰一輪）：選錯停在原地、NPC 給反應提示，
 * 選對才前進；最後一題答完進入「本站完成」，由 UI 結算點燈印章。
 * 只依賴劇本資料，不碰 React、DOM、音訊或存檔。
 */
import {
  shirakawaLesson,
  type ShirakawaLesson,
  type ShirakawaLessonId,
  type ShirakawaOption,
  type ShirakawaOptionKind,
  type ShirakawaQuestion,
} from '../../../data/shirakawa/kasetsu';

export type ShirakawaKasetsuPhase = 'asking' | 'answered' | 'lesson-complete';

export interface ShirakawaKasetsuState {
  lessonId: ShirakawaLessonId;
  questionIndex: number;
  phase: ShirakawaKasetsuPhase;
  selectedOptionId: string | null;
  outcome: ShirakawaOptionKind | null;
  /** 本輪答對的題數；歪頭重試不計。 */
  correctCount: number;
  /** 本輪已經選錯過的選項，同一句不重複播放提示語音。 */
  triedOptionIds: string[];
}

export function createKasetsuState(lessonId: ShirakawaLessonId): ShirakawaKasetsuState {
  return {
    lessonId,
    questionIndex: 0,
    phase: 'asking',
    selectedOptionId: null,
    outcome: null,
    correctCount: 0,
    triedOptionIds: [],
  };
}

export function currentKasetsuLesson(state: ShirakawaKasetsuState): ShirakawaLesson {
  return shirakawaLesson(state.lessonId);
}

export function currentKasetsuQuestion(state: ShirakawaKasetsuState): ShirakawaQuestion {
  const lesson = currentKasetsuLesson(state);
  return lesson.questions[Math.min(state.questionIndex, lesson.questions.length - 1)];
}

export function currentKasetsuOption(state: ShirakawaKasetsuState): ShirakawaOption | null {
  if (!state.selectedOptionId) return null;
  return currentKasetsuQuestion(state).options.find((option) => option.id === state.selectedOptionId) ?? null;
}

/** 選項結果：correct 進入已作答；nearMiss／joke 停在原題並回傳提示。 */
export function answerKasetsuOption(state: ShirakawaKasetsuState, optionId: string): ShirakawaKasetsuState {
  if (state.phase !== 'asking') return state;
  const option = currentKasetsuQuestion(state).options.find((entry) => entry.id === optionId);
  if (!option) return state;
  if (option.kind !== 'correct') {
    const tried = state.triedOptionIds.includes(option.id) ? state.triedOptionIds : [...state.triedOptionIds, option.id];
    return { ...state, selectedOptionId: option.id, outcome: option.kind, triedOptionIds: tried };
  }
  return { ...state, selectedOptionId: option.id, outcome: 'correct', phase: 'answered', correctCount: state.correctCount + 1 };
}

/** 答對後前進；最後一題則完成本次對話。 */
export function advanceKasetsu(state: ShirakawaKasetsuState): ShirakawaKasetsuState {
  if (state.phase !== 'answered') return state;
  const lesson = currentKasetsuLesson(state);
  const isLastQuestion = state.questionIndex >= lesson.questions.length - 1;
  if (!isLastQuestion) {
    return {
      ...state,
      questionIndex: state.questionIndex + 1,
      phase: 'asking',
      selectedOptionId: null,
      outcome: null,
    };
  }
  return { ...state, phase: 'lesson-complete' };
}

export function kasetsuProgress(state: ShirakawaKasetsuState): { current: number; total: number } {
  return { current: state.questionIndex + 1, total: currentKasetsuLesson(state).questions.length };
}

export function kasetsuLessonComplete(state: ShirakawaKasetsuState): boolean {
  return state.phase === 'lesson-complete';
}

/** 這一題是不是本站最後一題（UI 用來決定按鈕文案）。 */
export function kasetsuOnLastQuestion(state: ShirakawaKasetsuState): boolean {
  return state.questionIndex >= currentKasetsuLesson(state).questions.length - 1;
}

/** 提示語音只在第一次選錯時播放，重新選同一句不會重複吵人。 */
export function kasetsuShouldPlayReactionVoice(state: ShirakawaKasetsuState, option: ShirakawaOption): boolean {
  if (option.kind === 'correct' || !option.reactionVoice) return false;
  return state.triedOptionIds.filter((id) => id === option.id).length === 1;
}

/** 右上角 ✕ 的處理意圖：close 直接關、advance 先推進下一題、finish 先結算本站印章。 */
export type ShirakawaKasetsuCloseIntent = 'close' | 'advance' | 'finish';

/**
 * 作答正確後按右上角 ✕ 必須與底部「繼續／完成本站」完全等效：
 * 先推進下一題或結算印章，再關閉視窗，玩家不會因為習慣性關窗而卡關。
 * 尚未作答或答錯重選中則直接關閉。
 */
export function kasetsuCloseIntent(state: ShirakawaKasetsuState): ShirakawaKasetsuCloseIntent {
  if (state.phase === 'lesson-complete') return 'finish';
  if (state.phase !== 'answered') return 'close';
  return kasetsuOnLastQuestion(state) ? 'finish' : 'advance';
}

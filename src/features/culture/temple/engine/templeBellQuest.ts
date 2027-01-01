/**
 * 弁天山鐘樓「108 除夜鐘」的玩法狀態機（純計算）。
 *
 * 兩種模式共用同一份狀態：
 * ① 快問快答：住持出十題，每答對一題撞鐘一次，進度推到 107/108，
 *    第 108 下留給玩家在新年祝福演出中親手敲下。
 * ② 親手連敲：每點一次撞木敲一下、消散一個日文煩惱詞，滿 108 下解鎖隱藏稱號與金幣。
 * 狀態全部是純資料，頁面只負責把新狀態寫回 React state。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import {
  TEMPLE_BELL,
  TEMPLE_BELL_QUESTIONS,
  templeBellQuestion,
  templeBonnouWord,
  type TempleBellQuizQuestion,
} from '../../../../data/culture/templeBellQuest';

export type TempleBellMode = 'quiz' | 'hand';

export interface TempleBellQuestState {
  /** 目前面板開在哪一種模式。 */
  mode: TempleBellMode;
  /** 十題精華版的除夜鐘進度（0～107）。 */
  quizProgress: number;
  /** 目前題號（0～10）。 */
  questionIndex: number;
  /** 這一題已選的選項。 */
  pickedOptionId: string | null;
  /** 這一題是否答對；null 代表還沒作答。 */
  lastCorrect: boolean | null;
  /** 已答對題數。 */
  correctCount: number;
  /** 十題都答完，等玩家親手敲第 108 下。 */
  awaitingFinalStrike: boolean;
  /** 第 108 下已敲下，百八煩惱盡淨。 */
  purified: boolean;
  /** 模式② 親手連敲的累積次數（0～108）。 */
  handStrikes: number;
  /** 隱藏稱號是否已解鎖。 */
  asceticUnlocked: boolean;
  /** 親手連敲的 108 金幣獎勵是否已發放。 */
  handRewardClaimed: boolean;
  /** 每次敲鐘遞增；3D 撞木／梵鐘擺動與聲波光環都靠它觸發。 */
  strikeToken: number;
  /** 最近一次撞鐘消散的日文煩惱詞。 */
  lastWordJa: string;
}

export function createTempleBellQuestState(): TempleBellQuestState {
  return {
    mode: 'quiz',
    quizProgress: 0,
    questionIndex: 0,
    pickedOptionId: null,
    lastCorrect: null,
    correctCount: 0,
    awaitingFinalStrike: false,
    purified: false,
    handStrikes: 0,
    asceticUnlocked: false,
    handRewardClaimed: false,
    strikeToken: 0,
    lastWordJa: '',
  };
}

/** 答對 `correctCount` 題後除夜鐘推進到第幾下（十題平均推到 107）。 */
export function templeBellQuizProgress(correctCount: number): number {
  const total = TEMPLE_BELL_QUESTIONS.length;
  const safe = Math.min(Math.max(Math.trunc(correctCount), 0), total);
  return Math.floor((TEMPLE_BELL.quizTarget * safe) / total);
}

/** 目前這一題。 */
export function templeBellCurrentQuestion(state: TempleBellQuestState): TempleBellQuizQuestion {
  return templeBellQuestion(state.questionIndex);
}

/** 十題是否全部答對（含第 108 下）。 */
export function templeBellQuizFinished(state: TempleBellQuestState): boolean {
  return state.purified;
}

export interface TempleBellAnswerResult {
  state: TempleBellQuestState;
  correct: boolean;
  /** 這一次作答是否真的撞了一次鐘。 */
  struck: boolean;
  /** 答錯時的提示（由呼叫端依語系挑選）。 */
  hintZh: string;
  hintEn: string;
}

/**
 * 作答：答對撞鐘一次並推進進度，答錯只記錄選項、不推進也不撞鐘。
 * 同一題重複按同一個正確答案不會重複撞鐘。
 */
export function answerTempleBellQuestion(
  state: TempleBellQuestState,
  optionId: string,
): TempleBellAnswerResult {
  const question = templeBellCurrentQuestion(state);
  const answered = state.lastCorrect === true;
  if (answered || state.awaitingFinalStrike || state.purified) {
    return { state, correct: false, struck: false, hintZh: question.hintZh, hintEn: question.hintEn };
  }
  if (optionId !== question.answerId) {
    return {
      state: { ...state, pickedOptionId: optionId, lastCorrect: false },
      correct: false,
      struck: false,
      hintZh: question.hintZh,
      hintEn: question.hintEn,
    };
  }
  const correctCount = state.correctCount + 1;
  const quizProgress = templeBellQuizProgress(correctCount);
  return {
    state: {
      ...state,
      pickedOptionId: optionId,
      lastCorrect: true,
      correctCount,
      quizProgress,
      strikeToken: state.strikeToken + 1,
      lastWordJa: question.bonnouJa,
      awaitingFinalStrike: correctCount >= TEMPLE_BELL_QUESTIONS.length,
    },
    correct: true,
    struck: true,
    hintZh: question.hintZh,
    hintEn: question.hintEn,
  };
}

/** 答對後按「下一問」：換到下一題並清掉作答狀態。 */
export function advanceTempleBellQuestion(state: TempleBellQuestState): TempleBellQuestState {
  if (state.lastCorrect !== true || state.purified) return state;
  if (state.questionIndex >= TEMPLE_BELL_QUESTIONS.length - 1) {
    return { ...state, lastCorrect: null, pickedOptionId: null };
  }
  return {
    ...state,
    questionIndex: state.questionIndex + 1,
    pickedOptionId: null,
    lastCorrect: null,
  };
}

/** 第 108 下：玩家親手敲響，進度補滿並標記百八煩惱盡淨。 */
export function strikeTempleBellFinal(state: TempleBellQuestState): TempleBellQuestState {
  if (!state.awaitingFinalStrike || state.purified) return state;
  return {
    ...state,
    quizProgress: TEMPLE_BELL.total,
    awaitingFinalStrike: false,
    purified: true,
    strikeToken: state.strikeToken + 1,
    lastWordJa: templeBonnouWord(state.correctCount).ja,
  };
}

/**
 * 模式② 親手敲鐘一次：消散一個煩惱詞，滿 108 下解鎖隱藏稱號。
 * 已經解鎖後仍可繼續敲（純欣賞），但不會再重複發獎勵。
 */
export function strikeTempleBellByHand(state: TempleBellQuestState): TempleBellQuestState {
  const handStrikes = Math.min(TEMPLE_BELL.handTarget, state.handStrikes + 1);
  return {
    ...state,
    mode: 'hand',
    handStrikes,
    asceticUnlocked: state.asceticUnlocked || handStrikes >= TEMPLE_BELL.handTarget,
    strikeToken: state.strikeToken + 1,
    lastWordJa: templeBonnouWord(handStrikes - 1).ja,
  };
}

/** 親手連敲達標後領取 108 金幣（只發一次）。 */
export function claimTempleBellHandReward(state: TempleBellQuestState): {
  state: TempleBellQuestState;
  coins: number;
} {
  if (!state.asceticUnlocked || state.handRewardClaimed) return { state, coins: 0 };
  return {
    state: { ...state, handRewardClaimed: true },
    coins: TEMPLE_BELL.handRewardCoins,
  };
}

/** 切換面板模式（不影響任何進度）。 */
export function setTempleBellMode(state: TempleBellQuestState, mode: TempleBellMode): TempleBellQuestState {
  return state.mode === mode ? state : { ...state, mode };
}

/** 面板顯示的進度（0～108）：問答模式看答題進度，親手模式看連敲次數。 */
export function templeBellDisplayProgress(state: TempleBellQuestState): number {
  return state.mode === 'hand' ? state.handStrikes : state.quizProgress;
}

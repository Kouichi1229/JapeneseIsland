/**
 * 金澤茶街・敬語五幕的純狀態機。
 *
 * 只依賴劇本資料，不碰 React、DOM、音訊或存檔。UI 與測試共用同一套規則：
 * 選錯停在原地，選對（含知識點分支）前進；第五幕最後一題答對才蓋章並收尾。
 */
import { KEIGO_ACT_IDS, KEIGO_TOTAL_QUESTIONS, getKeigoAct } from '../../../data/keigo';
import type { KeigoAct, KeigoActId, KeigoOption, KeigoOptionKind, KeigoQuestion } from '../../../data/keigo';

export type KeigoPhase = 'asking' | 'answered' | 'act-complete' | 'finished';

export interface KeigoDialogueState {
  actId: KeigoActId;
  questionIndex: number;
  phase: KeigoPhase;
  selectedOptionId: string | null;
  outcome: KeigoOptionKind | null;
  completedActIds: KeigoActId[];
  announcementStamped: boolean;
}

export function createKeigoState(actId: KeigoActId = 1): KeigoDialogueState {
  return {
    actId,
    questionIndex: 0,
    phase: 'asking',
    selectedOptionId: null,
    outcome: null,
    completedActIds: [],
    announcementStamped: false,
  };
}

export function currentKeigoAct(state: KeigoDialogueState): KeigoAct {
  return getKeigoAct(state.actId);
}

export function currentKeigoQuestion(state: KeigoDialogueState): KeigoQuestion {
  const act = currentKeigoAct(state);
  return act.questions[Math.min(state.questionIndex, act.questions.length - 1)];
}

export function keigoQuestionNumber(state: KeigoDialogueState): number {
  return state.questionIndex + 1;
}

/** 跨五幕的總題號（1～11），給浮層進度顯示。 */
export function keigoOverallQuestionNumber(state: KeigoDialogueState): number {
  const before = KEIGO_ACT_IDS
    .filter((id) => id < state.actId)
    .reduce((sum, id) => sum + getKeigoAct(id).questions.length, 0);
  return before + state.questionIndex + 1;
}

/** 已完成的題數（含知識點分支），給進度條用。 */
export function keigoAnsweredCount(state: KeigoDialogueState): number {
  const before = KEIGO_ACT_IDS
    .filter((id) => id < state.actId)
    .reduce((sum, id) => sum + getKeigoAct(id).questions.length, 0);
  const answeredInAct = state.phase === 'asking'
    ? state.questionIndex
    : state.phase === 'answered'
      ? state.questionIndex + 1
      : getKeigoAct(state.actId).questions.length;
  return before + answeredInAct;
}

export function startKeigoAct(state: KeigoDialogueState, actId: KeigoActId): KeigoDialogueState {
  return { ...state, actId, questionIndex: 0, phase: 'asking', selectedOptionId: null, outcome: null };
}

/** 選項結果：wrong 停留原題；correct／knowledge 進入已作答，等待前進。 */
export function answerKeigoOption(state: KeigoDialogueState, optionId: string): KeigoDialogueState {
  if (state.phase !== 'asking') return state;
  const option = currentKeigoQuestion(state).options.find((entry) => entry.id === optionId);
  if (!option) return state;
  if (option.kind === 'wrong') {
    return { ...state, selectedOptionId: option.id, outcome: 'wrong' };
  }
  return { ...state, selectedOptionId: option.id, outcome: option.kind, phase: 'answered' };
}

/** 答對後前進；最後一題則完成本幕，第五幕最後一題直接進入收尾並蓋章。 */
export function advanceKeigo(state: KeigoDialogueState): KeigoDialogueState {
  if (state.phase !== 'answered') return state;
  const act = currentKeigoAct(state);
  const isLastQuestion = state.questionIndex >= act.questions.length - 1;
  if (!isLastQuestion) {
    return {
      ...state,
      questionIndex: state.questionIndex + 1,
      phase: 'asking',
      selectedOptionId: null,
      outcome: null,
    };
  }
  const completedActIds = state.completedActIds.includes(act.id)
    ? state.completedActIds
    : [...state.completedActIds, act.id];
  if (act.id === 5) {
    return { ...state, phase: 'finished', completedActIds, announcementStamped: true };
  }
  return { ...state, phase: 'act-complete', completedActIds };
}

/** 本幕完成後前往下一幕。 */
export function advanceToNextKeigoAct(state: KeigoDialogueState): KeigoDialogueState {
  if (state.phase !== 'act-complete') return state;
  const next = (state.actId + 1) as KeigoActId;
  if (!KEIGO_ACT_IDS.includes(next)) return state;
  return startKeigoAct(state, next);
}

export function keigoProgress(state: KeigoDialogueState): { answered: number; total: number } {
  return { answered: keigoAnsweredCount(state), total: KEIGO_TOTAL_QUESTIONS };
}

/** 把第五幕填空句換成完整公告句。 */
export function composeKeigoBlank(template: string | undefined, option: KeigoOption | null): string {
  if (!template || !option) return '';
  return template.replace('{answer}', option.labelJa);
}

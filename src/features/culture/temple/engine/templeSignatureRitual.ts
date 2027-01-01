/**
 * 四大古剎「專屬文化體驗」的純狀態機（施工單 1/2 任務 C）。
 *
 * 三種招牌互動都只需要一次操作就完成：
 * 1. 音羽三泉：健康／學業／良緣選一瓢飲水（選定後不可更改）。
 * 2. 大佛鼻孔木柱：鑽過木柱一次。
 * 3. 鎌倉露天大佛：在紫陽花前合掌參拜一次。
 *
 * 完成之後 `templeSignatureSteps` 會回傳完整的五步清單，讓納經所直接放行，
 * 玩家不必在第二座古剎重跑同一套流程。本檔不引入 three／React／瀏覽器 API。
 */
import { TEMPLE_STEP_IDS, type TempleStepId } from '../../../../data/culture/templePilgrimage';
import {
  templeSignatureKind,
  type TempleSignatureKind,
  type TempleSpringId,
} from '../../../../data/culture/templeSignature';

export interface TempleSignatureState {
  kind: TempleSignatureKind;
  /** 招牌互動是否完成。 */
  done: boolean;
  /** 音羽三泉選的那一瓢（其他古剎固定為 null）。 */
  spring: TempleSpringId | null;
}

export type TempleSignatureAction =
  | { type: 'spring'; spring: TempleSpringId }
  | { type: 'pillar' }
  | { type: 'pray' };

export function createTempleSignatureState(kind: TempleSignatureKind): TempleSignatureState {
  return { kind, done: false, spring: null };
}

/** 互動種類是否對得上這座古剎（避免在奈良按到泉水的按鈕）。 */
function actionMatchesKind(kind: TempleSignatureKind, action: TempleSignatureAction): boolean {
  if (kind === 'otowa-springs') return action.type === 'spring';
  if (kind === 'daibutsu-pillar') return action.type === 'pillar';
  if (kind === 'hase-buddha') return action.type === 'pray';
  return false;
}

/** 執行一次招牌互動；不符合這座古剎的動作原樣退回。 */
export function applyTempleSignatureAction(
  state: TempleSignatureState,
  action: TempleSignatureAction,
): TempleSignatureState {
  if (!actionMatchesKind(state.kind, action)) return state;
  // 泉水只能選一次：已選過就維持原本那一瓢，不讓玩家反覆改選。
  if (action.type === 'spring') {
    if (state.done || state.spring) return state;
    return { ...state, done: true, spring: action.spring };
  }
  if (state.done) return state;
  return { ...state, done: true };
}

export function templeSignatureComplete(state: TempleSignatureState): boolean {
  return state.done;
}

/** 專屬體驗完成後要補滿的五步（就是完整參拜動線）。 */
export const TEMPLE_SIGNATURE_STEPS: readonly TempleStepId[] = TEMPLE_STEP_IDS;

/** 專屬體驗完成後要補滿的五步：整條參拜動線直接算完成。 */
export function templeSignatureSteps(state: TempleSignatureState): TempleStepId[] {
  return state.done ? [...TEMPLE_STEP_IDS] : [];
}

/** 這座古剎的招牌互動種類（`none` 代表走基礎五步）。 */
export function templeSignatureStateKind(templeId: string): TempleSignatureKind {
  return templeSignatureKind(templeId);
}

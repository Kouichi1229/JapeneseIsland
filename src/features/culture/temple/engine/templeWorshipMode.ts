/**
 * 古剎五步參拜動線的純邏輯。
 *
 * 動線順序是「山門一禮 ➔ 常香爐撥煙 ➔ 108 除夜鐘 ➔ 大本堂合掌（不拍手）➔ 納經所領御朱印」，
 * 只能照順序推進：跳步或重複都不會改變進度。3D 感應圈、右側面板與
 * 納經所領印共用同一條規則。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import { TEMPLE_PILGRIMAGE_STEPS, type TempleStepId } from '../../../../data/culture/templePilgrimage';

export type TempleStepState = 'done' | 'current' | 'locked';

/** 古寺五步的狀態：已完成、進行中、尚未解鎖（必須照順序走）。 */
export function templeStepState(stepId: TempleStepId, completed: readonly TempleStepId[]): TempleStepState {
  if (completed.includes(stepId)) return 'done';
  return nextTempleStep(completed) === stepId ? 'current' : 'locked';
}

/** 下一個要走的步驟；五步都完成時回傳 null。 */
export function nextTempleStep(completed: readonly TempleStepId[]): TempleStepId | null {
  const step = TEMPLE_PILGRIMAGE_STEPS.find((entry) => !completed.includes(entry.id));
  return step ? step.id : null;
}

/** 已完成的步驟數（0～5）。 */
export function templeStepCount(completed: readonly TempleStepId[]): number {
  return TEMPLE_PILGRIMAGE_STEPS.filter((entry) => completed.includes(entry.id)).length;
}

/** 五步全部完成（可領御朱印）。 */
export function templePilgrimageComplete(completed: readonly TempleStepId[]): boolean {
  return templeStepCount(completed) === TEMPLE_PILGRIMAGE_STEPS.length;
}

/** 完成一步：只接受「當前這一步」，重複或跳步都不會改變進度。 */
export function completeTempleStep(
  completed: readonly TempleStepId[],
  stepId: TempleStepId,
): TempleStepId[] {
  if (completed.includes(stepId)) return [...completed];
  if (nextTempleStep(completed) !== stepId) return [...completed];
  return [...completed, stepId];
}

export interface TempleStepAdvance {
  /** 按「下一步 →」之後的完成清單。 */
  completed: TempleStepId[];
  /** 按「下一步 →」之後要帶玩家去的步驟；五步都完成時為 null。 */
  next: TempleStepId | null;
  /** 這次點擊是否真的推進了進度（給 UI 判斷要不要播動畫／提示）。 */
  advanced: boolean;
}

/**
 * 「下一步 →」的唯一推進行為。
 *
 * 步驟彈窗的當前步驟可能是：
 * 1. 下一個待完成的步驟 → 標記完成並前進。
 * 2. 已經完成過的步驟（玩家從右側動線回頭重看） → 不重複寫入，直接帶到下一個待完成步驟。
 * 3. 五步都完成 → 停在最後一步，不會回退任何進度。
 *
 * 三種情況都一定會回傳可用的 `next`（或 null），因此 3D 禮儀動作演完之後
 * 「下一步 →」永遠不會卡住。
 */
export function templeStepAdvance(
  completed: readonly TempleStepId[],
  currentStep: TempleStepId,
): TempleStepAdvance {
  const alreadyDone = completed.includes(currentStep);
  const pending = nextTempleStep(completed);
  if (!pending) return { completed: [...completed], next: null, advanced: false };
  if (pending !== currentStep) {
    return { completed: [...completed], next: pending, advanced: false };
  }
  const advanced = completeTempleStep(completed, currentStep);
  return { completed: advanced, next: nextTempleStep(advanced), advanced: !alreadyDone };
}

/**
 * 當前步驟是否「還有下一步可以走」。
 *
 * 步驟彈窗用它決定按鈕要顯示「下一步 →」還是「完成五步參拜」。
 * 只要五步還沒走完就是 true —— 演出 3D 禮儀動作不影響這個值，
 * 所以動作演完之後按鈕一定按得下去；五步全滿才變 false。
 */
export function templeStepAdvanceable(completed: readonly TempleStepId[]): boolean {
  return nextTempleStep(completed) !== null;
}

/**
 * 按「下一步 →」之後，角色走到定點時要不要自動彈出該站視窗。
 *
 * 點「下一步 →」的瞬間彈窗會立刻收合、角色沿參道走向下一站；
 * 只有「這趟走位的目的站」抵達時才會自動彈窗，
 * 玩家自己走進別的感應圈（`pending` 為 null）不受影響。
 */
export function templeArrivalOpensStep(pending: TempleStepId | null, arrived: TempleStepId): boolean {
  return pending !== null && pending === arrived;
}

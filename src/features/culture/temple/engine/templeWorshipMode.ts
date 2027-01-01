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

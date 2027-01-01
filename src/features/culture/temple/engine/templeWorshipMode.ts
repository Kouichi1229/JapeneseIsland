/**
 * 神社・寺院文化島「神佛雙模式」的純邏輯（施工單 2/3 任務 A）。
 *
 * 玩家走過和風連通橋、踏上右區古寺島台之後，右側「參道動線」面板自動切成
 * 古寺五步驟；走回左區神社島台再切回原本的鳥居動線。
 * 模式判定只看玩家的落點，不讀任何 UI 狀態，3D 步行控制器與面板共用同一條規則。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import { TEMPLE_ISLAND, TEMPLE_ISLAND_RECT } from '../../../../data/culture/templeIsland';
import { TEMPLE_PILGRIMAGE_STEPS, type TempleStepId } from '../../../../data/culture/templePilgrimage';
import { insideTempleIsland, templeWalkZone } from './templeIslandWalk';

/** 參拜模式：左區神社（鳥居動線）／右區古寺（山門五步）。 */
export type WorshipMode = 'shrine' | 'temple';

/**
 * 模式切換的 X 門檻：橋東端上岸後就進古寺模式。
 * 取 `TEMPLE_ISLAND.minX` 再往西 0.6m，讓玩家一踩上島台就切換，
 * 但站在橋面上時仍算神社側（還沒踏上寺廟領土）。
 */
export const TEMPLE_MODE_MIN_X = TEMPLE_ISLAND.minX + 0.6;

/** 這一點屬於哪一種參拜模式：踏上古寺島台才算寺廟側，橋面與引道仍算神社側。 */
export function worshipModeAt(x: number, z: number): WorshipMode {
  if (x < TEMPLE_MODE_MIN_X || x > TEMPLE_ISLAND_RECT.x1) return 'shrine';
  return templeWalkZone(x, z) === 'island' && insideTempleIsland(x, z) ? 'temple' : 'shrine';
}

/** 模式是否改變（供步行控制器每幀比對，避免每幀都推狀態）。 */
export function worshipModeChanged(previous: WorshipMode, x: number, z: number): boolean {
  return worshipModeAt(x, z) !== previous;
}

export type TempleStepState = 'done' | 'current' | 'locked';

/** 古寺五步的狀態：已完成、進行中、尚未解鎖（必須照順序走）。 */
export function templeStepState(stepId: TempleStepId, completed: readonly TempleStepId[]): TempleStepState {
  if (completed.includes(stepId)) return 'done';
  const next = nextTempleStep(completed);
  return next === stepId ? 'current' : 'locked';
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

/** 面板標題依模式切換（回傳鍵名，實際文字由語系表提供）。 */
export function worshipPanelKey(mode: WorshipMode): 'temple' | 'shrine' {
  return mode === 'temple' ? 'temple' : 'shrine';
}

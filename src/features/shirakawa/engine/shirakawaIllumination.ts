/**
 * 相逢橋「模擬點燈預覽」的點燈時序（純計算）。
 *
 * 第 6 枚印章之後才會由存檔解鎖正式點燈；本單先提供 `isIlluminated` 開關，
 * 讓兩岸合掌屋的暖金窗光與投射燈由近到遠依序亮起。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import { shirakawaPropsForZone } from '../../../data/shirakawa/worldProps';

export interface ShirakawaIlluminationHouse {
  id: string;
  /** 與橋心的距離（公尺）：越近越先亮。 */
  distance: number;
}

export interface ShirakawaIlluminationStep extends ShirakawaIlluminationHouse {
  delay: number;
  duration: number;
}

/** 點燈序列的節奏：每棟間隔 0.35 秒，單棟 0.6 秒淡入。 */
export const SHIRAKAWA_ILLUMINATION_STEP_SECONDS = 0.35;
export const SHIRAKAWA_ILLUMINATION_FADE_SECONDS = 0.6;

/** 觀眾站在相逢橋南端（z = 12.6）往北看：近岸先亮、對岸最後亮。 */
export const SHIRAKAWA_ILLUMINATION_VIEWER_Z = 12.6;

export const SHIRAKAWA_ILLUMINATION_HOUSES: readonly ShirakawaIlluminationHouse[] = shirakawaPropsForZone('deai_bridge')
  .filter((prop) => prop.kind === 'gassho')
  .map((prop) => ({ id: prop.id, distance: Math.hypot(prop.x, prop.z - SHIRAKAWA_ILLUMINATION_VIEWER_Z) }))
  .sort((a, b) => a.distance - b.distance);

export const SHIRAKAWA_ILLUMINATION_PLAN: readonly ShirakawaIlluminationStep[] =
  SHIRAKAWA_ILLUMINATION_HOUSES.map((house, index) => ({
    ...house,
    delay: index * SHIRAKAWA_ILLUMINATION_STEP_SECONDS,
    duration: SHIRAKAWA_ILLUMINATION_FADE_SECONDS,
  }));

/** 整段點燈演出的總長度（秒）。 */
export const SHIRAKAWA_ILLUMINATION_TOTAL_SECONDS = SHIRAKAWA_ILLUMINATION_PLAN.reduce(
  (total, step) => Math.max(total, step.delay + step.duration),
  0,
);

function smoothstep(value: number): number {
  const clamped = Math.min(1, Math.max(0, value));
  return clamped * clamped * (3 - 2 * clamped);
}

/** 單棟合掌屋在 `elapsed` 秒時的窗光亮度（0～1）。 */
export function shirakawaHouseGlow(
  houseId: string,
  elapsed: number,
  illuminated: boolean,
): number {
  if (!illuminated) return 0;
  const step = SHIRAKAWA_ILLUMINATION_PLAN.find((entry) => entry.id === houseId);
  if (!step) return 0;
  return smoothstep((elapsed - step.delay) / step.duration);
}

/** 整段點燈演出的完成比例（0～1）。 */
export function shirakawaIlluminationProgress(elapsed: number): number {
  return smoothstep(elapsed / Math.max(0.001, SHIRAKAWA_ILLUMINATION_TOTAL_SECONDS));
}

/** 依序亮起的房屋 ID（給 HUD 與測試核對順序）。 */
export function shirakawaIlluminationOrder(): string[] {
  return SHIRAKAWA_ILLUMINATION_PLAN.map((step) => step.id);
}

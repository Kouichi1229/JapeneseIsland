/**
 * 3D 懸浮標籤的距離縮放（純計算，供 `ClampedHtml` 與單元測試共用）。
 *
 * drei 的 `distanceFactor` 只會讓 `<Html>` 依距離等比放大，沒有上限；
 * 玩家貼近 NPC 或景點時，標籤會放大到糊滿手機螢幕。這裡把縮放夾在
 * `minScale`～`maxScale` 之間：`maxScale = 1` 代表維持原本的 CSS 像素大小，
 * 近距離不再持續放大。
 */

/** 一般懸浮標籤的縮放上限：1 為原始 CSS 尺寸。 */
export const FLOAT_LABEL_MAX_SCALE = 1;

/** 遠距離保留的最小縮放，避免標籤縮到看不見。 */
export const FLOAT_LABEL_MIN_SCALE = 0.25;

/** NPC 對話氣泡的最大寬度（CSS px）；氣泡在最大縮放時仍只有這個寬度。 */
export const NPC_BUBBLE_MAX_WIDTH_PX = 240;

export type FloatLabelScaleBounds = {
  min?: number;
  max?: number;
};

/**
 * 夾制標籤縮放。距離為 0、NaN 等極端值時直接回傳上限，
 * 確保任何情況下都不會放大超過 `maxScale`。
 */
export function clampFloatLabelScale(
  scale: number,
  bounds: FloatLabelScaleBounds = {},
): number {
  const max = bounds.max ?? FLOAT_LABEL_MAX_SCALE;
  const min = Math.min(max, bounds.min ?? FLOAT_LABEL_MIN_SCALE);
  if (!Number.isFinite(scale)) return max;
  return Math.min(max, Math.max(min, scale));
}

/** 依相機距離換算標籤縮放：距離等於 `distanceFactor` 時為 1 倍。 */
export function floatLabelScaleAtDistance(
  distance: number,
  distanceFactor: number,
  bounds: FloatLabelScaleBounds = {},
): number {
  const safeDistance = Math.max(distance, 0.05);
  return clampFloatLabelScale(distanceFactor / safeDistance, bounds);
}

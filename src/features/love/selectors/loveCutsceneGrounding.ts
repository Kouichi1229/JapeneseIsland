/**
 * 心動劇場的貼地高度與地面平坦度（純函式）。
 *
 * 地面高度一律由呼叫端注入（場景的 `getLoveGroundHeight`），
 * 讓 features 層不必依賴 components 的 three.js 場景，
 * 但劇場角色與玩家共用同一份計算：任何角度、任何 Lv. 都踩在同一片表面上。
 */
import { LOVE_CUTSCENE_GROUND_OFFSET } from '../constants';

export type LoveGroundHeight = (x: number, z: number) => number;

/** 劇場角色／玩家的實際腳底高度：可站立表面 + 安全貼地偏移。 */
export function loveCutsceneGroundY(x: number, z: number, groundHeight: LoveGroundHeight): number {
  return groundHeight(x, z) + LOVE_CUTSCENE_GROUND_OFFSET;
}

/**
 * 站位周圍的地面平坦度：由內往外取兩圈同心圓樣本，回傳最大與最小高度差。
 * 0 代表完全水平的平台（木棧道甲板／舞台木地板），數值越大代表地面越斜。
 */
export function loveGroundFlatness(
  x: number,
  z: number,
  groundHeight: LoveGroundHeight,
  radius = 0.6,
  samples = 8,
): number {
  let min = groundHeight(x, z);
  let max = min;
  for (let ring = 1; ring <= 2; ring++) {
    const distance = (radius * ring) / 2;
    for (let index = 0; index < samples; index++) {
      const angle = (index / samples) * Math.PI * 2;
      const height = groundHeight(x + Math.cos(angle) * distance, z + Math.sin(angle) * distance);
      if (height < min) min = height;
      if (height > max) max = height;
    }
  }
  return max - min;
}

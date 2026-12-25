/**
 * 戀愛心動島對共用 `WalkSurface` 介面的實作。
 *
 * 地形資料仍留在戀愛島自己的純幾何模組，這裡只做介面綁定：
 * 高度走 `getLoveGroundHeight`，位移走保留滑牆判定的 `resolveLoveWalk`。
 */
import type { WalkSurface } from '../../world/engine/walkSurface';
import { resolveLoveWalk } from '../selectors/loveCollision';
import { getLoveGroundHeight } from '../selectors/loveTerrainHeights';

export const LOVE_WALK_SURFACE: WalkSurface = {
  heightAt: getLoveGroundHeight,
  resolve: resolveLoveWalk,
};

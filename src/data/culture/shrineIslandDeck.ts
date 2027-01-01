/**
 * 神社與御朱印島的島台地坪（純資料）。
 *
 * 神社島是一塊完整的方形和風島台，中央參道一路從大鳥居走到山頂拜殿；
 * 右側海域自成一格的「古剎・除夜鐘島」不再與神社島共用場景，
 * 因此島台恢復左右對稱的寬度，右緣不會留下被海峽切掉的缺口。
 * 本檔不得引入 React、Three.js 或瀏覽器 API。
 */

export interface ShrineDeckRect {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}

export const SHRINE_PLATEAU = {
  minX: -20,
  maxX: 20,
  minZ: -29,
  maxZ: 25,
  centerX: 0,
  centerZ: -2,
  width: 40,
  depth: 54,
} as const;

export const SHRINE_PLATEAU_RECT: ShrineDeckRect = {
  x0: SHRINE_PLATEAU.minX,
  x1: SHRINE_PLATEAU.maxX,
  z0: SHRINE_PLATEAU.minZ,
  z1: SHRINE_PLATEAU.maxZ,
};

/**
 * 金城町石畳道的石板排列（純計算）。
 *
 * 沿 `KINJO_STONE_PATH.centerline` 逐段鋪石板：每一列是橫跨步道的三塊石板，
 * 板面高度直接取 `shuriHillHeightAt`，因此步道一定貼著坡面與平台，
 * 不會浮空也不會陷進土裡。3D 場景與測試共用同一份排列。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import { KINJO_STONE_PATH } from '../../../data/okinawa/kinjoStonePath';
import { shuriHillHeightAt } from './okinawaWalkSurface';

export interface KinjoStoneSlab {
  /** 石板中心的世界座標。 */
  x: number;
  z: number;
  /** 橫跨步道的寬度。 */
  width: number;
  /** 沿路方向的長度。 */
  depth: number;
  /** 板面（上緣）高度。 */
  topY: number;
  /** 沿路方向的朝向 yaw：`(sin yaw, cos yaw)` 為前進方向。 */
  yaw: number;
  /** 石材色階索引（0～2）。 */
  tone: number;
}

/** 每一列的石板寬度比例：三列循環，讓石縫交錯而不是切在同一條線上。 */
const ROW_PATTERNS: readonly (readonly number[])[] = [
  [0.62, 0.64, 0.64],
  [0.64, 0.62, 0.64],
  [0.64, 0.64, 0.62],
];

interface RowStation {
  x: number;
  z: number;
  yaw: number;
}

/** 把每一段中心線切成等距的鋪石列（最後一列正好落在段落終點）。 */
function rowStations(): RowStation[] {
  const spacing = KINJO_STONE_PATH.slabDepth;
  const stations: RowStation[] = [];
  for (const run of KINJO_STONE_PATH.runs) {
    for (let index = 0; index < run.length - 1; index += 1) {
      const from = run[index];
      const to = run[index + 1];
      const length = Math.hypot(to.x - from.x, to.z - from.z);
      if (length < 1e-6) continue;
      const rows = Math.max(1, Math.round(length / spacing));
      const yaw = Math.atan2(to.x - from.x, to.z - from.z);
      for (let row = 0; row < rows; row += 1) {
        const t = (row + 0.5) / rows;
        stations.push({
          x: from.x + (to.x - from.x) * t,
          z: from.z + (to.z - from.z) * t,
          yaw,
        });
      }
    }
  }
  return stations;
}

/** 沿中心線鋪滿石板；回傳每一塊石板的座標、尺寸、板面高度與石材色階。 */
export function kinjoStonePathSlabs(): KinjoStoneSlab[] {
  const { width, slabDepth, jointGap, topLift, tones } = KINJO_STONE_PATH;
  const slabs: KinjoStoneSlab[] = [];
  rowStations().forEach((station, rowIndex) => {
    const pattern = ROW_PATTERNS[rowIndex % ROW_PATTERNS.length];
    const totalGap = jointGap * (pattern.length - 1);
    const ratioSum = pattern.reduce((total, ratio) => total + ratio, 0);
    const widths = pattern.map((ratio) => ((width - totalGap) * ratio) / ratioSum);
    const across = [-(width / 2) + widths[0] / 2];
    for (let index = 1; index < widths.length; index += 1) {
      across.push(across[index - 1] + widths[index - 1] / 2 + jointGap + widths[index] / 2);
    }
    // 前進方向 (sin yaw, cos yaw)，橫向就是 (cos yaw, -sin yaw)。
    const acrossX = Math.cos(station.yaw);
    const acrossZ = -Math.sin(station.yaw);
    widths.forEach((slabWidth, index) => {
      const x = station.x + acrossX * across[index];
      const z = station.z + acrossZ * across[index];
      slabs.push({
        x,
        z,
        width: slabWidth,
        depth: slabDepth,
        topY: shuriHillHeightAt(x, z) + topLift,
        yaw: station.yaw,
        tone: (rowIndex + index) % tones,
      });
    });
  });
  return slabs;
}

/** 模組層級只算一次：石板數量固定，場景每次重繪都拿到同一份排列。 */
export const KINJO_STONE_PATH_SLABS: readonly KinjoStoneSlab[] = kinjoStonePathSlabs();

/** 步道起點（第一塊石板中心），測試用來確認緊鄰「金城町石畳道」木牌。 */
export const KINJO_STONE_PATH_START = KINJO_STONE_PATH_SLABS[0];

/** 步道終點（最後一塊石板中心），落在丘陵平台北緣。 */
export const KINJO_STONE_PATH_END = KINJO_STONE_PATH_SLABS[KINJO_STONE_PATH_SLABS.length - 1];

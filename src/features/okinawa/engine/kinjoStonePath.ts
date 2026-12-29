/**
 * 金城町石畳道的石板排列（純計算）。
 *
 * 沿 `KINJO_STONE_PATH.runs` 逐段鋪石板：每一列是橫跨步道的三塊石板，
 * 板面高度直接取 `shuriHillHeightAt`，因此步道一定貼著地面，
 * 不會浮空也不會陷進土裡。兩側石垣與石燈籠也由同一份資料換算。
 * 3D 場景與測試共用同一份排列。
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

/** 步道終點（最後一塊石板中心）。 */
export const KINJO_STONE_PATH_END = KINJO_STONE_PATH_SLABS[KINJO_STONE_PATH_SLABS.length - 1];

/** 步道中心線的總長（公尺）；長度上限由 `src/tests/okinawa/kinjoStonePath.test.ts` 守住。 */
export const KINJO_STONE_PATH_LENGTH = KINJO_STONE_PATH.runs.reduce((total, run) => {
  let length = 0;
  for (let index = 0; index < run.length - 1; index += 1) {
    length += Math.hypot(run[index + 1].x - run[index].x, run[index + 1].z - run[index].z);
  }
  return total + length;
}, 0);

export interface KinjoStonePathWall {
  /** 石垣中心的世界座標。 */
  x: number;
  z: number;
  /** 沿步道方向的朝向 yaw。 */
  yaw: number;
  /** 沿路方向的長度、橫向厚度與高度。 */
  length: number;
  width: number;
  height: number;
}

export interface KinjoStonePathLantern {
  x: number;
  z: number;
  /** 燈籠所在的步道側（-1 = 木牌那一側）。 */
  side: number;
}

/** 單一段落的長度與前進方向。 */
function runFrame(from: { x: number; z: number }, to: { x: number; z: number }) {
  return {
    length: Math.hypot(to.x - from.x, to.z - from.z),
    yaw: Math.atan2(to.x - from.x, to.z - from.z),
  };
}

/** 沿步道的橫向位移（`side` 正值朝右前進方向的右側）。 */
function acrossPoint(from: { x: number; z: number }, to: { x: number; z: number }, along: number, side: number) {
  const { yaw } = runFrame(from, to);
  const dirX = Math.sin(yaw);
  const dirZ = Math.cos(yaw);
  return {
    x: from.x + dirX * along + Math.cos(yaw) * side,
    z: from.z + dirZ * along - Math.sin(yaw) * side,
  };
}

/** 兩側低矮石垣：依資料的比例切成段落，長度與位置都在這裡算好。 */
export function kinjoStonePathWalls(): KinjoStonePathWall[] {
  const { walls } = KINJO_STONE_PATH;
  const { width } = KINJO_STONE_PATH;
  const offset = width / 2 + walls.gap + walls.width / 2;
  const result: KinjoStonePathWall[] = [];
  for (const run of KINJO_STONE_PATH.runs) {
    for (let index = 0; index < run.length - 1; index += 1) {
      const from = run[index];
      const to = run[index + 1];
      const { length, yaw } = runFrame(from, to);
      for (const span of walls.spans) {
        const spanLength = (span.to - span.from) * length;
        if (spanLength <= 0.1) continue;
        const center = acrossPoint(from, to, (span.from + span.to) / 2 * length, span.side * offset);
        result.push({ x: center.x, z: center.z, yaw, length: spanLength, width: walls.width, height: walls.height });
      }
    }
  }
  return result;
}

/**
 * 和風石燈籠：立在石垣外側，沿每一段步道的 1/3 與 2/3 處點綴。
 * L 型的兩段各自配置兩座，轉角處自然留出一塊小空地。
 */
export function kinjoStonePathLanterns(): KinjoStonePathLantern[] {
  const { lanterns, walls, width } = KINJO_STONE_PATH;
  const offset = width / 2 + walls.gap + walls.width + lanterns.offset;
  const result: KinjoStonePathLantern[] = [];
  KINJO_STONE_PATH.runs.forEach((run, runIndex) => {
    const from = run[0];
    const to = run[run.length - 1];
    const { length } = runFrame(from, to);
    lanterns.stations.forEach((station, index) => {
      const side = lanterns.sides[(index + runIndex) % lanterns.sides.length];
      const point = acrossPoint(from, to, station * length, side * offset);
      result.push({ x: point.x, z: point.z, side });
    });
  });
  return result;
}

export const KINJO_STONE_PATH_WALLS: readonly KinjoStonePathWall[] = kinjoStonePathWalls();
export const KINJO_STONE_PATH_LANTERNS: readonly KinjoStonePathLantern[] = kinjoStonePathLanterns();

/** 步道（含兩側石垣）的包圍盒；測試用來確認不與守禮門、民宿或工坊重疊。 */
export function kinjoStonePathBounds(margin = 0) {
  const xs = KINJO_STONE_PATH_SLABS.flatMap((slab) => [
    slab.x - Math.abs(Math.cos(slab.yaw)) * slab.width / 2 - Math.abs(Math.sin(slab.yaw)) * slab.depth / 2,
    slab.x + Math.abs(Math.cos(slab.yaw)) * slab.width / 2 + Math.abs(Math.sin(slab.yaw)) * slab.depth / 2,
  ]);
  const zs = KINJO_STONE_PATH_SLABS.flatMap((slab) => [
    slab.z - Math.abs(Math.sin(slab.yaw)) * slab.width / 2 - Math.abs(Math.cos(slab.yaw)) * slab.depth / 2,
    slab.z + Math.abs(Math.sin(slab.yaw)) * slab.width / 2 + Math.abs(Math.cos(slab.yaw)) * slab.depth / 2,
  ]);
  return {
    minX: Math.min(...xs) - margin,
    maxX: Math.max(...xs) + margin,
    minZ: Math.min(...zs) - margin,
    maxZ: Math.max(...zs) + margin,
  };
}

/** 點到步道中心線的最短距離（花草、道具與測試共用）。 */
export function distanceToKinjoStonePath(x: number, z: number): number {
  let nearest = Infinity;
  for (const run of KINJO_STONE_PATH.runs) {
    for (let index = 0; index < run.length - 1; index += 1) {
      const from = run[index];
      const to = run[index + 1];
      const dx = to.x - from.x;
      const dz = to.z - from.z;
      const lengthSquared = dx * dx + dz * dz;
      const t = lengthSquared < 1e-9
        ? 0
        : Math.min(1, Math.max(0, ((x - from.x) * dx + (z - from.z) * dz) / lengthSquared));
      nearest = Math.min(nearest, Math.hypot(x - (from.x + dx * t), z - (from.z + dz * t)));
    }
  }
  return nearest;
}

/**
 * 金城町石畳道的石板排列（純計算）。
 *
 * 沿 `KINJO_STONE_PATH.runs` 逐段鋪石板：每一列是橫跨步道的三塊石板，
 * 板面高度直接取 `shuriHillHeightAt`，因此步道一定貼著地面，
 * 不會浮空也不會陷進土裡。兩側只留石燈籠與天然小石塊，古道完全開放。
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

/** 每一列的石板寬度比例：五組循環，大小塊錯落，石縫不會切在同一條線上。 */
const ROW_PATTERNS: readonly (readonly number[])[] = [
  [0.42, 0.78, 0.72],
  [0.74, 0.46, 0.74],
  [0.68, 0.72, 0.48],
  [0.56, 0.82, 0.6],
  [0.8, 0.6, 0.58],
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

/** 步道兩側不再有水泥長牆；保留空清單讓場景與測試共用同一個契約。 */
export const KINJO_STONE_PATH_WALLS: readonly KinjoStonePathWall[] = [];

/**
 * 和風石燈籠：立在步道外側，沿每一段步道的 1/3 與 2/3 處點綴。
 * L 型的兩段各自配置兩座，轉角處自然留出一塊小空地。
 */
export function kinjoStonePathLanterns(): KinjoStonePathLantern[] {
  const { lanterns, width } = KINJO_STONE_PATH;
  const offset = width / 2 + lanterns.offset;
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

export interface KinjoStonePathRock {
  x: number;
  z: number;
  /** 貼地高度（古道全程為 y = 0 的平地）。 */
  y: number;
  scale: number;
  rotation: number;
}

/**
 * 兩側天然小石塊：沿每一段步道每 1.35m 點綴一顆，左右交錯、大小不一，
 * 並自動避開石燈籠與兩端轉角，讓古道兩側保持開放自然。
 */
export function kinjoStonePathRocks(): KinjoStonePathRock[] {
  const { rocks, width } = KINJO_STONE_PATH;
  const base = width / 2 + rocks.offset;
  const lanterns = kinjoStonePathLanterns();
  const result: KinjoStonePathRock[] = [];
  KINJO_STONE_PATH.runs.forEach((run, runIndex) => {
    const from = run[0];
    const to = run[run.length - 1];
    const { length } = runFrame(from, to);
    const count = Math.max(1, Math.floor(length / rocks.spacing));
    for (let index = 0; index < count; index += 1) {
      const along = ((index + 0.5) / count) * length;
      if (along < 0.45 || along > length - 0.45) continue;
      const side = (index + runIndex) % 2 === 0 ? 1 : -1;
      const point = acrossPoint(from, to, along, side * (base + (index % 3) * 0.11));
      const scale = rocks.minScale + (((index * 7 + runIndex * 3) % 5) / 4) * (rocks.maxScale - rocks.minScale);
      // 轉角處兩段步道互相靠近，小石塊要退到「最近一段」的板面外才算乾淨。
      if (distanceToKinjoStonePath(point.x, point.z) < width / 2 + scale) continue;
      if (Math.hypot(point.x - KINJO_STONE_PATH_START.x, point.z - KINJO_STONE_PATH_START.z) < 1.05) continue;
      if (lanterns.some((lantern) => Math.hypot(lantern.x - point.x, lantern.z - point.z) < 0.72)) continue;
      result.push({
        x: point.x,
        z: point.z,
        y: shuriHillHeightAt(point.x, point.z),
        scale,
        rotation: (index * 0.83 + runIndex * 1.27) % (Math.PI * 2),
      });
    }
  });
  return result;
}

export const KINJO_STONE_PATH_LANTERNS: readonly KinjoStonePathLantern[] = kinjoStonePathLanterns();
export const KINJO_STONE_PATH_ROCKS: readonly KinjoStonePathRock[] = kinjoStonePathRocks();

/** 步道石板的包圍盒；測試用來確認不與守禮門、民宿或工坊重疊。 */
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

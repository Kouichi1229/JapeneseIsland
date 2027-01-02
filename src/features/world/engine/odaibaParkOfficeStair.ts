/**
 * 御台場沙盒「管理事務所外梯與 2F 陽台」的走面與碰撞（純數學，禁 three／React）。
 *
 * 舊版外梯只有一排階梯盒、沒有登記行走高度、也沒有任何碰撞箱：
 * 玩家一靠近就半身插進梯身，走上 2F 也踩不到陽台。
 *
 * 這裡把外梯（東側牆面、12 階 × 0.20m）、梯頂平台、2F 陽台（含東側延伸平台）
 * 換算成同一份資料：`getOdaibaParkTerrainHeight` 依它抬升雙腳、
 * `odaibaParkCollision` 依它鋪護欄碰撞圓、3D 幾何與守門測試也讀同一份。
 */
import {
  ODAIBA_PARK_OFFICE as OFFICE,
  ODAIBA_PARK_SURFACE,
} from '../../../data/world/odaibaParkLayout';
import type { RailRun } from './odaibaParkRailing';

const BASE_Y = ODAIBA_PARK_SURFACE.ground;
const RISE = OFFICE.floorHeight / OFFICE.stair.steps;
const RUN = OFFICE.stair.steps * OFFICE.stair.tread;

export type OfficeRect = { minX: number; maxX: number; minZ: number; maxZ: number };

/** 事務所外梯、梯頂平台與 2F 陽台的全部座標（3D、走面與碰撞共用）。 */
export function odaibaParkOfficeFrame() {
  const frontZ = OFFICE.z - OFFICE.depth / 2;
  const backZ = OFFICE.z + OFFICE.depth / 2;
  const stairMinX = OFFICE.x + OFFICE.width / 2;
  const stairMaxX = stairMinX + OFFICE.stairWidth;
  const balconyMaxX = OFFICE.x + OFFICE.width / 2 + OFFICE.balconyExtraEast;
  const stairTopZ = backZ - RUN;
  return {
    baseY: BASE_Y,
    floorY: BASE_Y + OFFICE.floorHeight,
    wallTopY: BASE_Y + OFFICE.floorHeight * OFFICE.storeys,
    frontZ,
    backZ,
    /** 外梯：東側牆面、從後方地面爬升到 2F。 */
    stair: {
      minX: stairMinX,
      maxX: stairMaxX,
      minZ: stairTopZ,
      maxZ: backZ,
      steps: OFFICE.stair.steps,
      rise: RISE,
      tread: OFFICE.stair.tread,
      topY: BASE_Y + OFFICE.floorHeight,
    },
    /** 2F 陽台：正面（−Z）一片，往東再伸出一塊梯頂平台。 */
    balcony: {
      minX: OFFICE.x - OFFICE.width / 2,
      maxX: balconyMaxX,
      minZ: frontZ - OFFICE.balconyDepth,
      maxZ: frontZ,
      topY: BASE_Y + OFFICE.floorHeight,
      /**
       * 陽台兩根落地支撐木柱（正面外緣左右各一根）：3D 幾何、招牌避柱與
       * 守門測試都讀這一份，匾額掛在兩根柱子正中央就不會被木柱貫穿切斷。
       */
      postSize: 0.12,
      posts: [
        { x: OFFICE.x - OFFICE.width / 2 + 0.18, z: frontZ - OFFICE.balconyDepth + 0.18 },
        { x: balconyMaxX - 0.18, z: frontZ - OFFICE.balconyDepth + 0.18 },
      ],
    },
  } as const;
}

const inside = (rect: OfficeRect, x: number, z: number) =>
  x >= rect.minX && x <= rect.maxX && z >= rect.minZ && z <= rect.maxZ;

/** 外梯第 `index` 階的頂面高度（0＝最下面一階）。 */
export function odaibaParkOfficeStairTopY(index: number): number {
  const frame = odaibaParkOfficeFrame();
  const clamped = Math.min(frame.stair.steps, Math.max(1, index + 1));
  return frame.baseY + clamped * frame.stair.rise;
}

/** 外梯走面高度：站在哪一階就回傳哪一階的頂面。 */
export function odaibaParkOfficeStairHeightAt(x: number, z: number): number | null {
  const frame = odaibaParkOfficeFrame();
  if (!inside(frame.stair, x, z)) return null;
  const index = Math.floor((frame.stair.maxZ - z) / frame.stair.tread);
  return odaibaParkOfficeStairTopY(Math.min(frame.stair.steps - 1, Math.max(0, index)));
}

/** 2F 陽台走面高度（與樓梯同高，只有 0m 落差）。 */
export function odaibaParkOfficeBalconyHeightAt(x: number, z: number): number | null {
  const frame = odaibaParkOfficeFrame();
  return inside(frame.balcony, x, z) ? frame.balcony.topY : null;
}

/**
 * 事務所外梯與陽台的扶手線段：外梯東側一道斜扶手，陽台正面、西側與東側各一道，
 * 東側靠梯頂平台的一段留空（唯一的出入口），平台邊緣因此完整閉合。
 */
export function odaibaParkOfficeRailRuns(): RailRun[] {
  const frame = odaibaParkOfficeFrame();
  const height = OFFICE.balconyRail;
  const { stair, balcony } = frame;
  return [
    // 外梯東側扶手：與梯身同一條坡度。
    {
      from: [stair.maxX - 0.08, stair.maxZ],
      to: [stair.maxX - 0.08, stair.minZ],
      fromY: frame.baseY + stair.rise,
      toY: stair.topY,
      height,
    },
    // 陽台正面（−Z）整段。
    {
      from: [balcony.minX + 0.08, balcony.minZ + 0.08],
      to: [balcony.maxX - 0.08, balcony.minZ + 0.08],
      fromY: balcony.topY,
      toY: balcony.topY,
      height,
    },
    // 陽台西側。
    {
      from: [balcony.minX + 0.08, balcony.minZ + 0.08],
      to: [balcony.minX + 0.08, balcony.maxZ - 0.08],
      fromY: balcony.topY,
      toY: balcony.topY,
      height,
    },
    // 陽台東側（靠梯頂平台的一段留空，玩家從這裡走上陽台）。
    {
      from: [balcony.maxX - 0.08, balcony.minZ + 0.08],
      to: [balcony.maxX - 0.08, balcony.maxZ - 0.7],
      fromY: balcony.topY,
      toY: balcony.topY,
      height,
    },
  ];
}

/**
 * 管理事務所「2F 陽台 ＋ 側面外梯」的外框矩形（樹木淨距與守門測試共用）。
 *
 * 陽台往正面（−Z）挑出 1m、外梯再往東伸出一個梯寬，針葉樹只要長在這個框
 * `1.5m` 內就會插進陽台木板與欄杆，因此植栽解算一律以此框為禁區。
 */
export function odaibaParkOfficeEnvelope(): { x: number; z: number; width: number; depth: number; minX: number; maxX: number; minZ: number; maxZ: number } {
  const frame = odaibaParkOfficeFrame();
  const minX = OFFICE.x - OFFICE.width / 2;
  const maxX = frame.stair.maxX;
  const minZ = frame.balcony.minZ;
  const maxZ = OFFICE.z + OFFICE.depth / 2;
  return {
    x: (minX + maxX) / 2,
    z: (minZ + maxZ) / 2,
    width: maxX - minX,
    depth: maxZ - minZ,
    minX,
    maxX,
    minZ,
    maxZ,
  };
}

/**
 * 外梯靠牆側的壁掛扶手線段（貼著事務所東牆，玩家本來就碰不到，因此不配碰撞圓）。
 *
 * 兩側扶手都與梯身同一條坡度，起點與終點分別鎖在首尾兩根垂直立柱的頂端，
 * 不會再往前後多伸出一截變成懸空尖刺。
 */
export function odaibaParkOfficeWallRailRun(): RailRun {
  const frame = odaibaParkOfficeFrame();
  const { stair } = frame;
  return {
    from: [stair.minX + 0.1, stair.maxZ],
    to: [stair.minX + 0.1, stair.minZ],
    fromY: frame.baseY + stair.rise,
    toY: stair.topY,
    height: OFFICE.balconyRail,
  };
}

/** 事務所外梯與陽台稽核（守門測試要求空陣列）。 */
export function odaibaParkOfficeAudit(): string[] {
  const problems: string[] = [];
  const frame = odaibaParkOfficeFrame();
  if (frame.stair.rise > 0.22) problems.push(`外梯每階 ${frame.stair.rise.toFixed(2)}m，超過 0.22m`);
  if (Math.abs(frame.stair.minZ - (frame.balcony.maxZ - 0.04)) > 1e-6) problems.push('梯頂沒有咬住 2F 陽台');
  if (frame.stair.maxX <= frame.balcony.maxX) problems.push('梯頂平台沒有和陽台連成一片');
  if (frame.stair.minX > frame.balcony.maxX) problems.push('外梯沒有貼在陽台東端');
  // 走面連續性：從地面沿著梯心一路走到陽台，每一步的落差都必須 ≤0.22m。
  let previous: number | null = null;
  for (let z = frame.stair.maxZ; z >= frame.balcony.minZ + 0.1; z -= 0.05) {
    const height = odaibaParkOfficeStairHeightAt(frame.stair.minX + 0.4, z)
      ?? odaibaParkOfficeBalconyHeightAt(frame.stair.minX + 0.4, z);
    if (height === null) { problems.push(`外梯走面在 z=${z.toFixed(2)} 中斷`); break; }
    if (previous !== null && Math.abs(height - previous) > 0.22 + 1e-6) {
      problems.push(`外梯走面在 z=${z.toFixed(2)} 出現 ${Math.abs(height - previous).toFixed(2)}m 落差`);
      break;
    }
    previous = height;
  }
  if (frame.balcony.topY - frame.baseY < 2) problems.push('2F 陽台高度不足 2m');
  return problems;
}

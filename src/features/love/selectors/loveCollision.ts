/**
 * 戀愛心動島的碰撞與行走限制（純幾何，不引入 three.js）。
 *
 * `resolveLoveWalk` 保留原本的「滑牆」行為：先試完整位移，再分軸退回，
 * 讓角色沿著牆面滑動而不是整個卡住。
 */
import { LOVE_HIGHLAND, LOVE_SHRINE_LAWN, LOVE_STAGE_STAIR, LOVE_STAIR } from '../../../data/love/island';
import { LOVE_STAGE_BLEACHER } from '../../../data/love/stageBleachers';
import { loveBridgeHeight, isInsideLoveCanal } from './loveCanalGeometry';
import { isLoveBayBlocked, isLoveBeachBlocked, isLoveHighlandWallBlocked } from './loveTerrainRules';

export const LOVE_BOUNDS = { minX: -66, maxX: 66, minZ: -52, maxZ: 57 } as const;

/** 高地南側是斷崖，只能走 6m 寬的石階上下。 */
export function isLoveCliffBlocked(x: number, z: number): boolean {
  return z <= LOVE_STAIR.startZ && z >= LOVE_STAIR.endZ
    && Math.abs(x) <= LOVE_HIGHLAND.maxX
    && Math.abs(x) > LOVE_STAIR.halfWidth + 0.1;
}

type LoveCollider =
  | { kind: 'circle'; x: number; z: number; r: number }
  | { kind: 'box'; x: number; z: number; halfW: number; halfD: number; rot?: number };

/** 全島建築物、攤位、噴水池、舞台音箱、樹幹與圍欄的包圍盒碰撞體（含 0.35m 角色半徑緩衝）。 */
const LOVE_COLLIDERS: LoveCollider[] = [
  // 心動廣場＆碼頭區
  { kind: 'circle', x: 0, z: 35, r: 3.45 }, // 噴水池
  { kind: 'circle', x: -13.5, z: 25, r: 2.35 }, // 圓形花壇
  { kind: 'circle', x: 13.5, z: 25, r: 2.35 },
  { kind: 'circle', x: -13.5, z: 43, r: 2.35 },
  { kind: 'circle', x: 13.5, z: 43, r: 2.35 },
  { kind: 'box', x: -12.5, z: 43.5, halfW: 2.45, halfD: 1.75, rot: 0.55 }, // 觀光案內所小木屋
  { kind: 'box', x: -6.2, z: 46.5, halfW: 1.05, halfD: 0.68, rot: -0.35 }, // 冰淇淋餐車
  { kind: 'box', x: 8.6, z: 29.5, halfW: 1.4, halfD: 0.4, rot: -0.55 }, // 戀愛公告欄
  { kind: 'box', x: -4.4, z: 30.6, halfW: 1.15, halfD: 0.5, rot: Math.PI * 0.75 }, // 噴水池長椅
  { kind: 'box', x: 4.4, z: 30.6, halfW: 1.15, halfD: 0.5, rot: -Math.PI * 0.75 },
  { kind: 'box', x: -4.8, z: 39.2, halfW: 1.15, halfD: 0.5, rot: Math.PI * 0.25 },
  { kind: 'box', x: 4.8, z: 39.2, halfW: 1.15, halfD: 0.5, rot: -Math.PI * 0.25 },
  { kind: 'circle', x: -17, z: 40, r: 0.85 },
  { kind: 'circle', x: 17, z: 40, r: 0.85 },
  { kind: 'circle', x: -17, z: 27, r: 0.85 },
  { kind: 'circle', x: 17, z: 27, r: 0.85 },
  { kind: 'circle', x: -9.5, z: 31.8, r: 0.3 }, // 廣場燈串木柱
  { kind: 'circle', x: 9.5, z: 31.8, r: 0.3 },
  { kind: 'circle', x: 27, z: -4, r: 0.26 }, // 運河燈籠天幕木柱
  { kind: 'circle', x: 35, z: -4, r: 0.26 },
  { kind: 'circle', x: 27, z: 33.2, r: 0.26 },
  { kind: 'circle', x: 35, z: 33.2, r: 0.26 },
  { kind: 'box', x: -14, z: 50, halfW: 7.2, halfD: 0.3 }, // 圍欄
  { kind: 'box', x: 14, z: 50, halfW: 7.2, halfD: 0.3 },
  { kind: 'box', x: -14, z: 18.2, halfW: 5.2, halfD: 0.3 },
  { kind: 'box', x: 16, z: 16.2, halfW: 5.2, halfD: 0.3 },
  { kind: 'circle', x: -19.5, z: 34, r: 0.7 }, // 櫻花樹幹
  { kind: 'circle', x: 19.5, z: 34, r: 0.7 },
  { kind: 'circle', x: -7.5, z: 12, r: 0.65 },
  { kind: 'circle', x: 7.5, z: 12, r: 0.65 },
  { kind: 'circle', x: -8.5, z: -4, r: 0.65 },
  { kind: 'circle', x: 8.5, z: -4, r: 0.65 },

  // 左翼海岸區
  { kind: 'box', x: -44, z: 16, halfW: 2.35, halfD: 1.3, rot: 0.18 }, // 咖啡餐車
  { kind: 'circle', x: -47, z: 6, r: 1.35 }, // 陽傘桌椅組
  { kind: 'circle', x: -50, z: 24, r: 1.35 },
  { kind: 'circle', x: -43, z: 31, r: 1.35 },
  { kind: 'box', x: -54, z: 19, halfW: 1.45, halfD: 0.85, rot: 0.45 }, // 海灘鞦韆
  { kind: 'box', x: -39.3, z: 16.4, halfW: 1.15, halfD: 0.5, rot: -Math.PI / 2 }, // 木棧道海景長椅
  { kind: 'box', x: -39.8, z: 4, halfW: 8.2, halfD: 0.3, rot: Math.PI / 2 }, // 木棧道圍欄
  { kind: 'box', x: -39.8, z: 28, halfW: 6.2, halfD: 0.3, rot: Math.PI / 2 },
  { kind: 'circle', x: -32, z: 14, r: 0.65 }, // 櫻花樹幹
  { kind: 'circle', x: -32, z: 29, r: 0.7 },
  { kind: 'circle', x: -33, z: -2, r: 0.65 },

  // 北側結緣神社區
  { kind: 'box', x: 0, z: -40, halfW: 5.2, halfD: 3.75 }, // 神社本殿
  { kind: 'box', x: -13, z: -31, halfW: 2.5, halfD: 0.4, rot: 0.55 }, // 繪馬牆
  { kind: 'box', x: 13, z: -34.2, halfW: 1.1, halfD: 0.45, rot: -0.9 }, // 茶席長椅
  { kind: 'box', x: 10.4, z: -36.6, halfW: 1.1, halfD: 0.45, rot: -0.3 },
  { kind: 'box', x: -13.5, z: -14.2, halfW: 8.2, halfD: 0.3 }, // 懸崖圍欄
  { kind: 'box', x: 13.5, z: -14.2, halfW: 8.2, halfD: 0.3 },
  { kind: 'circle', x: 16, z: -39, r: 0.8 }, // 櫻花神木樹幹
  { kind: 'circle', x: -17.5, z: -40, r: 0.7 },
  { kind: 'circle', x: -18.5, z: -24, r: 0.65 },
  { kind: 'circle', x: 18.5, z: -24, r: 0.65 },

  // 右翼運河商店街
  { kind: 'box', x: 48, z: 21, halfW: 1.85, halfD: 1.2, rot: -Math.PI / 2 }, // 屋台攤位
  { kind: 'box', x: 48, z: 10, halfW: 1.85, halfD: 1.2, rot: -Math.PI / 2 },
  { kind: 'box', x: 49, z: 6, halfW: 1.85, halfD: 1.2, rot: -Math.PI / 2 },
  { kind: 'box', x: 48, z: -2, halfW: 1.85, halfD: 1.2, rot: -Math.PI / 2 },
  { kind: 'box', x: 28, z: 26, halfW: 1.85, halfD: 1.2, rot: Math.PI / 2 },
  { kind: 'box', x: 55, z: 30, halfW: 2.75, halfD: 2.0, rot: -0.35 }, // 古書店
  { kind: 'box', x: 44, z: 32, halfW: 1.1, halfD: 0.45, rot: Math.PI }, // 長椅
  { kind: 'box', x: 52, z: -6, halfW: 1.1, halfD: 0.45 },
  { kind: 'box', x: 56.5, z: 7, halfW: 5.2, halfD: 0.3, rot: Math.PI / 2 }, // 圍欄
  { kind: 'circle', x: 56, z: 16, r: 0.7 }, // 櫻花樹幹
  { kind: 'circle', x: 56, z: -4, r: 0.7 },
  { kind: 'circle', x: 24.5, z: 32, r: 0.65 },

  // 東南角星光舞台
  { kind: 'box', x: 38, z: -29.3, halfW: 6.4, halfD: 0.45 }, // 舞台背景牆
  { kind: 'box', x: 33.8, z: -26.2, halfW: 0.6, halfD: 0.55 }, // 舞台左音箱
  { kind: 'box', x: 42.2, z: -26.2, halfW: 0.6, halfD: 0.55 }, // 舞台右音箱
  // 兩階木棧看台：碰撞箱由 data/love/stageBleachers 的台面尺寸換算，
  // 前排貼地低台與後排封板高台各一個，含 0.15～0.2m 角色半徑緩衝。
  {
    kind: 'box',
    x: LOVE_STAGE_BLEACHER.centerX,
    z: LOVE_STAGE_BLEACHER.front.z,
    halfW: LOVE_STAGE_BLEACHER.front.width / 2 + 0.15,
    halfD: LOVE_STAGE_BLEACHER.front.depth / 2 + 0.2,
  },
  {
    kind: 'box',
    x: LOVE_STAGE_BLEACHER.centerX,
    z: LOVE_STAGE_BLEACHER.back.z,
    halfW: LOVE_STAGE_BLEACHER.back.width / 2 + 0.15,
    halfD: LOVE_STAGE_BLEACHER.back.depth / 2 + 0.2,
  },
  // 看台左右兩端的星光燈柱。
  { kind: 'circle', x: LOVE_STAGE_BLEACHER.centerX - LOVE_STAGE_BLEACHER.postOffsetX, z: LOVE_STAGE_BLEACHER.front.z, r: LOVE_STAGE_BLEACHER.postRadius },
  { kind: 'circle', x: LOVE_STAGE_BLEACHER.centerX + LOVE_STAGE_BLEACHER.postOffsetX, z: LOVE_STAGE_BLEACHER.front.z, r: LOVE_STAGE_BLEACHER.postRadius },
  { kind: 'box', x: 28, z: -40.5, halfW: 4.2, halfD: 0.3 }, // 舞台後圍欄
  { kind: 'box', x: 48, z: -40.5, halfW: 4.2, halfD: 0.3 },
  { kind: 'circle', x: 26.5, z: -34, r: 0.65 }, // 櫻花樹幹
  { kind: 'circle', x: 49.5, z: -34, r: 0.65 },

  // 星光舞台側上山木階梯的扶手與頂端平台護欄（防止從階梯側邊摔落）
  { kind: 'box', x: LOVE_STAGE_STAIR.maxX + 0.02, z: -22.0, halfW: 0.2, halfD: 7.6 },
  { kind: 'box', x: 25.7, z: LOVE_STAGE_STAIR.landingMinZ - 0.16, halfW: 2.1, halfD: 0.16 },

  // 紅結神社拜殿後方草坪外圍木柵欄（擋住斷崖邊緣）
  { kind: 'box', x: 0, z: LOVE_SHRINE_LAWN.minZ - 0.18, halfW: 19.2, halfD: 0.22 },
  { kind: 'box', x: LOVE_SHRINE_LAWN.minX + 0.18, z: -47.2, halfW: 0.22, halfD: 3.5 },
  { kind: 'box', x: LOVE_SHRINE_LAWN.maxX - 0.18, z: -47.2, halfW: 0.22, halfD: 3.5 },
];

function hitsCollider(x: number, z: number, col: LoveCollider): boolean {
  if (col.kind === 'circle') {
    return Math.hypot(x - col.x, z - col.z) < col.r;
  }
  const dx = x - col.x;
  const dz = z - col.z;
  if (!col.rot) {
    return Math.abs(dx) < col.halfW && Math.abs(dz) < col.halfD;
  }
  // Three.js rotation.y = rot transforms local (lx, lz) -> world (lx*cos + lz*sin, -lx*sin + lz*cos)
  const cos = Math.cos(col.rot);
  const sin = Math.sin(col.rot);
  const lx = dx * cos - dz * sin;
  const lz = dx * sin + dz * cos;
  return Math.abs(lx) < col.halfW && Math.abs(lz) < col.halfD;
}

/** 玩家是否能站在這個座標；橋面、石階、木階梯與沙灘例外。 */
export function isLoveBlocked(x: number, z: number): boolean {
  if (x < LOVE_BOUNDS.minX || x > LOVE_BOUNDS.maxX || z < LOVE_BOUNDS.minZ || z > LOVE_BOUNDS.maxZ) return true;
  if (isLoveBeachBlocked(x)) return true;
  if (isLoveBayBlocked(x, z)) return true;
  if (isLoveHighlandWallBlocked(x, z)) return true;
  if (isLoveCliffBlocked(x, z)) return true;
  if (isInsideLoveCanal(x, z) && loveBridgeHeight(x, z) === null) return true;
  for (const col of LOVE_COLLIDERS) {
    if (hitsCollider(x, z, col)) return true;
  }
  return false;
}

export function resolveLoveWalk(fromX: number, fromZ: number, toX: number, toZ: number): { x: number; z: number } {
  if (!isLoveBlocked(toX, toZ)) return { x: toX, z: toZ };
  if (!isLoveBlocked(toX, fromZ)) return { x: toX, z: fromZ };
  if (!isLoveBlocked(fromX, toZ)) return { x: fromX, z: toZ };
  return { x: fromX, z: fromZ };
}

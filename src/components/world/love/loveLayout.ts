/**
 * 戀愛心動島的純幾何：高度、邊界與運河碰撞。
 *
 * 這裡不引入 three.js，讓單元測試可以直接驗證走道連通與高度；
 * 場景元件只負責把這些數值畫成 mesh。
 */
import { LOVE_NPC_BY_ID, type LoveNpcSpec } from '../../../data/love/npcs';
import { loveDateStaging } from '../../../features/love/selectors/loveDateSpotStaging';
import {
  isLoveBayBlocked,
  isLoveBeachBlocked,
  isLoveHighlandWallBlocked,
  loveBoardwalkHeight,
  loveShrineLawnHeight,
  loveStageStairHeight,
} from '../../../features/love/selectors/loveTerrainRules';
import type { LoveNpcId } from '../../../features/love/types';
import {
  LOVE_BRIDGES,
  LOVE_CANAL_PATH,
  LOVE_CANAL,
  LOVE_COAST,
  LOVE_DOCK_END_Z,
  LOVE_HIGHLAND,
  LOVE_PLAZA_RADIUS,
  LOVE_SAND_SURFACE_Y,
  LOVE_SHRINE_LAWN,
  LOVE_STAGE,
  LOVE_STAGE_PLATFORM,
  LOVE_STAGE_STAIR,
  LOVE_STAGE_STEP,
  LOVE_STAGE_SINGER,
  LOVE_STAIR,
  LOVE_ZONES,
  type LoveZoneId,
} from '../../../data/love/island';

export {
  LOVE_BOARDWALK_SURFACE_Y,
  LOVE_COAST,
  LOVE_HIGHLAND,
  LOVE_SAND_SURFACE_Y,
  LOVE_STAGE,
  LOVE_STAGE_STAIR,
} from '../../../data/love/island';

/**
 * Live 演唱時的歌手站位：固定在舞台中央麥克風前、面向 +Z 觀眾側，
 * 由 `performing` 律動帶動全身，不參與一般巡遊排班。
 */
export function loveStageSingerSpec(npcId: LoveNpcId): LoveNpcSpec | null {
  const spec = LOVE_NPC_BY_ID.get(npcId);
  if (!spec) return null;
  return { ...spec, position: [LOVE_STAGE_SINGER.x, LOVE_STAGE_SINGER.z], rotation: 0, stationary: true };
}

export const LOVE_BOUNDS = { minX: -66, maxX: 66, minZ: -52, maxZ: 57 } as const;
export const LOVE_SPAWN: [number, number] = [0, 48];
export const LOVE_WATER_Y = -0.42;
/** 紅橋木板半厚：碰撞高度回傳的是「可站立頂面」，不是板子中心。 */
export const LOVE_BRIDGE_PLANK_HALF_THICKNESS = 0.07;

export function loveCanalLength(): number {
  let total = 0;
  for (let i = 1; i < LOVE_CANAL_PATH.length; i++) {
    const [ax, az] = LOVE_CANAL_PATH[i - 1];
    const [bx, bz] = LOVE_CANAL_PATH[i];
    total += Math.hypot(bx - ax, bz - az);
  }
  return total;
}

/** 依 0～1 參數取得運河中心線上的點。 */
export function loveCanalPointAt(t: number): { x: number; z: number; tangent: { x: number; z: number } } {
  const total = loveCanalLength();
  let target = Math.min(1, Math.max(0, t)) * total;
  for (let i = 1; i < LOVE_CANAL_PATH.length; i++) {
    const [ax, az] = LOVE_CANAL_PATH[i - 1];
    const [bx, bz] = LOVE_CANAL_PATH[i];
    const length = Math.hypot(bx - ax, bz - az);
    if (target <= length || i === LOVE_CANAL_PATH.length - 1) {
      const ratio = length === 0 ? 0 : target / length;
      return {
        x: ax + (bx - ax) * ratio,
        z: az + (bz - az) * ratio,
        tangent: { x: (bx - ax) / (length || 1), z: (bz - az) / (length || 1) },
      };
    }
    target -= length;
  }
  const [x, z] = LOVE_CANAL_PATH[0];
  return { x, z, tangent: { x: 0, z: 1 } };
}

export const LOVE_BRIDGE_POINTS = LOVE_BRIDGES.map((t) => loveCanalPointAt(t));

function distanceToSegment(px: number, pz: number, ax: number, az: number, bx: number, bz: number) {
  const dx = bx - ax;
  const dz = bz - az;
  const lengthSq = dx * dx + dz * dz;
  const t = lengthSq === 0 ? 0 : Math.min(1, Math.max(0, ((px - ax) * dx + (pz - az) * dz) / lengthSq));
  return Math.hypot(px - (ax + dx * t), pz - (az + dz * t));
}

export function distanceToLoveCanal(x: number, z: number): number {
  let best = Infinity;
  for (let i = 1; i < LOVE_CANAL_PATH.length; i++) {
    const [ax, az] = LOVE_CANAL_PATH[i - 1];
    const [bx, bz] = LOVE_CANAL_PATH[i];
    best = Math.min(best, distanceToSegment(x, z, ax, az, bx, bz));
  }
  return best;
}

/** 位在太鼓橋上時回傳「橋板可站立頂面」高度，否則回傳 null。 */
export function loveBridgeHeight(x: number, z: number): number | null {
  for (const bridge of LOVE_BRIDGE_POINTS) {
    const along = (x - bridge.x) * bridge.tangent.x + (z - bridge.z) * bridge.tangent.z;
    const across = Math.abs((x - bridge.x) * bridge.tangent.z - (z - bridge.z) * bridge.tangent.x);
    if (Math.abs(along) <= 2.0 && across <= 3.6) {
      return 0.16 + Math.cos((across / 3.6) * Math.PI * 0.5) * 0.52 + LOVE_BRIDGE_PLANK_HALF_THICKNESS;
    }
  }
  return null;
}

function insideRect(x: number, z: number, minX: number, maxX: number, minZ: number, maxZ: number) {
  return x >= minX && x <= maxX && z >= minZ && z <= maxZ;
}

/** 18 階石階：從廣場 z=-13 平滑線性爬升到高地 z=-23。 */
export function loveStairHeight(x: number, z: number): number | null {
  if (Math.abs(x) > LOVE_STAIR.halfWidth + 0.1 || z > LOVE_STAIR.startZ || z < LOVE_STAIR.endZ) return null;
  const ratio = (LOVE_STAIR.startZ - z) / (LOVE_STAIR.startZ - LOVE_STAIR.endZ);
  return Math.min(1, Math.max(0, ratio)) * LOVE_STAIR.height;
}

/** 夜海星光舞台：面向觀眾的 +Z 半圓木地板與外圈階梯；不在舞台範圍時回傳 null。 */
export function loveStageHeight(x: number, z: number): number | null {
  const dx = x - LOVE_STAGE_PLATFORM.x;
  const dz = z - LOVE_STAGE_PLATFORM.z;
  // 舞台是面向觀眾的 +Z 半圓；背板後方（dz < 0）仍是海灣鋪面。
  if (dz < 0) return null;
  const distance = Math.hypot(dx, dz);
  if (distance <= LOVE_STAGE_PLATFORM.radius) return LOVE_STAGE_PLATFORM.y;
  if (distance <= LOVE_STAGE_STEP.radius) return LOVE_STAGE_STEP.y;
  return null;
}

export function getLoveGroundHeight(x: number, z: number): number {
  const bridge = loveBridgeHeight(x, z);
  if (bridge !== null) return bridge;

  const stair = loveStairHeight(x, z);
  if (stair !== null) return stair;

  const stage = loveStageHeight(x, z);
  if (stage !== null) return stage;

  // 星光舞台旁的上山木階梯與頂端平台，必須比高地矩形先判斷。
  const stageStair = loveStageStairHeight(x, z);
  if (stageStair !== null) return stageStair;

  // 拜殿後方草坪的草皮頂面比高地基準高 2cm，避免角色陷進草坡。
  const lawn = loveShrineLawnHeight(x, z);
  if (lawn !== null) return lawn;

  if (insideRect(x, z, LOVE_HIGHLAND.minX, LOVE_HIGHLAND.maxX, LOVE_HIGHLAND.minZ, LOVE_HIGHLAND.maxZ)) {
    return LOVE_STAIR.height;
  }

  if (insideRect(x, z, LOVE_STAGE.minX, LOVE_STAGE.maxX, LOVE_STAGE.minZ, LOVE_STAGE.maxZ)) {
    return LOVE_STAGE.y;
  }

  // 沙灘與木棧道各自是一整片水平 mesh，高度必須回傳實際頂面，
  // 否則 shion／haru 會陷進沙裡、走上木棧道又浮空。
  const boardwalk = loveBoardwalkHeight(x, z);
  if (boardwalk !== null) return boardwalk;
  if (z >= LOVE_COAST.minZ && z <= LOVE_COAST.maxZ && x < LOVE_COAST.boardwalkOuterX) {
    return LOVE_SAND_SURFACE_Y;
  }

  return 0;
}

/** 高地南側是斷崖，只能走 6m 寬的石階上下。 */
export function isLoveCliffBlocked(x: number, z: number): boolean {
  return z <= LOVE_STAIR.startZ && z >= LOVE_STAIR.endZ
    && Math.abs(x) <= LOVE_HIGHLAND.maxX
    && Math.abs(x) > LOVE_STAIR.halfWidth + 0.1;
}

export function isInsideLoveCanal(x: number, z: number): boolean {
  return distanceToLoveCanal(x, z) < LOVE_CANAL.halfWidth + 0.35;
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
  { kind: 'box', x: 0, z: -34.85, halfW: 0.9, halfD: 0.55 }, // 賽錢箱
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
  { kind: 'box', x: 38, z: -15.5, halfW: 6.6, halfD: 0.65 }, // 觀眾席長椅三層
  { kind: 'box', x: 38, z: -12.9, halfW: 6.0, halfD: 0.65 },
  { kind: 'box', x: 38, z: -10.3, halfW: 5.4, halfD: 0.65 },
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

export function loveZoneAt(x: number, z: number): LoveZoneId | null {
  if (Math.hypot(x, z - 35) <= LOVE_PLAZA_RADIUS) return 'dock';
  for (const zone of LOVE_ZONES) {
    const [cx, cz] = zone.center;
    const [width, depth] = zone.size;
    if (insideRect(x, z, cx - width / 2, cx + width / 2, cz - depth / 2, cz + depth / 2)) return zone.id;
  }
  return null;
}

/**
 * 心動劇場傳送站位：用場景的真實地面高度與碰撞體檢查兩個站點。
 * 不合法的資料（落水／卡進家具／高低差）一律回傳 null，由場景拒絕演出。
 */
export function loveCutscenePlacement(npcId: LoveNpcId) {
  const staging = loveDateStaging(npcId, getLoveGroundHeight, isLoveBlocked);
  if (!staging || staging.blocked || !staging.level) return null;
  return staging;
}

/** 碼頭末端與五個區塊的傳送點；雷達面板與測試會共用。 */
export const LOVE_LANDMARKS = [
  { id: 'dock', name: '心動廣場噴水池', x: 0, z: 40.2 },
  { id: 'dock-end', name: '木棧道碼頭末端', x: 0, z: LOVE_DOCK_END_Z },
  { id: 'coast', name: '海風露天咖啡廳', x: -41, z: 15 },
  { id: 'shrine', name: '結緣神社本殿', x: 0, z: -30 },
  { id: 'market', name: '運河祭典街', x: 43, z: 12 },
  { id: 'stage', name: '星光舞台', x: 38, z: -27 },
] as const;

export function loveTeleportPoint(id: string): { x: number; z: number } | null {
  const landmark = LOVE_LANDMARKS.find((entry) => entry.id === id);
  return landmark ? { x: landmark.x, z: landmark.z } : null;
}

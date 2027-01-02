/**
 * 好古園（池泉迴遊庭園）的實體碰撞與佈局稽核（純計算）。
 *
 * 三條規則：
 * 1. 深水區：曲水錦鯉池的每一個水窪都是不可踏入的圓形碰撞，
 *    玩家只能沿自然疊石岸邊繞行。
 * 2. 茶室與圍牆：數寄屋牆體、緣側與築地塀全部是實體，貼著牆也走不進去。
 * 3. 不落海：池畔、茶室、圍牆與整座庭園都必須落在島台草地之內，
 *    `kokoGardenAudit` 會回報任何越界的量體（3D 與測試共用同一份判定）。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import {
  KOKO_GARDEN_DETAILS,
  KOKO_GARDEN_FLORA,
  KOKO_GARDEN_ORIGIN,
  KOKO_GARDEN_POND,
  KOKO_GARDEN_WALL,
  KOKO_TEA_HOUSE,
} from '../../../data/world/himejiLayout';

export interface GardenObstacle {
  x: number;
  z: number;
  radius: number;
}

/** 玩家碰撞半徑（公尺）：與島上其它碰撞箱相同的緩衝。 */
export const KOKO_GARDEN_CLEARANCE = 0.28;

/** 庭園局部座標 → 島台本地座標。 */
export function kokoGardenToIsland(x: number, z: number, origin = KOKO_GARDEN_ORIGIN): { x: number; z: number } {
  return { x: origin[0] + x, z: origin[1] + z };
}

/** 曲水錦鯉池的深水區：每個水窪都是一顆圓形碰撞。 */
export function kokoGardenPondObstacles(origin = KOKO_GARDEN_ORIGIN): GardenObstacle[] {
  return KOKO_GARDEN_POND.lumps.map((lump) => ({
    x: origin[0] + lump.x,
    z: origin[1] + lump.z,
    radius: lump.radius,
  }));
}

/** 茶室數寄屋的牆體與緣側：沿屋身長軸排三顆圓形碰撞。 */
export function kokoGardenTeaHouseObstacles(origin = KOKO_GARDEN_ORIGIN): GardenObstacle[] {
  const house = KOKO_TEA_HOUSE;
  const cos = Math.cos(house.yaw);
  const sin = Math.sin(house.yaw);
  const halfWidth = house.width / 2 + house.engawa;
  const radius = house.depth / 2 + 0.04;
  return [-halfWidth * 0.62, 0, halfWidth * 0.62].map((offset) => ({
    x: origin[0] + house.x + cos * offset,
    z: origin[1] + house.z - sin * offset,
    radius,
  }));
}

/** 築地塀（庭園圍牆）：沿牆長每 0.4m 排一顆碰撞圓，牆頭不會被穿過去。 */
export function kokoGardenWallObstacles(origin = KOKO_GARDEN_ORIGIN): GardenObstacle[] {
  const obstacles: GardenObstacle[] = [];
  const radius = KOKO_GARDEN_WALL.thickness / 2 + 0.06;
  for (const section of KOKO_GARDEN_WALL.sections) {
    const cos = Math.cos(section.yaw);
    const sin = Math.sin(section.yaw);
    const count = Math.max(2, Math.round(section.length / 0.4));
    for (let index = 0; index < count; index += 1) {
      const offset = -section.length / 2 + (section.length * (index + 0.5)) / count;
      obstacles.push({
        x: origin[0] + section.x + cos * offset,
        z: origin[1] + section.z - sin * offset,
        radius,
      });
    }
  }
  return obstacles;
}

/**
 * 庭園點景的實體碰撞：石水鉢、六角笠石燈籠、竹製添水與低矮杜鵑花叢。
 * 這些都是貼地的實心量體，玩家撞上去就停住，不會走穿石盆或竹筒。
 */
export function kokoGardenDetailObstacles(origin = KOKO_GARDEN_ORIGIN): GardenObstacle[] {
  const detail = KOKO_GARDEN_DETAILS;
  return [
    { x: origin[0] + detail.waterBasin.x, z: origin[1] + detail.waterBasin.z, radius: detail.waterBasin.radius + 0.06 },
    { x: origin[0] + detail.hexLantern.x, z: origin[1] + detail.hexLantern.z, radius: 0.22 * detail.hexLantern.scale },
    { x: origin[0] + detail.shishiOdoshi.x, z: origin[1] + detail.shishiOdoshi.z, radius: 0.3 },
    ...detail.azaleas.map((azalea) => ({
      x: origin[0] + azalea.x,
      z: origin[1] + azalea.z,
      radius: 0.24 * azalea.scale,
    })),
  ];
}

/** 好古園的全部實體碰撞（水池深水區 ＋ 茶室牆體 ＋ 圍牆 ＋ 庭園點景）。 */
export function kokoGardenObstacles(origin = KOKO_GARDEN_ORIGIN): GardenObstacle[] {
  return [
    ...kokoGardenPondObstacles(origin),
    ...kokoGardenTeaHouseObstacles(origin),
    ...kokoGardenWallObstacles(origin),
    ...kokoGardenDetailObstacles(origin),
  ];
}

export interface KokoGardenAudit {
  ok: boolean;
  violations: string[];
}

/**
 * 佈局稽核：庭園每個量體（水池、茶室、圍牆、植栽）都必須落在島台草地內，
 * 且水池不得與茶室本體重疊；`islandRadius` 由呼叫端給（含島緣淨距）。
 */
export function kokoGardenAudit(islandRadius: number, origin = KOKO_GARDEN_ORIGIN): KokoGardenAudit {
  const violations: string[] = [];
  const outward = (x: number, z: number) => Math.hypot(origin[0] + x, origin[1] + z);
  const points: Array<{ id: string; x: number; z: number; radius: number }> = [
    ...KOKO_GARDEN_POND.lumps.map((lump, index) => ({ id: `pond-${index}`, ...lump })),
    {
      id: 'tea-house',
      x: KOKO_TEA_HOUSE.x,
      z: KOKO_TEA_HOUSE.z,
      radius: Math.hypot(KOKO_TEA_HOUSE.width, KOKO_TEA_HOUSE.depth) / 2,
    },
    ...KOKO_GARDEN_WALL.sections.map((section, index) => ({
      id: `wall-${index}`,
      x: section.x,
      z: section.z,
      radius: section.length / 2 + KOKO_GARDEN_WALL.thickness,
    })),
    ...KOKO_GARDEN_FLORA.pines.map((pine, index) => ({ id: `pine-${index}`, ...pine, radius: 0.4 * pine.scale })),
    ...KOKO_GARDEN_FLORA.maples.map((maple, index) => ({ id: `maple-${index}`, ...maple, radius: 0.36 * maple.scale })),
    ...kokoGardenDetailObstacles(origin).map((obstacle, index) => ({
      id: `detail-${index}`,
      x: obstacle.x - origin[0],
      z: obstacle.z - origin[1],
      radius: obstacle.radius,
    })),
  ];
  for (const point of points) {
    if (outward(point.x, point.z) + point.radius > islandRadius + 1e-6) {
      violations.push(`${point.id} 越過島台邊緣（${(outward(point.x, point.z) + point.radius).toFixed(2)}m）`);
    }
  }
  for (const [index, lump] of KOKO_GARDEN_POND.lumps.entries()) {
    const distance = Math.hypot(lump.x - KOKO_TEA_HOUSE.x, lump.z - KOKO_TEA_HOUSE.z);
    if (distance < lump.radius + Math.min(KOKO_TEA_HOUSE.width, KOKO_TEA_HOUSE.depth) / 2) {
      violations.push(`pond-${index} 與茶室本體重疊`);
    }
  }
  return { ok: violations.length === 0, violations };
}

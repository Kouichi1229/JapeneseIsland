import type { Island, IslandSeason } from '../../types';

export const SEASON_STYLE = {
  spring: { grass: '#9bbf83', rim: '#d7b3b4', flower: '#edacc0', icon: '🌸', label: '春' },
  summer: { grass: '#69a95d', rim: '#79c0bd', flower: '#f3d35d', icon: '🌿', label: '夏' },
  autumn: { grass: '#bd9b55', rim: '#d28b50', flower: '#d95f38', icon: '🍁', label: '秋' },
  winter: { grass: '#e7eff0', rim: '#a8c5d6', flower: '#f9fcff', icon: '❄️', label: '冬' },
} as const satisfies Record<IslandSeason, { grass: string; rim: string; flower: string; icon: string; label: string }>;

export const ACTOR_RADIUS = 0.28;

/** 島嶼草地表面高度（島嶼本地座標）。 */
export const ISLAND_SURFACE_Y = 0.56;
/** 地理島全像投影在觀光模式中的懸浮高度（島嶼區域座標）。 */
export const GEOGRAPHY_HOLOGRAM_FLOAT_HEIGHT = 3.0;

/** 神社島山頂平台與石階參道的共用幾何常數（場景與碰撞高度共用）。 */
export const SHRINE_PLATEAU_Y = 2.0;
export const SHRINE_MOUND_Z = -3.6;
export const SHRINE_PLATEAU_RADIUS = 4.4;
export const SHRINE_TERRACE_1_Y = 1.06;
export const SHRINE_TERRACE_1_RADIUS = 5.0;
export const SHRINE_TERRACE_2_Y = 1.56;
export const SHRINE_TERRACE_2_RADIUS = 4.7;
export const SHRINE_STAIR_START_Z = 3.8;
export const SHRINE_STAIR_END_Z = 0.8;
export const SHRINE_STAIR_HALF_WIDTH = 1.9;

/** 山丘三層台地的共用資料：高度函式與實際圓柱幾何都由此產生，避免樹木／石燈籠浮空。 */
export const SHRINE_TERRACES = [
  { bottomRadius: 5.6, topRadius: SHRINE_TERRACE_1_RADIUS, bottomY: ISLAND_SURFACE_Y, topY: SHRINE_TERRACE_1_Y, color: '#5b7a4e' },
  { bottomRadius: SHRINE_TERRACE_1_RADIUS, topRadius: SHRINE_TERRACE_2_RADIUS, bottomY: SHRINE_TERRACE_1_Y, topY: SHRINE_TERRACE_2_Y, color: '#648a55' },
  { bottomRadius: SHRINE_TERRACE_2_RADIUS, topRadius: SHRINE_PLATEAU_RADIUS, bottomY: SHRINE_TERRACE_2_Y, topY: SHRINE_PLATEAU_Y, color: '#6f9860' },
] as const;

/** 外部 3D 神社島的繪馬掛所與籤詩亭位置（島嶼本地座標）。 */
export const SHRINE_EMA_RACK_POSITION: [number, number] = [5.9, 0.6];
export const SHRINE_OMIKUJI_POSITION: [number, number] = [-5.9, 0.6];
export const SHRINE_SHAMUSHO_POSITION: [number, number] = [6, 4.35];

/** 神社島階梯山丘高度：中央石階為連續斜坡，兩側為三層低面數台地。 */
export function getShrineTerrainHeight(x: number, z: number): number {
  if (Math.abs(x) <= SHRINE_STAIR_HALF_WIDTH && z >= SHRINE_STAIR_END_Z && z <= SHRINE_STAIR_START_Z) {
    const t = (SHRINE_STAIR_START_Z - z) / (SHRINE_STAIR_START_Z - SHRINE_STAIR_END_Z);
    return ISLAND_SURFACE_Y + (SHRINE_PLATEAU_Y - ISLAND_SURFACE_Y) * Math.min(1, Math.max(0, t));
  }
  const radius = Math.hypot(x, z - SHRINE_MOUND_Z);
  if (radius <= SHRINE_PLATEAU_RADIUS) return SHRINE_PLATEAU_Y;
  if (radius <= SHRINE_TERRACE_2_RADIUS) return SHRINE_TERRACE_2_Y;
  if (radius <= SHRINE_TERRACE_1_RADIUS) return SHRINE_TERRACE_1_Y;
  return ISLAND_SURFACE_Y;
}

/** 舊名稱保留給既有呼叫端；新程式碼請使用 getShrineTerrainHeight。 */
export const shrineTerrainHeight = getShrineTerrainHeight;

/** 職人島三棟工坊共用石基壇與前方石階的幾何常數（場景與碰撞高度共用）。 */
export const CRAFTS_PLATEAU_Y = ISLAND_SURFACE_Y + 0.7;
export const CRAFTS_PLATEAU_HALF_WIDTH = 3.6;
export const CRAFTS_PLATEAU_MIN_Z = -2.7;
export const CRAFTS_PLATEAU_MAX_Z = 2.7;
export const CRAFTS_PLATEAU_CENTER_Z = (CRAFTS_PLATEAU_MIN_Z + CRAFTS_PLATEAU_MAX_Z) / 2;
export const CRAFTS_STAIR_HALF_WIDTH = 1.5;
export const CRAFTS_STAIR_START_Z = 3.9;
export const CRAFTS_STAIR_END_Z = CRAFTS_PLATEAU_MAX_Z;
export const CRAFTS_STAIR_STEPS = 8;

/** 三棟工坊本體（不可穿越）；半徑收在牆面，讓角色能站到店門口。 */
export const CRAFTS_WORKSHOP_OBSTACLES = [
  { x: -1.9, z: CRAFTS_PLATEAU_CENTER_Z + 1.25, radius: 1.3 },
  { x: 0, z: CRAFTS_PLATEAU_CENTER_Z - 1.5, radius: 1.55 },
  { x: 1.9, z: CRAFTS_PLATEAU_CENTER_Z + 1.25, radius: 1.3 },
] as const;

/**
 * 職人島地形高度：前方石階為連續斜坡，三棟工坊所在的石基壇為平面。
 * 角色沿石階走上平台時 Y 座標隨坡度平滑抬升，不會再穿模進台階。
 */
export function getCraftsTerrainHeight(x: number, z: number): number {
  if (Math.abs(x) <= CRAFTS_STAIR_HALF_WIDTH && z >= CRAFTS_STAIR_END_Z && z <= CRAFTS_STAIR_START_Z) {
    const t = (CRAFTS_STAIR_START_Z - z) / (CRAFTS_STAIR_START_Z - CRAFTS_STAIR_END_Z);
    return ISLAND_SURFACE_Y + (CRAFTS_PLATEAU_Y - ISLAND_SURFACE_Y) * Math.min(1, Math.max(0, t));
  }
  if (Math.abs(x) <= CRAFTS_PLATEAU_HALF_WIDTH && z >= CRAFTS_PLATEAU_MIN_Z && z <= CRAFTS_PLATEAU_MAX_Z) {
    return CRAFTS_PLATEAU_Y;
  }
  return ISLAND_SURFACE_Y;
}

/** 川越島冰川神社前的江戶風鈴迴廊與鯛魚籤箱（島嶼本地座標）。 */
export const KAWAGOE_CORRIDOR = {
  x: 5.9,
  z: 1.45,
  length: 7.2,
  halfWidth: 1.05,
  bays: 6,
} as const;
export const KAWAGOE_TAI_BOXES = [
  { x: 4.35, z: 2.95, rotation: -0.22 },
  { x: 7.25, z: 2.95, rotation: 0.22 },
] as const;

/** 風鈴迴廊柱位（場景與碰撞共用）。 */
export function kawagoeCorridorPosts(): { x: number; z: number }[] {
  const { x, z, length, halfWidth, bays } = KAWAGOE_CORRIDOR;
  return Array.from({ length: bays + 1 }, (_, index) => {
    const postX = x - length / 2 + (length / bays) * index;
    return [{ x: postX, z: z - halfWidth }, { x: postX, z: z + halfWidth }];
  }).flat();
}

/** 玩家實際站立高度（世界座標需再乘上觀光場景的 SCALE）。 */
export function islandGroundHeight(island: Island, x: number, z: number): number {
  if (island.landmarkType === 'shrine-goshuin') return getShrineTerrainHeight(x, z);
  if (island.landmarkType === 'craft-workshops') return getCraftsTerrainHeight(x, z);
  return ISLAND_SURFACE_Y;
}

/** 環島樹木配置（+Z 方向保留為入口廣場，不種樹） */
export function treeLayout(radius: number, spots: { offset: [number, number] }[] = []) {
  return Array.from({ length: 8 }, (_, index) => {
    const angle = index * Math.PI / 4 + Math.PI / 8;
    const r = radius * 0.93;
    return { index, angle, x: Math.cos(angle) * r, z: Math.sin(angle) * r };
  }).filter((tree) => {
    const offset = Math.atan2(Math.sin(tree.angle - Math.PI / 2), Math.cos(tree.angle - Math.PI / 2));
    if (Math.abs(offset) <= 0.42) return false;
    return spots.every((spot) => Math.hypot(tree.x - spot.offset[0], tree.z - spot.offset[1]) > 3.2);
  });
}

export function islandShopPosition(radius: number): [number, number] {
  return [radius * 0.52, -radius * 0.5];
}

export function islandNpcPosition(radius: number): [number, number] {
  return [0, radius * 0.5];
}

/** 入口廣場：位於 +Z 方向、遠離中央地標與環島樹木的開闊空地 */
export function islandSpawnPoint(radius: number): [number, number] {
  return [0, radius * 0.62];
}

export type IslandObstacle = { x: number; z: number; radius: number };

/**
 * 島上不可穿越的物件（中央地標、樹木、特產店，必要時含景點街區）。
 * 碰撞半徑刻意收得很小，只阻擋實體牆面，避免小人被卡在島中央。
 */
export function islandObstacles(island: Island, includeSpots = false): IslandObstacle[] {
  const radius = island.radius ?? 3.5;
  const obstacles: IslandObstacle[] = [];
  const [shopX, shopZ] = islandShopPosition(radius);
  obstacles.push({ x: shopX, z: shopZ, radius: 0.42 });
  for (const tree of treeLayout(radius, island.spots)) obstacles.push({ x: tree.x, z: tree.z, radius: 0.26 });
  if (island.landmarkType === 'shrine-goshuin') {
    // 中央改為可步行的石階山丘；只阻擋山頂拜殿本體，讓角色能走到賽錢箱前參拜。
    obstacles.push({ x: 0, z: SHRINE_MOUND_Z, radius: 1.75 });
    // 外部 3D 島嶼的繪馬掛所與籤詩亭本體不可穿越，光圈仍留在外圍可踩。
    obstacles.push({ x: SHRINE_EMA_RACK_POSITION[0], z: SHRINE_EMA_RACK_POSITION[1], radius: 0.7 });
    obstacles.push({ x: SHRINE_OMIKUJI_POSITION[0], z: SHRINE_OMIKUJI_POSITION[1], radius: 0.8 });
    obstacles.push({ x: SHRINE_SHAMUSHO_POSITION[0], z: SHRINE_SHAMUSHO_POSITION[1], radius: 0.75 });
  } else if (island.landmarkType === 'japan-map') {
    // 大型全像投影底座：角色可沿底座外圍仰望懸浮列島。
    obstacles.push({ x: 0, z: 0, radius: 3.2 });
  } else if (island.landmarkType === 'craft-workshops') {
    // 石階與基壇保持可步行，只阻擋三棟工坊本體，讓角色能走到店門口。
    for (const workshop of CRAFTS_WORKSHOP_OBSTACLES) obstacles.push(workshop);
  } else {
    obstacles.push({ x: 0, z: 0, radius: Math.max(1.05, radius * 0.15) });
  }
  if (island.landmarkType === 'kawagoe-clock') {
    // 風鈴迴廊立柱與鯛魚籤箱不可穿越；廊下通道保持暢通。
    for (const post of kawagoeCorridorPosts()) obstacles.push({ x: post.x, z: post.z, radius: 0.14 });
    for (const box of KAWAGOE_TAI_BOXES) obstacles.push({ x: box.x, z: box.z, radius: 0.5 });
  }
  if (includeSpots) {
    for (const spot of island.spots) obstacles.push({ x: spot.offset[0], z: spot.offset[1], radius: 1.05 });
  }
  return obstacles;
}

/**
 * 防卡死滑動推開：若目標點落在障礙物內，沿徑向推到表面（可自然沿牆滑行），
 * 並將座標夾在島緣之內。永遠回傳一個合法可站立的位置。
 * 傳入 move（本幀移動方向）時，正面撞牆會改為沿障礙物切線滑動，避免頂死在建築正前方。
 */
export function resolveIslandPosition(
  island: Island,
  x: number,
  z: number,
  { includeSpots = false, clampToShore = true, move }: { includeSpots?: boolean; clampToShore?: boolean; move?: { x: number; z: number } } = {},
) {
  const radius = island.radius ?? 3.5;
  const step = move ? Math.hypot(move.x, move.z) : 0;
  let px = x;
  let pz = z;
  for (const obstacle of islandObstacles(island, includeSpots)) {
    const dx = px - obstacle.x;
    const dz = pz - obstacle.z;
    const min = obstacle.radius + ACTOR_RADIUS;
    const distance = Math.hypot(dx, dz);
    if (distance >= min) continue;
    const nx = distance > 1e-4 ? dx / distance : 0;
    const nz = distance > 1e-4 ? dz / distance : 1;
    let tx = -nz;
    let tz = nx;
    if (move) {
      const along = move.x * tx + move.z * tz;
      if (Math.abs(along) > 1e-3) {
        if (along < 0) { tx = -tx; tz = -tz; }
      } else if (tx < 0 || (Math.abs(tx) < 1e-6 && tz < 0)) {
        // 正面頂住：固定往同一側繞行，下一幀就會自然沿著弧線滑開
        tx = -tx;
        tz = -tz;
      }
      px = obstacle.x + nx * min + tx * step;
      pz = obstacle.z + nz * min + tz * step;
    } else {
      px = obstacle.x + nx * min;
      pz = obstacle.z + nz * min;
    }
  }
  if (clampToShore) {
    const distance = Math.hypot(px, pz);
    const limit = radius * 0.92;
    if (distance > limit) {
      px = (px / distance) * limit;
      pz = (pz / distance) * limit;
    }
  }
  return { x: px, z: pz };
}

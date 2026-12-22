/**
 * 知識之島（學問之神島）的空間配置、地形高度與碰撞資料。
 *
 * 3D 場景、角色站立高度與碰撞箱共用同一份座標，避免樓門、主殿、
 * 太鼓橋與紫藤花架互相穿模。此檔不引入 React 或 Three.js。
 */

/** 島嶼草地表面高度（與 islandLayout.ISLAND_SURFACE_Y 一致）。 */
export const KNOWLEDGE_SURFACE_Y = 0.56;

/** 入口朱紅雙層樓門：中央通道全程淨空，玩家可直接穿過。 */
export const KNOWLEDGE_GATE = {
  x: 0,
  z: 5.2,
  /** 左右柱列中心距離。 */
  halfWidth: 2.05,
  depth: 1.5,
  /** 柱高（二層樓板底面）。 */
  pillarHeight: 3.1,
  pillarRadius: 0.17,
  roofHalfWidth: 3.5,
  roofDepth: 2.2,
} as const;

/** 天滿宮主殿：銅綠唐破風屋頂、注連繩、金色搖鈴與賽錢箱。 */
export const KNOWLEDGE_HALL = {
  x: 0,
  z: -4.2,
  halfWidth: 3.4,
  depth: 2.6,
  bodyHeight: 2.6,
  roofHeight: 1.9,
} as const;

/** 朱紅太鼓橋水池：橋面沿 Z 方向跨過池心，兩端貼齊草地。 */
export const KNOWLEDGE_POND = { x: 6.0, z: 1.2, radius: 2.4 } as const;
export const KNOWLEDGE_BRIDGE = {
  x: 6.0,
  z: 1.2,
  halfWidth: 0.9,
  halfLength: 1.8,
  rise: 0.55,
} as const;

/** 紫藤花架：位於入口左側，長邊沿 Z 方向。 */
export const KNOWLEDGE_WISTERIA = { x: -6.0, z: 1.0, halfWidth: 1.6, halfLength: 3.0 } as const;

/** 御神牛臥牛雕像。 */
export const KNOWLEDGE_OX = { x: -3.4, z: -0.4 } as const;

/** 紅白梅樹：一紅一白，分立主殿兩側。 */
export const KNOWLEDGE_PLUM_TREES = [
  { x: -5.6, z: -6.0, red: true },
  { x: 5.6, z: -6.0, red: false },
] as const;

/** 主殿兩側繪馬架。 */
export const KNOWLEDGE_EMA_RACKS = [
  { x: -4.2, z: -1.9 },
  { x: 4.2, z: -1.9 },
] as const;

/** 固定島民（書生）站在樓門前左側，面向入口。 */
export const KNOWLEDGE_NPC_POSITION: [number, number] = [-1.9, 2.6];

/** 靠近或點擊後開啟書櫃彈窗的位置（樓門前與主殿前）。 */
export const KNOWLEDGE_SHELF_SPOTS: readonly [number, number][] = [
  [KNOWLEDGE_GATE.x, KNOWLEDGE_GATE.z + 1.4],
  [KNOWLEDGE_HALL.x, KNOWLEDGE_HALL.z + KNOWLEDGE_HALL.depth + 0.9],
];

/** 太鼓橋橋面高度：中央微拱，兩端貼齊草地。 */
export function knowledgeBridgeDeckY(z: number): number {
  const t = Math.min(1, Math.max(0, (z - (KNOWLEDGE_BRIDGE.z - KNOWLEDGE_BRIDGE.halfLength)) / (KNOWLEDGE_BRIDGE.halfLength * 2)));
  return KNOWLEDGE_SURFACE_Y + Math.sin(Math.PI * t) * KNOWLEDGE_BRIDGE.rise;
}

/** 玩家站立高度：草地為基準，走上太鼓橋時沿拱形抬升。 */
export function getKnowledgeTerrainHeight(x: number, z: number, surfaceY = KNOWLEDGE_SURFACE_Y): number {
  const onBridge = Math.abs(x - KNOWLEDGE_BRIDGE.x) <= KNOWLEDGE_BRIDGE.halfWidth
    && Math.abs(z - KNOWLEDGE_BRIDGE.z) <= KNOWLEDGE_BRIDGE.halfLength;
  if (!onBridge) return surfaceY;
  return surfaceY + Math.sin(Math.PI * (z - (KNOWLEDGE_BRIDGE.z - KNOWLEDGE_BRIDGE.halfLength)) / (KNOWLEDGE_BRIDGE.halfLength * 2)) * KNOWLEDGE_BRIDGE.rise;
}

export type KnowledgeObstacle = { x: number; z: number; radius: number };

/** 不可穿越的實體：樓門柱、主殿、御神牛、繪馬架、梅樹、花架柱與池水。 */
export function knowledgeIslandObstacles(): KnowledgeObstacle[] {
  const obstacles: KnowledgeObstacle[] = [];
  for (const side of [-1, 1]) {
    obstacles.push({ x: KNOWLEDGE_GATE.x + side * KNOWLEDGE_GATE.halfWidth, z: KNOWLEDGE_GATE.z, radius: 0.34 });
  }
  obstacles.push({ x: KNOWLEDGE_HALL.x, z: KNOWLEDGE_HALL.z, radius: 3.55 });
  obstacles.push({ x: KNOWLEDGE_OX.x, z: KNOWLEDGE_OX.z, radius: 0.72 });
  for (const rack of KNOWLEDGE_EMA_RACKS) obstacles.push({ x: rack.x, z: rack.z, radius: 0.62 });
  for (const tree of KNOWLEDGE_PLUM_TREES) obstacles.push({ x: tree.x, z: tree.z, radius: 0.5 });
  for (const side of [-1, 1]) {
    for (const z of [KNOWLEDGE_WISTERIA.z - 2.4, KNOWLEDGE_WISTERIA.z, KNOWLEDGE_WISTERIA.z + 2.4]) {
      obstacles.push({ x: KNOWLEDGE_WISTERIA.x + side * KNOWLEDGE_WISTERIA.halfWidth, z, radius: 0.16 });
    }
  }
  // 池水以左右兩顆圓覆蓋，中央保留太鼓橋橋面可通行。
  obstacles.push({ x: KNOWLEDGE_POND.x - 1.5, z: KNOWLEDGE_POND.z, radius: 1.0 });
  obstacles.push({ x: KNOWLEDGE_POND.x + 1.5, z: KNOWLEDGE_POND.z, radius: 1.0 });
  obstacles.push({ x: KNOWLEDGE_POND.x, z: KNOWLEDGE_POND.z + 2.2, radius: 0.75 });
  obstacles.push({ x: KNOWLEDGE_POND.x, z: KNOWLEDGE_POND.z - 2.2, radius: 0.75 });
  return obstacles;
}

/** 知識之島的打卡點座標（與 3D 實景對齊）。 */
export const KNOWLEDGE_SPOT_OFFSETS: Record<string, [number, number]> = {
  'knowledge-spot-1': [KNOWLEDGE_GATE.x, KNOWLEDGE_GATE.z + 1.4],
  'knowledge-spot-2': [KNOWLEDGE_HALL.x, KNOWLEDGE_HALL.z + KNOWLEDGE_HALL.depth + 0.9],
  'knowledge-spot-3': [KNOWLEDGE_BRIDGE.x, KNOWLEDGE_BRIDGE.z],
};

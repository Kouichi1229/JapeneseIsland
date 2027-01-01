/**
 * 首頁「🏯 古剎・除夜鐘島」外部縮圖的步行量體計畫（純資料）。
 *
 * 首頁登島觀光漫遊看到的就是 `components/world/scenes/landmarks/templeJoya.tsx`
 * 的淺草寺中軸線縮圖：西端石階上岸 → 雷門 → 仲見世兩排棚架店鋪 → 寶藏門
 * → 常香爐廣場 → 雙層黑瓦大本堂，大本堂右前方是弁天山鐘樓、左後方是五重塔。
 *
 * 這裡把「哪些量體會擋住玩家」與「哪一段可以走」寫成同一份座標契約：
 * 1. 建築量體（雷門立柱、仲見世四座棚架、寶藏門立柱、常香爐、大本堂基壇、
 *    鐘樓基座、五重塔塔基）一律是實體碰撞箱。
 * 2. 下層參道庭院與上層主殿平台都是高台：除了正面石階與石板參道之外，
 *    高台邊緣（`platform-edge`）全部是實體牆，玩家不能從側邊翻上去或滑下來。
 * 3. 走面高度：草地 0.56m → 下層庭院 0.88m → 上層平台 1.62m，
 *    兩段正面石階都是連續斜坡。
 *
 * 座標系與縮圖相同（島嶼本地座標，3D 場景再整體乘上 `SCALE`）。
 * 本檔不得引入 React、Three.js 或瀏覽器 API。
 */

export interface TempleJoyaRect {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}

/** 走面高度、玩家半徑與島面可走半徑（與登島場景的島緣夾制一致）。 */
export const TEMPLE_JOYA_WALK_SURFACE = {
  /** 島面草地高度（`ISLAND_SURFACE_Y`）。 */
  grassY: 0.56,
  /** 下層參道庭院地坪。 */
  deckY: 0.88,
  /** 上層主殿平台。 */
  upperY: 1.62,
  /** 玩家碰撞半徑（與 `ACTOR_RADIUS` 相同）。 */
  playerRadius: 0.28,
  /** 島面可走半徑：島嶼 radius 11 × 0.92。 */
  walkRadius: 10.12,
} as const;

/** 下層參道庭院（含雷門、仲見世與鐘樓）。 */
export const TEMPLE_JOYA_DECK: TempleJoyaRect = { x0: -5.6, x1: 0.8, z0: -4.6, z1: 4.6 };

/** 上層主殿平台（大本堂、寶藏門、常香爐與五重塔）。 */
export const TEMPLE_JOYA_UPPER: TempleJoyaRect = { x0: 1.8, x1: 7.4, z0: -4.3, z1: 4.3 };

/** 西端上岸石階：草地 → 下層庭院。 */
export const TEMPLE_JOYA_LOWER_STAIRS: TempleJoyaRect = { x0: -6.8, x1: -5.6, z0: -1.2, z1: 1.2 };

/** 庭院 → 上層主殿平台的正面石階。 */
export const TEMPLE_JOYA_UPPER_STAIRS: TempleJoyaRect = { x0: 0.8, x1: 1.8, z0: -1.2, z1: 1.2 };

/** 下層庭院裡唯一的通行帶：石板參道（兩側高台邊緣是實體牆）。 */
export const TEMPLE_JOYA_DECK_PATH: TempleJoyaRect = { x0: -5.6, x1: 0.8, z0: -0.8, z1: 0.8 };

/** 上層平台的邊緣牆厚度（平台內縮這麼多才是可站立的廣場）。 */
export const TEMPLE_JOYA_UPPER_RIM = 0.42;

/** 上層平台正面石階的開口（邊緣牆在此讓開，玩家才上得去）。 */
export const TEMPLE_JOYA_UPPER_GATE_Z = 1.2;

export type TempleJoyaWalkBlockKind = 'building' | 'pillar' | 'platform-edge';

export interface TempleJoyaWalkBlock {
  id: string;
  kind: TempleJoyaWalkBlockKind;
  rect: TempleJoyaRect;
}

const { playerRadius } = TEMPLE_JOYA_WALK_SURFACE;

/** 以中心點與半寬／半深產生碰撞箱。 */
function box(id: string, kind: TempleJoyaWalkBlockKind, x: number, z: number, halfX: number, halfZ: number): TempleJoyaWalkBlock {
  return { id, kind, rect: { x0: x - halfX, x1: x + halfX, z0: z - halfZ, z1: z + halfZ } };
}

/** 首頁縮圖的 3D 擺位（與 `templeJoya.tsx` 的 JSX 常值一一對應，守門測試會比對）。 */
export const TEMPLE_JOYA_WALK_LAYOUT = {
  sanmon: { x: -4.9, z: 0, pillarZ: 1.5, pillarHalf: 0.2 },
  nakamise: { halfX: 0.62, halfZ: 0.47, stalls: [[-3.3, -1.9], [-3.3, 1.9], [-1.8, -1.9], [-1.8, 1.9]] as ReadonlyArray<readonly [number, number]> },
  hozomon: { x: 2.6, z: 0, pillarZ: 0.9775, pillarHalf: 0.24 },
  censer: { x: 3.75, z: 0, half: 0.418 },
  hondo: { x: 5.83, z: 0.2, halfX: 1.558, halfZ: 1.394 },
  bellTower: { x: 3.2, z: 3.0, half: 0.88 },
  pagoda: { x: 6.7, z: -2.9, half: 0.741 },
} as const;

/** 下層庭院兩側的高台邊緣（石板參道以外一律不可通行）。 */
function deckEdgeBlocks(): TempleJoyaWalkBlock[] {
  return [
    { id: 'deck-edge-north', kind: 'platform-edge', rect: { x0: TEMPLE_JOYA_DECK.x0, x1: TEMPLE_JOYA_DECK.x1, z0: TEMPLE_JOYA_DECK_PATH.z1, z1: TEMPLE_JOYA_DECK.z1 } },
    { id: 'deck-edge-south', kind: 'platform-edge', rect: { x0: TEMPLE_JOYA_DECK.x0, x1: TEMPLE_JOYA_DECK.x1, z0: TEMPLE_JOYA_DECK.z0, z1: TEMPLE_JOYA_DECK_PATH.z0 } },
  ];
}

/** 上層主殿平台的邊緣牆：正面石階開口以外全部封閉。 */
function upperEdgeBlocks(): TempleJoyaWalkBlock[] {
  const { x0, x1, z0, z1 } = TEMPLE_JOYA_UPPER;
  const rim = TEMPLE_JOYA_UPPER_RIM;
  const gate = TEMPLE_JOYA_UPPER_GATE_Z;
  return [
    { id: 'upper-edge-north', kind: 'platform-edge', rect: { x0, x1, z0: z1 - rim, z1 } },
    { id: 'upper-edge-south', kind: 'platform-edge', rect: { x0, x1, z0, z1: z0 + rim } },
    { id: 'upper-edge-east', kind: 'platform-edge', rect: { x0: x1 - rim, x1, z0, z1 } },
    { id: 'upper-edge-west-north', kind: 'platform-edge', rect: { x0, x1: x0 + rim, z0: gate, z1 } },
    { id: 'upper-edge-west-south', kind: 'platform-edge', rect: { x0, x1: x0 + rim, z0, z1: -gate } },
  ];
}

/** 建築量體：雷門、仲見世四座棚架、寶藏門、常香爐、大本堂、鐘樓與五重塔。 */
function buildingBlocks(): TempleJoyaWalkBlock[] {
  const layout = TEMPLE_JOYA_WALK_LAYOUT;
  return [
    box('sanmon-pillar-a', 'pillar', layout.sanmon.x, layout.sanmon.z - layout.sanmon.pillarZ, layout.sanmon.pillarHalf, layout.sanmon.pillarHalf),
    box('sanmon-pillar-b', 'pillar', layout.sanmon.x, layout.sanmon.z + layout.sanmon.pillarZ, layout.sanmon.pillarHalf, layout.sanmon.pillarHalf),
    ...layout.nakamise.stalls.map(([x, z], index) => box(
      `nakamise-stall-${index + 1}`,
      'building',
      x,
      z,
      layout.nakamise.halfX,
      layout.nakamise.halfZ,
    )),
    box('hozomon-pillar-a', 'pillar', layout.hozomon.x, layout.hozomon.z - layout.hozomon.pillarZ, layout.hozomon.pillarHalf, layout.hozomon.pillarHalf),
    box('hozomon-pillar-b', 'pillar', layout.hozomon.x, layout.hozomon.z + layout.hozomon.pillarZ, layout.hozomon.pillarHalf, layout.hozomon.pillarHalf),
    box('censer', 'building', layout.censer.x, layout.censer.z, layout.censer.half, layout.censer.half),
    box('hondo', 'building', layout.hondo.x, layout.hondo.z, layout.hondo.halfX, layout.hondo.halfZ),
    box('bell-tower', 'building', layout.bellTower.x, layout.bellTower.z, layout.bellTower.half, layout.bellTower.half),
    box('pagoda', 'building', layout.pagoda.x, layout.pagoda.z, layout.pagoda.half, layout.pagoda.half),
  ];
}

/** 首頁縮圖的所有實體碰撞箱（建築量體 ＋ 高台邊緣）。 */
export const TEMPLE_JOYA_WALK_BLOCKS: readonly TempleJoyaWalkBlock[] = [
  ...buildingBlocks(),
  ...deckEdgeBlocks(),
  ...upperEdgeBlocks(),
];

/** 碰撞箱再加上玩家半徑：角色貼著牆走也不會穿模。 */
export const TEMPLE_JOYA_WALK_SOLIDS: readonly TempleJoyaRect[] = TEMPLE_JOYA_WALK_BLOCKS.map((block) => ({
  x0: block.rect.x0 - playerRadius,
  x1: block.rect.x1 + playerRadius,
  z0: block.rect.z0 - playerRadius,
  z1: block.rect.z1 + playerRadius,
}));

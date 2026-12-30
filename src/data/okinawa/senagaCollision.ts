/**
 * 瀬長島白色露台建築群的外牆、女兒牆與屋頂邊緣碰撞箱（純資料層）。
 *
 * 3D 量體與 `worldProps` 的碰撞清冊共用同一組數字：玩家只能沿中央石階上露台，
 * 站在平台或頂樓木棧台時會被女兒牆擋住，不會穿牆、也不會站上牆面。
 * 本檔不得引入 three／React／瀏覽器 API。
 */
import {
  SENAGA_BACK_Z,
  SENAGA_CLUSTER,
  SENAGA_DECK,
  SENAGA_PARAPET,
} from './senagaTerrace';

export interface SenagaCollisionBox {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

const WALL_THICKNESS = 0.12;
const PARAPET = SENAGA_PARAPET.thickness;
const DECK_INSET = PARAPET / 2;

/** 第 `level` 層平台的深度中心 z（與 `SenagaTerraces` 的量體一致）。 */
function platformCenterZ(level: 1 | 2 | 3): number {
  return SENAGA_CLUSTER.frontZ
    - SENAGA_CLUSTER.stairRun * level
    - SENAGA_CLUSTER.platformDepth * (level - 1)
    - SENAGA_CLUSTER.platformDepth / 2;
}

function box(id: string, minX: number, maxX: number, minZ: number, maxZ: number): SenagaCollisionBox {
  return { id, minX, maxX, minZ, maxZ };
}

/** 露台側牆：從第一階前緣一路延伸到第三層後緣。 */
const SIDE_WALLS: SenagaCollisionBox[] = ([-1, 1] as const).map((side) => {
  const x = SENAGA_CLUSTER.centerX + side * SENAGA_CLUSTER.halfWidth;
  return box(
    `senaga-terrace-wall-${side < 0 ? 'west' : 'east'}`,
    x - WALL_THICKNESS / 2,
    x + WALL_THICKNESS / 2,
    SENAGA_BACK_Z,
    SENAGA_CLUSTER.frontZ,
  );
});

/** 每層平台兩側的藍白女兒牆（沿 z 方向）。 */
const LEVEL_PARAPETS: SenagaCollisionBox[] = ([1, 2, 3] as const).flatMap((level) => {
  const centerZ = platformCenterZ(level);
  return ([-1, 1] as const).map((side) => {
    const x = SENAGA_CLUSTER.centerX + side * (SENAGA_CLUSTER.halfWidth - DECK_INSET);
    return box(
      `senaga-terrace-parapet-level${level}-${side < 0 ? 'west' : 'east'}`,
      x - PARAPET / 2,
      x + PARAPET / 2,
      centerZ - SENAGA_CLUSTER.platformDepth / 2,
      centerZ + SENAGA_CLUSTER.platformDepth / 2,
    );
  });
});

/** 頂樓觀景平台的屋頂邊緣：海側與左右兩側女兒牆（南側留給三樓出入口）。 */
const DECK_PARAPETS: SenagaCollisionBox[] = [
  box(
    'senaga-deck-parapet-sea',
    SENAGA_CLUSTER.centerX - SENAGA_DECK.halfWidth,
    SENAGA_CLUSTER.centerX + SENAGA_DECK.halfWidth,
    SENAGA_DECK.z - SENAGA_DECK.depth / 2 + DECK_INSET - PARAPET / 2,
    SENAGA_DECK.z - SENAGA_DECK.depth / 2 + DECK_INSET + PARAPET / 2,
  ),
  ...([-1, 1] as const).map((side) => {
    const x = SENAGA_CLUSTER.centerX + side * (SENAGA_DECK.halfWidth - DECK_INSET);
    return box(
      `senaga-deck-parapet-${side < 0 ? 'west' : 'east'}`,
      x - PARAPET / 2,
      x + PARAPET / 2,
      SENAGA_DECK.z - SENAGA_DECK.depth / 2,
      SENAGA_DECK.z + SENAGA_DECK.depth / 2,
    );
  }),
];

export const SENAGA_TERRACE_COLLISION_BOXES: readonly SenagaCollisionBox[] = [
  ...SIDE_WALLS,
  ...LEVEL_PARAPETS,
  ...DECK_PARAPETS,
];

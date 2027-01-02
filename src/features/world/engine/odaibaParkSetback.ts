/**
 * 御台場沙盒「高架步道 ↔ 建築物」安全淨距（純數學，禁 three／React）。
 *
 * 施工單要求：所有獨立建築的外牆、屋簷與招牌，與 Sky Walk 的橋面／橋墩之間
 * 至少保持 `ODAIBA_PARK_SETBACK`（2.5m）的水平淨距，屋頂或招牌不得嵌進橋樑。
 *
 * 這裡把「建築包圍盒 → 與高架步道走廊的最近距離」集中成一份算式：
 * 3D 幾何、碰撞與守門測試都讀同一份尺寸表，不得各寫一套座標。
 * 外牆上方的屋簷與門牌再各加一圈 `EAVE_PAD`，量到的是真正看得到的最大輪廓。
 */
import {
  ODAIBA_PARK_AQUA_CITY,
  ODAIBA_PARK_BOARD_SHED,
  ODAIBA_PARK_CANOPY,
  ODAIBA_PARK_DECKS,
  ODAIBA_PARK_DIGITAL_BOARD,
  ODAIBA_PARK_GANTRY,
  ODAIBA_PARK_MARINE_HOUSE,
  ODAIBA_PARK_OFFICE,
  ODAIBA_PARK_WAITING_ROOM,
} from '../../../data/world/odaibaParkLayout';
import { ODAIBA_PARK_SKYWALK as SKY } from '../../../data/world/odaibaParkWestLayout';

/** 建築物與高架步道之間的最低安全淨距（公尺）。 */
export const ODAIBA_PARK_SETBACK = 2.5;
/** 屋簷、招牌與外牆飾板的最大外凸量（量淨距時一併算進去）。 */
export const ODAIBA_PARK_EAVE_PAD = 0.24;

export type SetbackRect = {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  /** 建築總高（牆身 ＋ 屋頂），供「抬頭看得到」的視線檢查。 */
  height: number;
};

const rect = (
  id: string,
  x: number,
  z: number,
  width: number,
  depth: number,
  height: number,
  pad = ODAIBA_PARK_EAVE_PAD,
): SetbackRect => ({
  id,
  minX: x - width / 2 - pad,
  maxX: x + width / 2 + pad,
  minZ: z - depth / 2 - pad,
  maxZ: z + depth / 2 + pad,
  height,
});

/** Sky Walk 的橋面走廊包圍盒（含兩側緣石與扶手）。 */
export function odaibaParkSkywalkEnvelope(): SetbackRect {
  const pad = 0.12;
  return {
    id: 'skywalk',
    minX: SKY.fromX,
    maxX: SKY.toX,
    minZ: SKY.centerZ - SKY.width / 2 - pad,
    maxZ: SKY.centerZ + SKY.width / 2 + pad,
    height: SKY.deckY + SKY.railHeight,
  };
}

/** 全場獨立建築的包圍盒（外牆 ＋ 屋簷 ＋ 招牌的最大輪廓）。 */
export function odaibaParkBuildingEnvelopes(): SetbackRect[] {
  const waiting = ODAIBA_PARK_WAITING_ROOM;
  const office = ODAIBA_PARK_OFFICE;
  const shed = ODAIBA_PARK_BOARD_SHED;
  const house = ODAIBA_PARK_MARINE_HOUSE;
  const canopy = ODAIBA_PARK_CANOPY;
  const board = ODAIBA_PARK_DIGITAL_BOARD;
  return [
    rect('waitingRoom', waiting.x, waiting.z, waiting.width, waiting.depth, waiting.wallHeight + waiting.roofHeight),
    rect('office', office.x, office.z, office.width, office.depth, office.floorHeight * office.storeys + office.roofHeight),
    rect('boardShed', shed.x, shed.z, shed.width, shed.depth, shed.wallHeight + shed.roofHeight),
    rect('marineHouse', house.x, house.z, house.width, house.depth, house.wallHeight + house.roofHeight),
    rect('aquaCity', ODAIBA_PARK_AQUA_CITY.x, ODAIBA_PARK_AQUA_CITY.z,
      ODAIBA_PARK_AQUA_CITY.width, ODAIBA_PARK_AQUA_CITY.depth, ODAIBA_PARK_AQUA_CITY.height),
    rect('decks', ODAIBA_PARK_DECKS.x, ODAIBA_PARK_DECKS.z,
      ODAIBA_PARK_DECKS.width, ODAIBA_PARK_DECKS.depth, ODAIBA_PARK_DECKS.height),
    // 白色弧形候船長廊是開放式棚架（沒有外牆），只算立柱與簷口的實際輪廓。
    rect('canopy', canopy.x, canopy.z, canopy.width, canopy.length, canopy.postHeight + canopy.arcRise, 0.1),
    // 龍門架的兩根立柱與橫樑。
    rect('gantry', ODAIBA_PARK_GANTRY.x, ODAIBA_PARK_GANTRY.z, ODAIBA_PARK_GANTRY.span, 1.4, ODAIBA_PARK_GANTRY.height, 0.1),
    // 電子看板的雙柱與牌框。
    rect('digitalBoard', board.x, board.z, board.postSpan + 0.6, 0.6, board.postHeight + board.boardHeight, 0.1),
  ];
}

/** 兩個軸向包圍盒的水平最近距離（重疊時為 0）。 */
export function setbackGap(a: SetbackRect, b: SetbackRect): number {
  const dx = Math.max(0, Math.max(a.minX, b.minX) - Math.min(a.maxX, b.maxX));
  const dz = Math.max(0, Math.max(a.minZ, b.minZ) - Math.min(a.maxZ, b.maxZ));
  return Math.hypot(dx, dz);
}

/** 每一座建築到 Sky Walk 的實際淨距（由近到遠排序）。 */
export function odaibaParkSetbackReport() {
  const corridor = odaibaParkSkywalkEnvelope();
  return odaibaParkBuildingEnvelopes()
    .map((building) => ({ id: building.id, gap: setbackGap(building, corridor) }))
    .sort((a, b) => a.gap - b.gap);
}

/** 安全淨距稽核：任何一項不合格都會回傳中文原因，守門測試要求空陣列。 */
export function odaibaParkSetbackAudit(): string[] {
  const problems: string[] = [];
  const corridor = odaibaParkSkywalkEnvelope();
  for (const building of odaibaParkBuildingEnvelopes()) {
    const gap = setbackGap(building, corridor);
    if (gap < ODAIBA_PARK_SETBACK) {
      problems.push(`${building.id} 離 Sky Walk 只有 ${gap.toFixed(2)}m（要求 ≥${ODAIBA_PARK_SETBACK}m）`);
    }
  }
  // Sky Walk 兩端都要超出可行走邊界，看不到斷橋。
  if (corridor.minX > -54 || corridor.maxX < 66) problems.push('Sky Walk 沒有往左右兩端延伸出可行走邊界');
  return problems;
}

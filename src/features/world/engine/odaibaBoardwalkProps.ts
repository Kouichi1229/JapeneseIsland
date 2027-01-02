/**
 * 台場主島木棧道觀景台的家具配置與包圍盒淨距（純數學，禁 three／React）。
 *
 * 自由女神像的花崗岩階梯石座壓在木棧道左側，原本的長椅直接被石座吃掉。
 * 這裡把「長椅、石座、木棧道欄杆」三者都換算成 AABB（軸向包圍盒），
 * 由 `odaibaBenchClearance` 回報實際淨距，場景與守門測試共用同一份算式：
 * 長椅必須離石座與欄杆至少 `ODAIBA_BENCH_SAFE_GAP`（0.4m），零重疊穿模。
 */
import {
  ODAIBA_BOARDWALK_BENCHES,
  ODAIBA_LIBERTY,
  ODAIBA_LIBERTY_PLINTH,
  type OdaibaBenchSpec,
} from '../../../data/world/odaibaLayout';

export type Rect = { minX: number; maxX: number; minZ: number; maxZ: number };

/** 木棧道甲板的尺寸契約（由 `islandLayout` 的 `ODAIBA_BOARDWALK` 提供）。 */
export type DeckSpec = {
  x: number;
  z: number;
  halfWidth: number;
  halfDepth: number;
  y: number;
};

/** 長椅與石座／欄杆的最小安全淨距（施工單指定 0.4m）。 */
export const ODAIBA_BENCH_SAFE_GAP = 0.4;
/** 木棧道欄杆的實際厚度（`RailRun` 的橫桿 0.07）。 */
export const ODAIBA_RAIL_THICKNESS = 0.07;

/** 兩個 AABB 之間的淨距：相交時為 0，分離時為最短歐氏距離。 */
export function rectGap(a: Rect, b: Rect): number {
  const dx = Math.max(a.minX - b.maxX, b.minX - a.maxX, 0);
  const dz = Math.max(a.minZ - b.maxZ, b.minZ - a.maxZ, 0);
  return Math.hypot(dx, dz);
}

/** 自由女神像階梯石座的包圍盒：1.18 見方石座依模型轉角外擴。 */
export function odaibaStatueBaseRect(): Rect {
  const half = (ODAIBA_LIBERTY_PLINTH.width / 2) * ODAIBA_LIBERTY.scale;
  const { rotation } = ODAIBA_LIBERTY;
  // 旋轉後的方形外接軸向盒：半邊長 × (|cosθ| + |sinθ|)。
  const reach = half * (Math.abs(Math.cos(rotation)) + Math.abs(Math.sin(rotation)));
  return {
    minX: ODAIBA_LIBERTY.x - reach,
    maxX: ODAIBA_LIBERTY.x + reach,
    minZ: ODAIBA_LIBERTY.z - reach,
    maxZ: ODAIBA_LIBERTY.z + reach,
  };
}

/** 木棧道四邊欄杆的包圍盒（正面留出中央階梯缺口，其餘整段都是實體）。 */
export function odaibaBoardwalkRailRects(deck: DeckSpec): Rect[] {
  const left = deck.x - deck.halfWidth;
  const right = deck.x + deck.halfWidth;
  const back = deck.z - deck.halfDepth;
  const front = deck.z + deck.halfDepth;
  const half = ODAIBA_RAIL_THICKNESS / 2;
  return [
    { minX: left - half, maxX: left + half, minZ: back, maxZ: front },
    { minX: right - half, maxX: right + half, minZ: back, maxZ: front },
    { minX: left, maxX: right, minZ: back - half, maxZ: back + half },
    { minX: left, maxX: right, minZ: front - half, maxZ: front + half },
  ];
}

/** 長椅的包圍盒：座面 0.9 × 0.3，靠背再往後 0.16，兩側各留半個座寬。 */
export function odaibaBenchRect(bench: OdaibaBenchSpec): Rect {
  return {
    minX: bench.x - bench.width / 2,
    maxX: bench.x + bench.width / 2,
    minZ: bench.z - bench.depth / 2,
    maxZ: bench.z + bench.depth / 2,
  };
}

/** 長椅要站在哪一層：木棧道甲板或入口廣場地面。 */
export function odaibaBenchSurfaceY(bench: OdaibaBenchSpec, deckY: number, groundY: number): number {
  return bench.surface === 'deck' ? deckY : groundY;
}

/**
 * 長椅與「石座＋四邊欄杆」之間的最短淨距。
 * 回傳值 ≥ `ODAIBA_BENCH_SAFE_GAP` 才算通過，負值或 0 代表已經穿模。
 */
export function odaibaBenchClearance(bench: OdaibaBenchSpec, deck: DeckSpec): number {
  const benchRect = odaibaBenchRect(bench);
  const obstacles = [odaibaStatueBaseRect(), ...odaibaBoardwalkRailRects(deck)];
  return obstacles.reduce((min, rect) => Math.min(min, rectGap(benchRect, rect)), Number.POSITIVE_INFINITY);
}

/** 全部長椅的淨距報告（場景除錯與守門測試共用）。 */
export function odaibaBenchClearanceReport(deck: DeckSpec) {
  return ODAIBA_BOARDWALK_BENCHES.map((bench) => ({
    id: bench.id,
    gap: odaibaBenchClearance(bench, deck),
    rect: odaibaBenchRect(bench),
  }));
}

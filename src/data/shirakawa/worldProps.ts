/**
 * 白川鄉四大雪夜分區的道具座標、碰撞盒與雪道走廊（純資料）。
 *
 * 3D 場景與碰撞排除區守門測試共用同一份座標，禁止在元件內另寫一套尺寸。
 * 合掌屋尺寸釘死：屋寬 6m × 屋深 5m × 屋脊高 7m、屋頂 60 度。
 * 本檔不得引入 React、瀏覽器 API 或 Three.js。
 */
import type { ShirakawaZoneId } from './zones';

export type ShirakawaPropKind =
  | 'gassho'
  | 'miniature'
  | 'shelter'
  | 'pavilion'
  | 'shrine-hall'
  | 'ema-wall'
  | 'torii'
  | 'bridge'
  | 'bus'
  | 'stairs'
  | 'fence'
  | 'binoculars'
  | 'tree'
  | 'stone-lantern'
  | 'lamp'
  | 'sign'
  | 'river';

export interface ShirakawaProp {
  id: string;
  zoneId: ShirakawaZoneId;
  kind: ShirakawaPropKind;
  x: number;
  z: number;
  /** 碰撞盒寬度（local x）。 */
  width: number;
  /** 碰撞盒深度（local z）。 */
  depth: number;
  /** 量體高度（公尺）；招牌與燈具也填，供 3D 與守門測試共用。 */
  height: number;
  /** 繞 Y 軸旋轉（弧度）。 */
  rotation?: number;
  /** 招牌底座高度：地面招牌一律 0，貼牆招牌必須對齊建築結構。 */
  baseY?: number;
  /** 招牌前後傾斜（弧度）；0 代表垂直貼地。 */
  tiltX?: number;
  tiltZ?: number;
  labelJa?: string;
  labelZh?: string;
  labelEn?: string;
}

/** 合掌造尺寸：三項數字是施工單紅線，3D 與測試都讀這裡。 */
export const GASSHO_HOUSE = {
  width: 6,
  depth: 5,
  ridgeHeight: 7,
  roofAngleDeg: 60,
  /** 60 度屋頂從 3m 半寬爬升的高度。 */
  roofRise: 3 * Math.tan((60 * Math.PI) / 180),
  /** 屋簷（牆頂）高度：屋脊 7m 扣掉屋頂爬升。 */
  eaveHeight: 7 - 3 * Math.tan((60 * Math.PI) / 180),
  wallHeight: 7 - 3 * Math.tan((60 * Math.PI) / 180),
} as const;

/**
 * 相逢橋橋面高度：木橋面板頂 0.62m、覆雪面 0.70m（與 `SuspensionBridge` 幾何同源），
 * 站在橋上的 NPC 腳底必須抬到這個高度，否則會陷進橋板裡。
 */
export const SHIRAKAWA_BRIDGE_DECK_Y = 0.7;

/**
 * 村長挑戰攤位木造小亭的屋簷下緣高度（公尺）：亭頂四坡屋面從這裡往上收，
 * 頒獎演出的金色印章必須全程留在這條線以下，不得插穿亭頂。
 */
export const SHIRAKAWA_PAVILION_EAVE_Y = 2.0;

/** 三小屋：三棟同尺寸合掌屋斜向一字排開，棟與棟之間留 2m。 */
export const THREE_HOUSES = {
  count: 3,
  spacing: 2,
  rotation: -Math.PI / 6,
  first: { x: 8, z: 2 },
  /** 沿屋身 local x 軸往後排：中心距 = 屋寬 + 棟距。 */
  step: GASSHO_HOUSE.width + 2,
} as const;

export interface ShirakawaRoad {
  id: string;
  zoneId: ShirakawaZoneId;
  x: number;
  z: number;
  width: number;
  length: number;
  /** 走廊延伸方向：`z` 代表長邊沿 z。 */
  axis: 'x' | 'z';
  /** 兩側緩衝帶（公尺）：樹木與石燈籠都不得踏進。 */
  buffer: number;
}

const tree = (id: string, zoneId: ShirakawaZoneId, x: number, z: number, height = 8.8): ShirakawaProp => ({
  id, zoneId, kind: 'tree', x, z, width: 2.4, depth: 2.4, height,
});

const lantern = (id: string, zoneId: ShirakawaZoneId, x: number, z: number): ShirakawaProp => ({
  id, zoneId, kind: 'stone-lantern', x, z, width: 0.7, depth: 0.7, height: 1.8,
});

const sign = (
  id: string,
  zoneId: ShirakawaZoneId,
  x: number,
  z: number,
  labelJa: string,
  labelZh: string,
  labelEn: string,
  width = 1.7,
  height = 2.3,
): ShirakawaProp => ({
  id, zoneId, kind: 'sign', x, z, width, depth: 0.22, height,
  baseY: 0, tiltX: 0, tiltZ: 0, labelJa, labelZh, labelEn,
});

const gassho = (
  id: string,
  zoneId: ShirakawaZoneId,
  x: number,
  z: number,
  rotation = 0,
): ShirakawaProp => ({
  id, zoneId, kind: 'gassho', x, z,
  width: GASSHO_HOUSE.width, depth: GASSHO_HOUSE.depth, height: GASSHO_HOUSE.ridgeHeight,
  rotation,
});

const fenceRow = (zoneId: ShirakawaZoneId, z: number, count: number): ShirakawaProp[] => (
  Array.from({ length: count }, (_, index) => ({
    id: `fence-${zoneId}-${index + 1}`,
    zoneId,
    kind: 'fence' as const,
    // 五段木柵欄沿展望台平台前緣排開，最外側仍在 5.6m 平台半徑內。
    x: -3.2 + index * 1.6,
    z,
    width: 1.6,
    depth: 0.3,
    height: 1.15,
  }))
);

const THREE_HOUSE_PROPS: ShirakawaProp[] = Array.from({ length: THREE_HOUSES.count }, (_, index) => {
  const step = THREE_HOUSES.step * index;
  return {
    id: `three-houses-${index + 1}`,
    zoneId: 'shrine_three_houses' as const,
    kind: 'gassho' as const,
    x: THREE_HOUSES.first.x + Math.cos(THREE_HOUSES.rotation) * step,
    z: THREE_HOUSES.first.z + Math.sin(THREE_HOUSES.rotation) * step,
    width: GASSHO_HOUSE.width,
    depth: GASSHO_HOUSE.depth,
    height: GASSHO_HOUSE.ridgeHeight,
    rotation: THREE_HOUSES.rotation,
  };
});

export const SHIRAKAWA_PROPS: readonly ShirakawaProp[] = [
  // ── 分區 A：北端巴士總站 ＆ 荻町城跡展望台 ─────────────────────────────
  { id: 'a-bus-shelter', zoneId: 'bus_observatory', kind: 'shelter', x: -5.6, z: 4, width: 5.4, depth: 2.8, height: 2.9 },
  sign('a-bus-stop-sign', 'bus_observatory', -2.95, 6.6, '白川郷バスターミナル', '白川鄉巴士總站', 'Shirakawa-go Bus Terminal'),
  { id: 'a-street-lamp', zoneId: 'bus_observatory', kind: 'lamp', x: -3.0, z: 1.2, width: 0.4, depth: 0.4, height: 3.6 },
  { id: 'a-shuttle-bus', zoneId: 'bus_observatory', kind: 'bus', x: 4.3, z: 5.5, width: 2.6, depth: 9, height: 3.0 },
  // 木棧雪階長在展望台正面（朝向巴士總站），座標與 `shirakawaObservatoryStairs` 同源。
  { id: 'a-stairs', zoneId: 'bus_observatory', kind: 'stairs', x: 0, z: -7.6, width: 2.4, depth: 3.6, height: 2.4 },
  ...fenceRow('bus_observatory', -18.6, 5),
  { id: 'a-binoculars', zoneId: 'bus_observatory', kind: 'binoculars', x: 0, z: -17.2, width: 0.8, depth: 0.8, height: 1.5 },
  sign('a-observatory-sign', 'bus_observatory', -7.4, -14.4, '荻町城跡展望台', '荻町城跡展望台', 'Ogimachi Castle Ruins Observatory', 2.1, 2.0),
  { id: 'a-mini-1', zoneId: 'bus_observatory', kind: 'miniature', x: -4.6, z: -25.4, width: 2.4, depth: 2.0, height: 2.8 },
  { id: 'a-mini-2', zoneId: 'bus_observatory', kind: 'miniature', x: 0, z: -25.8, width: 2.4, depth: 2.0, height: 2.8 },
  { id: 'a-mini-3', zoneId: 'bus_observatory', kind: 'miniature', x: 4.6, z: -25.4, width: 2.4, depth: 2.0, height: 2.8 },
  tree('a-cedar-1', 'bus_observatory', -13, -2),
  tree('a-cedar-2', 'bus_observatory', 13, -1),
  tree('a-cedar-3', 'bus_observatory', -14, -10, 9.5),
  tree('a-cedar-4', 'bus_observatory', 14, -11, 9.5),
  tree('a-cedar-5', 'bus_observatory', -12, 12),
  tree('a-cedar-6', 'bus_observatory', 12, 13),

  // ── 分區 B：和田家聚落 ＆ 室內圍爐裏 ──────────────────────────────────
  gassho('b-wada-house', 'wada_village', -7, -4),
  gassho('b-house-2', 'wada_village', 7, -5),
  gassho('b-house-3', 'wada_village', -7, 5),
  gassho('b-house-4', 'wada_village', 7, 7),
  gassho('b-house-5', 'wada_village', -6.5, 13),
  { id: 'b-pavilion', zoneId: 'wada_village', kind: 'pavilion', x: -6.5, z: -11, width: 3, depth: 2.4, height: 2.6 },
  sign('b-bus-stop-sign', 'wada_village', 3.2, 10.5, '白川郷バス停', '白川鄉巴士站', 'Shirakawa-go Bus Stop', 1.5, 2.2),
  sign('b-village-sign', 'wada_village', 3.2, -9.5, '和田家・合掌集落', '和田家・合掌集落', 'Wada House · Gassho Settlement', 2.0, 2.3),
  lantern('b-lantern-1', 'wada_village', -3.2, -8),
  lantern('b-lantern-2', 'wada_village', 3.2, 0),
  lantern('b-lantern-3', 'wada_village', -3.2, 8),
  tree('b-cedar-1', 'wada_village', -13, -11),
  tree('b-cedar-2', 'wada_village', 13, -12, 9.5),
  tree('b-cedar-3', 'wada_village', -13, 9),
  tree('b-cedar-4', 'wada_village', 13, 12),
  tree('b-cedar-5', 'wada_village', 12.5, -1, 8),

  // ── 分區 C：白川八幡神社 ＆ 忠兵衛三小屋 ─────────────────────────────
  { id: 'c-torii', zoneId: 'shrine_three_houses', kind: 'torii', x: -7, z: -4, width: 4.6, depth: 0.7, height: 4.2 },
  { id: 'c-shrine-hall', zoneId: 'shrine_three_houses', kind: 'shrine-hall', x: -8.4, z: -9, width: 5, depth: 4, height: 3.6 },
  { id: 'c-ema-wall', zoneId: 'shrine_three_houses', kind: 'ema-wall', x: -8.4, z: 5, width: 5, depth: 0.5, height: 2.2 },
  lantern('c-lantern-1', 'shrine_three_houses', -4.3, -2),
  lantern('c-lantern-2', 'shrine_three_houses', -4.3, 1),
  lantern('c-lantern-3', 'shrine_three_houses', -4.3, 4),
  lantern('c-lantern-4', 'shrine_three_houses', -10.2, -2),
  lantern('c-lantern-5', 'shrine_three_houses', -10.2, 1),
  lantern('c-lantern-6', 'shrine_three_houses', -10.2, 4),
  ...THREE_HOUSE_PROPS,
  sign('c-photo-sign', 'shrine_three_houses', 5.4, 7, '撮影スポット', '拍照點', 'Photo Spot', 2.2, 1.6),
  sign('c-bus-stop-sign', 'shrine_three_houses', 3.4, 10.4, '白川郷バス停', '白川鄉巴士站', 'Shirakawa-go Bus Stop', 1.5, 2.2),
  sign('c-shrine-sign', 'shrine_three_houses', -3.2, -8, '白川八幡神社', '白川八幡神社', 'Shirakawa Hachiman Shrine', 2.0, 2.3),
  tree('c-cedar-1', 'shrine_three_houses', -15, -8),
  tree('c-cedar-2', 'shrine_three_houses', -15, 9),
  tree('c-cedar-3', 'shrine_three_houses', 2, -14),
  tree('c-cedar-4', 'shrine_three_houses', 13, 12),
  tree('c-cedar-5', 'shrine_three_houses', 26, 2, 9.5),

  // ── 分區 D：相逢橋河岸夜景 ───────────────────────────────────────────
  { id: 'd-river', zoneId: 'deai_bridge', kind: 'river', x: 0, z: 0, width: 64, depth: 9, height: 0 },
  { id: 'd-bridge', zoneId: 'deai_bridge', kind: 'bridge', x: 0, z: 0, width: 3.2, depth: 13, height: 1.2 },
  gassho('d-panorama-1', 'deai_bridge', 0, -12),
  gassho('d-panorama-2', 'deai_bridge', -8.5, -13),
  gassho('d-panorama-3', 'deai_bridge', 8.5, -13),
  gassho('d-near-house-1', 'deai_bridge', -10.5, 10.5),
  gassho('d-near-house-2', 'deai_bridge', 10.5, 10.5),
  { id: 'd-lamp-1', zoneId: 'deai_bridge', kind: 'lamp', x: -2.6, z: 9, width: 0.4, depth: 0.4, height: 3.4 },
  { id: 'd-lamp-2', zoneId: 'deai_bridge', kind: 'lamp', x: 2.6, z: 9, width: 0.4, depth: 0.4, height: 3.4 },
  // 相逢橋旁的和風告示牌：牌面依「ライトアップ」五個全寬字撐寬，字級不再被擠到貼邊裁切。
  sign('d-illumination-post', 'deai_bridge', 2.4, 5.6, 'ライトアップ', '點燈開關', 'Illumination Switch', 1.15, 1.7),
  sign('d-bus-stop-sign', 'deai_bridge', 4.4, 11, '白川郷バス停', '白川鄉巴士站', 'Shirakawa-go Bus Stop', 1.5, 2.2),
  tree('d-cedar-1', 'deai_bridge', -17, 11),
  tree('d-cedar-2', 'deai_bridge', 17, 12),
  tree('d-cedar-3', 'deai_bridge', -15, -8, 9.5),
  tree('d-cedar-4', 'deai_bridge', 15, -9, 9.5),
  tree('d-cedar-5', 'deai_bridge', -10, 1, 8),
  tree('d-cedar-6', 'deai_bridge', 10, 1, 8),
];

export const SHIRAKAWA_ROADS: readonly ShirakawaRoad[] = [
  { id: 'a-road', zoneId: 'bus_observatory', x: 0, z: 1.5, width: 4.5, length: 21, axis: 'z', buffer: 0.5 },
  { id: 'b-road', zoneId: 'wada_village', x: 0, z: 0, width: 4.5, length: 27, axis: 'z', buffer: 0.5 },
  { id: 'c-road', zoneId: 'shrine_three_houses', x: 0, z: 0, width: 4, length: 23, axis: 'z', buffer: 0.5 },
  { id: 'd-road', zoneId: 'deai_bridge', x: 0, z: 10.4, width: 3.2, length: 8.4, axis: 'z', buffer: 0.5 },
  { id: 'd-bridge-deck', zoneId: 'deai_bridge', x: 0, z: 0, width: 3.2, length: 13, axis: 'z', buffer: 0.5 },
];

/** 建築量體：樹木碰撞盒不得與這些道具相交。 */
export const SHIRAKAWA_SOLID_KINDS: readonly ShirakawaPropKind[] = [
  'gassho', 'miniature', 'shelter', 'pavilion', 'shrine-hall', 'ema-wall', 'torii', 'bridge', 'bus',
];

/** 雪道走廊必須淨空的物件種類。 */
export const SHIRAKAWA_CORRIDOR_CLEAR_KINDS: readonly ShirakawaPropKind[] = ['tree', 'stone-lantern'];

export function shirakawaPropsForZone(zoneId: ShirakawaZoneId): ShirakawaProp[] {
  return SHIRAKAWA_PROPS.filter((prop) => prop.zoneId === zoneId);
}

export function shirakawaRoadsForZone(zoneId: ShirakawaZoneId): ShirakawaRoad[] {
  return SHIRAKAWA_ROADS.filter((road) => road.zoneId === zoneId);
}

export function shirakawaPropById(id: string): ShirakawaProp | undefined {
  return SHIRAKAWA_PROPS.find((prop) => prop.id === id);
}

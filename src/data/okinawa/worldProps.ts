/**
 * 沖繩旅行島五大觀光區的道具座標與碰撞箱（純資料層）。
 *
 * 3D 場景與 `features/okinawa/engine/` 的碰撞判定共用同一組數字，
 * 因此建築外牆、門墩與街景道具的位置永遠不會走位。
 */
import {
  KOKUSAI_ARCADE,
  KOKUSAI_ARCH,
  KOKUSAI_BOLLARDS,
  KOKUSAI_PALMS,
  KOKUSAI_PLANTERS,
  KOKUSAI_SHOP_BOXES,
  KOKUSAI_SHOP_FRONT_X,
  KOKUSAI_SHOPS,
  KOKUSAI_STREET_SIGNS,
  KOKUSAI_UTILITY_POLES,
} from './kokusaiDori';
import { SHURI_CASTLE_WALL_BOXES, SHURI_CASTLE_RAMPARTS } from './shuriCastle';
import { SHURI_MINSHUKU, SHURI_MINSHUKU_OBSTACLE } from './shuriMinshuku';
import { SENAGA_CLUSTER_SHOP_BOXES } from './senagaTerrace';
import { SENAGA_TERRACE_COLLISION_BOXES } from './senagaCollision';
import { TAKETOMI_BRIDGE_RAIL_BOXES } from './taketomiBridge';
import { SENAGA_PLAZA_OBSTACLE_BOXES } from './senagaPlaza';
import { SENAGA_PLAZA_DECOR_BOXES } from './senagaPlazaDecor';
import { OKINAWA_SENAGA_SHUTTLE_BUS_OBSTACLE_BOXES } from './shuttleBus';

export interface OkinawaObstacleBox {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface OkinawaProp2 {
  x: number;
  z: number;
}

export interface OkinawaSignProp extends OkinawaProp2 {
  text: string;
  color: string;
  rotation?: number;
}

/** 以中心點與寬深建立碰撞箱；寬深不含角色半徑，由引擎統一外擴。 */
export function obstacleBox(
  id: string,
  centerX: number,
  centerZ: number,
  width: number,
  depth: number,
): OkinawaObstacleBox {
  return {
    id,
    minX: centerX - width / 2,
    maxX: centerX + width / 2,
    minZ: centerZ - depth / 2,
    maxZ: centerZ + depth / 2,
  };
}

const NAHA_TERMINAL = { x: 8.6, z: 17.4 };
const NAHA_SHISA_GATE = { x: 0, z: 16.5 };
const NAHA_CUSTOMS_BOOTH = { x: -3.0, z: 16.5 };
const NAHA_BUS_STOP = { x: 2.6, z: 11.2 };
const NAHA_DEPARTURE = { x: -8.6, z: 17.4 };

const SHURI_MINSHUKU_POS = SHURI_MINSHUKU;

/**
 * 壺屋やちむん工坊：首里駅高架軌道西側的開闊草地。
 * 整組往石疊道與輕軌這一側平移約 4.5m（舊座標 −6.7, −4.3），
 * 落在石疊道與高架軌道之間的舒適草地：
 * 與石疊道最近的外框角留 4m、離古民家民宿「美ら島の宿」約 28m、
 * 離首里站階梯落地點約 12m，不會擋住月台樓梯，也不壓到国際通的散步道。
 * 建築、登窯、展示架與招牌整體等比放大 1.45 倍，從攤販亭擴建為赤瓦木造陶器工坊。
 */
const SHURI_TSUBOYA = { x: -7.5, z: -8.75 };

/**
 * 工坊正面（木地板、拉坯台、展示架與陶藝師父所在的 local +Z 面）
 * 正對首里站高架軌道：`(sin θ, cos θ) ≈ (0.915, 0.403)` 指向最近的軌道取樣點。
 * 這個角度由 `okinawaYachimunPlacement.test.ts` 守門。
 */
const YACHIMUN_ROTATION = 1.157832;
/** 原始工坊以 0.8 倍建模；0.8 → 1.16 等於整體等比放大 1.45 倍。 */
const YACHIMUN_BASE_SCALE = 0.8;
const YACHIMUN_SCALE = 1.16;
/** 工坊木地板：踏板厚度與頂面高度（本地尺度，乘上 `YACHIMUN_SCALE` 才是世界高度）。 */
const YACHIMUN_DECK = { thickness: 0.14, topLocalY: 0.2 } as const;

/** 三台拉坯機工作站：全部排在半開放的工坊前緣，等距面向走道。 */
const YACHIMUN_WHEEL_STATIONS = [
  { id: 'throwing-west', x: -0.95, z: 2.45, yaw: 0.12 },
  { id: 'throwing-centre', x: 0.05, z: 2.45, yaw: 0 },
  { id: 'throwing-east', x: 1.05, z: 2.45, yaw: -0.14 },
] as const;

/** 陰乾展示木架：兩座多層木架錯落在工坊後半。 */
const YACHIMUN_RACKS = [
  { id: 'drying-west', x: -0.72, z: 1.15, width: 1.5, depth: 0.55, tiers: 3 },
  { id: 'drying-east', x: 0.65, z: 1.1, width: 1.1, depth: 0.5, tiers: 2 },
] as const;

/** 師父站在最東側拉坯機旁，面向轉輪；不與拉坯機、木凳或展示架重疊。 */
const YACHIMUN_MASTER_LOCAL = { x: 1.9, z: 2.05 } as const;
const YACHIMUN_MASTER_FACING = YACHIMUN_ROTATION + Math.atan2(
  YACHIMUN_WHEEL_STATIONS[2].x - YACHIMUN_MASTER_LOCAL.x,
  YACHIMUN_WHEEL_STATIONS[2].z - YACHIMUN_MASTER_LOCAL.z,
);

function yachimunWorldPoint(localX: number, localZ: number): OkinawaProp2 {
  const cos = Math.cos(YACHIMUN_ROTATION);
  const sin = Math.sin(YACHIMUN_ROTATION);
  return {
    x: SHURI_TSUBOYA.x + YACHIMUN_SCALE * (localX * cos + localZ * sin),
    z: SHURI_TSUBOYA.z + YACHIMUN_SCALE * (-localX * sin + localZ * cos),
  };
}

export const SHURI_YACHIMUN_WORKSHOP = {
  origin: { ...SHURI_TSUBOYA },
  rotation: YACHIMUN_ROTATION,
  scale: YACHIMUN_SCALE,
  /** 相對於原始 0.8 倍建模的放大倍率（1.45）。 */
  enlargement: YACHIMUN_SCALE / YACHIMUN_BASE_SCALE,
  /** 戶外登窯在工坊左側，柴堆整齊堆在窯邊。 */
  kilnLocal: { x: -2.55, z: 1.3 },
  firewoodLocal: { x: -2.55, z: 0.35 },
  /** 木地板：師父、三台拉坯機與兩座展示架都踩在同一個板面上。 */
  deck: {
    thickness: YACHIMUN_DECK.thickness,
    topLocalY: YACHIMUN_DECK.topLocalY,
    /** 世界座標的板面高度；師父雙腳齊平踩在這裡，不陷不浮。 */
    topY: YACHIMUN_DECK.topLocalY * YACHIMUN_SCALE,
  },
  local: {
    centerX: 0.3,
    centerZ: 1.9,
    width: 3.8,
    depth: 2.5,
    postHeight: 2.3,
    wheelLocal: { x: YACHIMUN_WHEEL_STATIONS[0].x, z: YACHIMUN_WHEEL_STATIONS[0].z },
    wheelStations: YACHIMUN_WHEEL_STATIONS,
    rackLocal: { x: YACHIMUN_RACKS[0].x, z: YACHIMUN_RACKS[0].z },
    racks: YACHIMUN_RACKS,
    clayBenchLocal: { x: 1.72, z: 0.95 },
    masterLocal: { ...YACHIMUN_MASTER_LOCAL },
    gateLocal: { x: 0.42, z: 0.05 },
  },
  /** 工坊屋簷與木地板的本地外框（碰撞與淨空測試共用同一份數字；登窯另在左側）。 */
  boundsLocal: { minX: -1.9, maxX: 2.5, minZ: 0.15, maxZ: 3.65 },
  /** 師父站在木地板上、雙腳貼齊板面；位置在最東側拉坯機旁。 */
  masterStand: yachimunWorldPoint(YACHIMUN_MASTER_LOCAL.x, YACHIMUN_MASTER_LOCAL.z),
  /** 師父面向最近一台拉坯機的世界 yaw。 */
  masterFacing: YACHIMUN_MASTER_FACING,
  wheelStand: yachimunWorldPoint(YACHIMUN_WHEEL_STATIONS[0].x, YACHIMUN_WHEEL_STATIONS[0].z),
  wheelStands: YACHIMUN_WHEEL_STATIONS.map((station) => ({
    id: station.id,
    ...yachimunWorldPoint(station.x, station.z),
  })),
  rackStand: yachimunWorldPoint(YACHIMUN_RACKS[0].x, YACHIMUN_RACKS[0].z),
  rackStands: YACHIMUN_RACKS.map((rack) => ({
    id: rack.id,
    width: rack.width,
    depth: rack.depth,
    ...yachimunWorldPoint(rack.x, rack.z),
  })),
  kilnStand: yachimunWorldPoint(-2.55, 1.3),
  firewoodStand: yachimunWorldPoint(-2.55, 0.35),
  clayBenchStand: yachimunWorldPoint(1.72, 0.95),
  /** 門口石獅子與唯一一塊「やちむん」木牌的位置。 */
  entrance: yachimunWorldPoint(0.42, 0.05),
  /** 木牌立在木地板正前方的入口走道，和工坊正面一起正對輕軌。 */
  signStand: yachimunWorldPoint(1.9, 3.9),
} as const;

const TAKETOMI_CORAL_WEST = { x: -2.9, z: -29.6 };
const TAKETOMI_CORAL_EAST = { x: 2.9, z: -29.6 };
const TAKETOMI_BUFFALO = { x: 3.1, z: -33.6 };

/** 商店街拱廊入口的兩根門柱（走進拱廊後由底牆擋住）。 */
const KOKUSAI_ARCADE_POSTS = [-1, 1].map((side) => ({
  x: KOKUSAI_SHOP_FRONT_X,
  z: KOKUSAI_ARCADE.z + side * KOKUSAI_ARCADE.postInset,
}));

/** 建築外牆、門墩與大型街景道具的碰撞箱（角色不可穿越）。 */
export const OKINAWA_OBSTACLE_BOXES: OkinawaObstacleBox[] = [
  obstacleBox('airport-terminal', NAHA_TERMINAL.x, NAHA_TERMINAL.z, 4.4, 6.2),
  obstacleBox('airport-departure', NAHA_DEPARTURE.x, NAHA_DEPARTURE.z, 3.2, 3.0),
  obstacleBox('airport-customs-booth', NAHA_CUSTOMS_BOOTH.x, NAHA_CUSTOMS_BOOTH.z, 1.7, 0.9),
  obstacleBox('airport-shisa-west', NAHA_SHISA_GATE.x - 1.5, NAHA_SHISA_GATE.z, 0.7, 0.7),
  obstacleBox('airport-shisa-east', NAHA_SHISA_GATE.x + 1.5, NAHA_SHISA_GATE.z, 0.7, 0.7),
  obstacleBox('kokusai-arch-west', -KOKUSAI_ARCH.width / 2, KOKUSAI_ARCH.z, 0.6, 0.7),
  obstacleBox('kokusai-arch-east', KOKUSAI_ARCH.width / 2, KOKUSAI_ARCH.z, 0.6, 0.7),
  ...KOKUSAI_SHOP_BOXES.map((box) => ({ ...box })),
  ...KOKUSAI_ARCADE_POSTS.map(({ x, z }, index) => obstacleBox(`kokusai-arcade-post-${index}`, x, z, 0.42, 0.42)),
  obstacleBox('kokusai-arcade-back', KOKUSAI_SHOP_FRONT_X + 3.6, KOKUSAI_ARCADE.z, 0.5, KOKUSAI_ARCADE.width),
  ...[-1, 1].map((side) => obstacleBox(
    `kokusai-arcade-wall-${side}`,
    KOKUSAI_SHOP_FRONT_X + 1.8,
    KOKUSAI_ARCADE.z + side * KOKUSAI_ARCADE.width / 2,
    3.6,
    0.2,
  )),
  obstacleBox('kokusai-vending', KOKUSAI_SHOP_FRONT_X - 0.6, -4.0, 0.9, 0.9),
  { id: 'shuri-minshuku', ...SHURI_MINSHUKU_OBSTACLE },
  ...SHURI_YACHIMUN_WORKSHOP.wheelStands.map((stand) => obstacleBox(
    `shuri-yachimun-${stand.id}`,
    stand.x,
    stand.z,
    0.7 * YACHIMUN_SCALE,
    0.7 * YACHIMUN_SCALE,
  )),
  ...SHURI_YACHIMUN_WORKSHOP.rackStands.map((stand) => obstacleBox(
    `shuri-yachimun-${stand.id}`,
    stand.x,
    stand.z,
    stand.width * YACHIMUN_SCALE,
    stand.depth * YACHIMUN_SCALE,
  )),
  obstacleBox('shuri-yachimun-kiln', SHURI_YACHIMUN_WORKSHOP.kilnStand.x, SHURI_YACHIMUN_WORKSHOP.kilnStand.z, 1.15 * YACHIMUN_SCALE, 1.0 * YACHIMUN_SCALE),
  obstacleBox('shuri-yachimun-firewood', SHURI_YACHIMUN_WORKSHOP.firewoodStand.x, SHURI_YACHIMUN_WORKSHOP.firewoodStand.z, 0.8 * YACHIMUN_SCALE, 0.55 * YACHIMUN_SCALE),
  obstacleBox('shuri-yachimun-clay-bench', SHURI_YACHIMUN_WORKSHOP.clayBenchStand.x, SHURI_YACHIMUN_WORKSHOP.clayBenchStand.z, 0.9 * YACHIMUN_SCALE, 0.5 * YACHIMUN_SCALE),
  ...SHURI_CASTLE_WALL_BOXES.map((box) => ({ ...box })),
  ...SHURI_CASTLE_RAMPARTS.map((box, index) => ({
    id: `shuri-rampart-${index}`,
    minX: box.minX,
    maxX: box.maxX,
    minZ: box.minZ,
    maxZ: box.maxZ,
  })),
  ...SENAGA_CLUSTER_SHOP_BOXES.map((box) => ({ ...box })),
  ...SENAGA_TERRACE_COLLISION_BOXES.map((box) => ({ ...box })),
  ...SENAGA_PLAZA_OBSTACLE_BOXES.map((box) => ({ ...box })),
  ...SENAGA_PLAZA_DECOR_BOXES.map((box) => ({
    id: box.id,
    minX: box.x - box.width / 2,
    maxX: box.x + box.width / 2,
    minZ: box.z - box.depth / 2,
    maxZ: box.z + box.depth / 2,
  })),
  ...OKINAWA_SENAGA_SHUTTLE_BUS_OBSTACLE_BOXES.map((box) => ({ ...box })),
  ...TAKETOMI_BRIDGE_RAIL_BOXES.map((box) => ({ ...box })),
  obstacleBox('taketomi-coral-west', TAKETOMI_CORAL_WEST.x, TAKETOMI_CORAL_WEST.z, 2.0, 0.6),
  obstacleBox('taketomi-coral-east', TAKETOMI_CORAL_EAST.x, TAKETOMI_CORAL_EAST.z, 2.0, 0.6),
  obstacleBox('taketomi-buffalo-cart', TAKETOMI_BUFFALO.x, TAKETOMI_BUFFALO.z, 1.8, 1.6),
];

/** Zone 1（南門起點）那霸空港的道具座標。 */
export const NAHA_AIRPORT_PROPS = {
  terminal: { ...NAHA_TERMINAL, scale: 2.3, rotation: -Math.PI / 2 },
  gate: { x: NAHA_SHISA_GATE.x, z: NAHA_SHISA_GATE.z, spacing: 3.0 },
  busStop: NAHA_BUS_STOP,
  departure: { ...NAHA_DEPARTURE, scale: 1.25, rotation: Math.PI / 2 },
  customsBooth: { ...NAHA_CUSTOMS_BOOTH, rotation: Math.PI },
  hibiscus: [
    { x: 2.2, z: 18.4 },
    { x: -2.2, z: 19.2 },
    { x: -6.4, z: 13.6 },
    { x: 6.0, z: 20.2 },
    { x: -11.0, z: 12.2 },
  ] as OkinawaProp2[],
  palms: [
    { x: 11.8, z: 21.0 },
    { x: -12.0, z: 14.0 },
    { x: 12.6, z: 12.6 },
  ] as OkinawaProp2[],
  signs: [
    { x: 5.2, z: 13.2, text: '那覇空港', color: '#2f6fb0' },
    { x: 4.6, z: 17.4, text: '到着ロビー', color: '#3f86c9' },
  ] as OkinawaSignProp[],
};

/** Zone 2（中央大道）国際通り商店街的道具座標。 */
export const KOKUSAI_DORI_PROPS = {
  arch: { x: 0, z: KOKUSAI_ARCH.z, width: KOKUSAI_ARCH.width, height: KOKUSAI_ARCH.height },
  arcade: { ...KOKUSAI_ARCADE },
  shops: KOKUSAI_SHOPS,
  bollards: KOKUSAI_BOLLARDS,
  palms: KOKUSAI_PALMS,
  planters: KOKUSAI_PLANTERS,
  utilityPoles: KOKUSAI_UTILITY_POLES as OkinawaProp2[],
  signs: KOKUSAI_STREET_SIGNS,
};

/** Zone 3（東丘高地）首里古街＆壺屋陶藝巷的道具座標（山丘高度見引擎）。 */
export const SHURI_STREET_PROPS = {
  minshuku: { x: SHURI_MINSHUKU_POS.x, z: SHURI_MINSHUKU_POS.z, y: 0, scale: 1, rotation: 0 },
  tsuboya: { ...SHURI_TSUBOYA, rotation: SHURI_YACHIMUN_WORKSHOP.rotation, scale: SHURI_YACHIMUN_WORKSHOP.scale },
  palms: [
    { x: 8.5, z: -4.6 },
    { x: 15.4, z: -4.0 },
    { x: 6.4, z: -11.4 },
    { x: 7.2, z: -13.6 },
    { x: 16.8, z: -13.2 },
    { x: 8.6, z: -22.6 },
    { x: 16.4, z: -29.6 },
  ] as OkinawaProp2[],
  /**
   * 花草都讓開金城町石畳道的石板步道（見 `data/okinawa/kinjoStonePath.ts`），
   * 往首里城的石疊階梯表面也保持乾淨，不再長出紅花灌木。
   */
  hibiscus: [
    { x: 1.2, z: -12.4 },
    { x: 16.2, z: -18.6 },
    { x: 8.2, z: -18.4 },
  ] as OkinawaProp2[],
  signs: [
    { x: 6.2, z: -14.6, text: '金城町石畳道', color: '#e09f3e' },
    { x: SHURI_YACHIMUN_WORKSHOP.signStand.x, z: SHURI_YACHIMUN_WORKSHOP.signStand.z, text: 'やちむん', color: '#b07d1c', rotation: YACHIMUN_ROTATION },
  ] as OkinawaSignProp[],
};

/** Zone 4（西南海岸）瀬長島露台周邊的造景（露台本體由資料與引擎常數組裝）。 */
export const SENAGA_PROPS = {
  palms: [
    { x: -19.6, z: 13.8 },
    { x: -8.4, z: 14.2 },
    { x: -8.0, z: 6.0 },
    { x: -20.0, z: 2.4 },
  ] as OkinawaProp2[],
  hibiscus: [
    { x: -19.2, z: 10.8 },
    { x: -4.6, z: 3.4 },
    { x: -19.4, z: 5.0 },
    { x: -8.8, z: 1.0 },
  ] as OkinawaProp2[],
  signs: [] as OkinawaSignProp[],
};

/** Zone 5（北岬秘境）竹富島星砂海灘的造景（橋與沙洲尺寸見引擎常數）。 */
export const TAKETOMI_PROPS = {
  buffaloCart: { ...TAKETOMI_BUFFALO, rotation: 0.7, scale: 0.9 },
  /** 星砂沙洲上唯一的「水牛車 のりば」木牌（木橋這一側不再重複擺放）。 */
  buffaloSign: { x: -1.4, z: -30.2, rotation: -0.4 },
  coralWalls: [
    { ...TAKETOMI_CORAL_WEST, rotation: 0.08 },
    { ...TAKETOMI_CORAL_EAST, rotation: -0.08 },
  ],
  starSand: [
    { x: -1.6, z: -30.6, radius: 0.5, seed: 3 },
    { x: 1.8, z: -33.8, radius: 0.6, seed: 11 },
    { x: -0.4, z: -35.4, radius: 0.45, seed: 23 },
  ],
  palms: [
    { x: -4.4, z: -33.2 },
    { x: 4.6, z: -29.8 },
  ] as OkinawaProp2[],
  signs: [] as OkinawaSignProp[],
};

/** 需要與 NPC 保持 1.0 以上中心距離的店面與地標（測試守門用）。 */
export const OKINAWA_NPC_OBSTACLES: { id: string; position: [number, number] }[] = [
  { id: 'entrance-shisa-gate', position: [NAHA_SHISA_GATE.x, NAHA_SHISA_GATE.z] },
  { id: 'entrance-shisa-west', position: [NAHA_SHISA_GATE.x - 1.5, NAHA_SHISA_GATE.z] },
  { id: 'entrance-shisa-east', position: [NAHA_SHISA_GATE.x + 1.5, NAHA_SHISA_GATE.z] },
  { id: 'airport-terminal', position: [NAHA_TERMINAL.x, NAHA_TERMINAL.z] },
  { id: 'airport-customs-booth', position: [NAHA_CUSTOMS_BOOTH.x, NAHA_CUSTOMS_BOOTH.z] },
  { id: 'airport-bus-stop', position: [NAHA_BUS_STOP.x, NAHA_BUS_STOP.z] },
  { id: 'airport-departure', position: [NAHA_DEPARTURE.x, NAHA_DEPARTURE.z] },
  { id: 'kokusai-arch-west', position: [-KOKUSAI_ARCH.width / 2, KOKUSAI_ARCH.z] },
  { id: 'kokusai-arch-east', position: [KOKUSAI_ARCH.width / 2, KOKUSAI_ARCH.z] },
  ...KOKUSAI_SHOPS.map((shop) => ({
    id: `kokusai-shop-${shop.id}`,
    position: [shop.side * KOKUSAI_SHOP_FRONT_X, shop.z] as [number, number],
  })),
  ...KOKUSAI_ARCADE_POSTS.map(({ x, z }, index) => ({
    id: `kokusai-arcade-post-${index}`,
    position: [x, z] as [number, number],
  })),
  { id: 'shuri-minshuku', position: [SHURI_MINSHUKU_POS.x, SHURI_MINSHUKU_POS.z] },
  { id: 'shuri-yachimun-wheel', position: [SHURI_YACHIMUN_WORKSHOP.wheelStand.x, SHURI_YACHIMUN_WORKSHOP.wheelStand.z] },
  { id: 'shuri-yachimun-rack', position: [SHURI_YACHIMUN_WORKSHOP.rackStand.x, SHURI_YACHIMUN_WORKSHOP.rackStand.z] },
  { id: 'shuri-gate', position: [12.0, -16.0] },
  { id: 'shuri-inner-gate', position: [12.0, -19.8] },
  { id: 'shuri-hall-entrance', position: [12.0, -24.2] },
  ...SENAGA_CLUSTER_SHOP_BOXES.map((box) => ({
    id: box.id,
    position: [(box.minX + box.maxX) / 2, (box.minZ + box.maxZ) / 2] as [number, number],
  })),
  { id: 'senaga-terrace', position: [-14.0, 13.0] },
  { id: 'taketomi-beach', position: [0, -30.0] },
  { id: 'taketomi-coral-wall-west', position: [TAKETOMI_CORAL_WEST.x, TAKETOMI_CORAL_WEST.z] },
  { id: 'taketomi-coral-wall-east', position: [TAKETOMI_CORAL_EAST.x, TAKETOMI_CORAL_EAST.z] },
  { id: 'taketomi-buffalo-cart', position: [TAKETOMI_BUFFALO.x, TAKETOMI_BUFFALO.z] },
];

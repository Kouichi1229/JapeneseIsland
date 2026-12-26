/**
 * 沖繩旅行島五大觀光區的道具座標與碰撞箱（純資料層）。
 *
 * 3D 場景與 `features/okinawa/engine/` 的碰撞判定共用同一組數字，
 * 因此建築外牆、門墩與街景道具的位置永遠不會走位。
 */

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
const NAHA_MONORAIL = { x: 14.2, z: 12.4 };
const NAHA_SHISA_GATE = { x: 0, z: 16.5 };
const NAHA_CUSTOMS_BOOTH = { x: -3.0, z: 16.5 };
const NAHA_BUS_STOP = { x: 2.6, z: 12.0 };
const NAHA_DEPARTURE = { x: -8.6, z: 17.4 };

const KOKUSAI_ARCH = { x: 0, z: 8.6 };
const KOKUSAI_SOBA = { x: -3.0, z: 7.2 };
const KOKUSAI_SOUVENIR = { x: -7.2, z: 0.4 };
const KOKUSAI_KONBINI = { x: 9.4, z: 2.2 };
const KOKUSAI_VENDING = { x: 4.4, z: 4.9 };
const KOKUSAI_POLE_WEST = { x: -5.5, z: 5.0 };
const KOKUSAI_POLE_EAST = { x: 5.5, z: 8.0 };
const MAKISHI_STATION = { x: 6.6, z: 9.0 };

const SHURI_MINSHUKU = { x: 13.9, z: -8.0 };
const SHURI_TSUBOYA = { x: 5.6, z: -12.4 };
const SHURI_STATION = { x: 16.8, z: -13.4 };

const TAKETOMI_CORAL_WEST = { x: -2.9, z: -29.6 };
const TAKETOMI_CORAL_EAST = { x: 2.9, z: -29.6 };
const TAKETOMI_BUFFALO = { x: 3.1, z: -33.6 };

/** 建築外牆、門墩與大型街景道具的碰撞箱（角色不可穿越）。 */
export const OKINAWA_OBSTACLE_BOXES: OkinawaObstacleBox[] = [
  obstacleBox('airport-terminal', NAHA_TERMINAL.x, NAHA_TERMINAL.z, 4.4, 6.2),
  obstacleBox('airport-departure', NAHA_DEPARTURE.x, NAHA_DEPARTURE.z, 3.2, 3.0),
  obstacleBox('airport-customs-booth', NAHA_CUSTOMS_BOOTH.x, NAHA_CUSTOMS_BOOTH.z, 1.7, 0.9),
  obstacleBox('airport-shisa-west', NAHA_SHISA_GATE.x - 1.5, NAHA_SHISA_GATE.z, 0.7, 0.7),
  obstacleBox('airport-shisa-east', NAHA_SHISA_GATE.x + 1.5, NAHA_SHISA_GATE.z, 0.7, 0.7),
  obstacleBox('airport-monorail', NAHA_MONORAIL.x, NAHA_MONORAIL.z, 1.8, 1.8),
  obstacleBox('kokusai-arch-west', KOKUSAI_ARCH.x - 3.1, KOKUSAI_ARCH.z, 0.6, 0.7),
  obstacleBox('kokusai-arch-east', KOKUSAI_ARCH.x + 3.1, KOKUSAI_ARCH.z, 0.6, 0.7),
  obstacleBox('kokusai-soba-stand', KOKUSAI_SOBA.x, KOKUSAI_SOBA.z, 2.6, 1.8),
  obstacleBox('kokusai-souvenir-shop', KOKUSAI_SOUVENIR.x, KOKUSAI_SOUVENIR.z, 3.8, 3.0),
  obstacleBox('kokusai-konbini', KOKUSAI_KONBINI.x, KOKUSAI_KONBINI.z, 3.4, 2.8),
  obstacleBox('kokusai-vending', KOKUSAI_VENDING.x, KOKUSAI_VENDING.z, 0.9, 0.9),
  obstacleBox('kokusai-pole-west', KOKUSAI_POLE_WEST.x, KOKUSAI_POLE_WEST.z, 0.5, 0.5),
  obstacleBox('kokusai-pole-east', KOKUSAI_POLE_EAST.x, KOKUSAI_POLE_EAST.z, 0.5, 0.5),
  obstacleBox('makishi-station', MAKISHI_STATION.x, MAKISHI_STATION.z, 1.8, 1.6),
  obstacleBox('shuri-minshuku', SHURI_MINSHUKU.x, SHURI_MINSHUKU.z, 3.2, 3.0),
  obstacleBox('shuri-tsuboya-rack', SHURI_TSUBOYA.x, SHURI_TSUBOYA.z, 2.0, 1.8),
  obstacleBox('shuri-station', SHURI_STATION.x, SHURI_STATION.z, 1.8, 1.8),
  obstacleBox('taketomi-coral-west', TAKETOMI_CORAL_WEST.x, TAKETOMI_CORAL_WEST.z, 2.0, 0.6),
  obstacleBox('taketomi-coral-east', TAKETOMI_CORAL_EAST.x, TAKETOMI_CORAL_EAST.z, 2.0, 0.6),
  obstacleBox('taketomi-buffalo-cart', TAKETOMI_BUFFALO.x, TAKETOMI_BUFFALO.z, 1.8, 1.6),
];

/** Zone 1（南門起點）那霸空港的道具座標。 */
export const NAHA_AIRPORT_PROPS = {
  terminal: { ...NAHA_TERMINAL, scale: 2.3, rotation: -Math.PI / 2 },
  monorail: { ...NAHA_MONORAIL, scale: 1.7, rotation: -Math.PI / 2 },
  gate: { x: NAHA_SHISA_GATE.x, z: NAHA_SHISA_GATE.z, spacing: 3.0 },
  busStop: NAHA_BUS_STOP,
  departure: { ...NAHA_DEPARTURE, scale: 1.25, rotation: Math.PI / 2 },
  customsBooth: { ...NAHA_CUSTOMS_BOOTH, rotation: Math.PI },
  hibiscus: [
    { x: 2.2, z: 17.6 },
    { x: -2.2, z: 18.4 },
    { x: -5.4, z: 15.2 },
    { x: 5.0, z: 18.8 },
  ] as OkinawaProp2[],
  palms: [
    { x: 11.4, z: 20.2 },
    { x: -11.2, z: 14.6 },
  ] as OkinawaProp2[],
  signs: [
    { x: 6.0, z: 15.0, text: '那覇空港', color: '#2f6fb0' },
    { x: -6.4, z: 18.6, text: '到着ロビー', color: '#3f86c9' },
  ] as OkinawaSignProp[],
};

/** Zone 2（中央大道）國際通＆牧志公設市場的道具座標。 */
export const KOKUSAI_DORI_PROPS = {
  arch: { ...KOKUSAI_ARCH, width: 7.0, height: 4.4 },
  soba: { ...KOKUSAI_SOBA, rotation: 0.18, scale: 1.5 },
  souvenir: { ...KOKUSAI_SOUVENIR, rotation: Math.PI / 2, scale: 1.5 },
  konbini: { ...KOKUSAI_KONBINI, rotation: -Math.PI / 2, scale: 1.4 },
  vending: [
    { ...KOKUSAI_VENDING, rotation: -0.5 },
    { x: 12.0, z: 5.4, rotation: -1.1 },
  ],
  utilityPoles: [KOKUSAI_POLE_WEST, KOKUSAI_POLE_EAST] as OkinawaProp2[],
  makishiStation: { ...MAKISHI_STATION, scale: 1.5, rotation: -Math.PI / 2 },
  palms: [
    { x: -9.6, z: 6.6 },
    { x: 9.8, z: -3.8 },
  ] as OkinawaProp2[],
  hibiscus: [
    { x: -4.6, z: -2.6 },
    { x: 3.2, z: 6.4 },
    { x: 8.0, z: 6.2 },
  ] as OkinawaProp2[],
  signs: [
    { x: 3.0, z: 5.6, text: '国際通り', color: '#d9532f' },
    { x: -4.6, z: 5.4, text: '沖縄そば', color: '#9c3a2c' },
    { x: 6.4, z: -6.4, text: '牧志市場', color: '#3f7d54' },
  ] as OkinawaSignProp[],
};

/** Zone 3（東丘高地）首里紅瓦古街＆壺屋陶藝巷的道具座標（山丘高度見引擎）。 */
export const SHURI_STREET_PROPS = {
  minshuku: { ...SHURI_MINSHUKU, y: 1.0, scale: 1.42, rotation: Math.PI * 0.92 },
  tsuboya: { ...SHURI_TSUBOYA, rotation: 0.42, scale: 1.6 },
  station: { ...SHURI_STATION, scale: 1.6, rotation: 0 },
  palms: [
    { x: 8.6, z: -6.6 },
    { x: 15.0, z: -3.4 },
    { x: 6.4, z: -9.0 },
  ] as OkinawaProp2[],
  hibiscus: [
    { x: 9.6, z: -10.6 },
    { x: 13.6, z: -11.4 },
    { x: 7.0, z: -16.0 },
  ] as OkinawaProp2[],
  signs: [
    { x: 9.0, z: -13.0, text: 'やちむん', color: '#e09f3e' },
    { x: 15.6, z: -10.6, text: '首里城公園', color: '#b3402a' },
  ] as OkinawaSignProp[],
};

/** Zone 4（西南海岸）瀨長島露台周邊的造景（露台本體由引擎常數組裝）。 */
export const SENAGA_PROPS = {
  palms: [
    { x: -8.6, z: 11.6 },
    { x: -19.0, z: 6.0 },
  ] as OkinawaProp2[],
  hibiscus: [
    { x: -10.8, z: 2.6 },
    { x: -18.2, z: 3.2 },
  ] as OkinawaProp2[],
  signs: [{ x: -10.6, z: 6.2, text: '瀬長島', color: '#2f9fb5' }] as OkinawaSignProp[],
};

/** Zone 5（北岬秘境）竹富島星砂海灘的造景（橋與沙洲尺寸見引擎常數）。 */
export const TAKETOMI_PROPS = {
  buffaloCart: { ...TAKETOMI_BUFFALO, rotation: 0.7, scale: 0.9 },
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
  signs: [{ x: -2.4, z: -27.6, text: '星砂の浜', color: '#e0a33a' }] as OkinawaSignProp[],
};

/** 需要與 NPC 保持 1.0 以上中心距離的裝飾物（測試守門用）。 */
export const OKINAWA_NPC_OBSTACLES: { id: string; position: [number, number] }[] = [
  { id: 'entrance-shisa-gate', position: [NAHA_SHISA_GATE.x, NAHA_SHISA_GATE.z] },
  { id: 'entrance-shisa-west', position: [NAHA_SHISA_GATE.x - 1.5, NAHA_SHISA_GATE.z] },
  { id: 'entrance-shisa-east', position: [NAHA_SHISA_GATE.x + 1.5, NAHA_SHISA_GATE.z] },
  { id: 'airport-terminal', position: [NAHA_TERMINAL.x, NAHA_TERMINAL.z] },
  { id: 'airport-monorail', position: [NAHA_MONORAIL.x, NAHA_MONORAIL.z] },
  { id: 'airport-bus-stop', position: [NAHA_BUS_STOP.x, NAHA_BUS_STOP.z] },
  { id: 'airport-departure', position: [NAHA_DEPARTURE.x, NAHA_DEPARTURE.z] },
  { id: 'kokusai-arch', position: [KOKUSAI_ARCH.x, KOKUSAI_ARCH.z] },
  { id: 'kokusai-soba-stand', position: [KOKUSAI_SOBA.x, KOKUSAI_SOBA.z] },
  { id: 'kokusai-souvenir-shop', position: [KOKUSAI_SOUVENIR.x, KOKUSAI_SOUVENIR.z] },
  { id: 'kokusai-konbini', position: [KOKUSAI_KONBINI.x, KOKUSAI_KONBINI.z] },
  { id: 'kokusai-vending', position: [KOKUSAI_VENDING.x, KOKUSAI_VENDING.z] },
  { id: 'makishi-station', position: [MAKISHI_STATION.x, MAKISHI_STATION.z] },
  { id: 'shuri-minshuku', position: [SHURI_MINSHUKU.x, SHURI_MINSHUKU.z] },
  { id: 'shuri-tsuboya-rack', position: [SHURI_TSUBOYA.x, SHURI_TSUBOYA.z] },
  { id: 'shuri-station', position: [SHURI_STATION.x, SHURI_STATION.z] },
  { id: 'taketomi-beach', position: [0, -30.0] },
  { id: 'taketomi-coral-wall-west', position: [TAKETOMI_CORAL_WEST.x, TAKETOMI_CORAL_WEST.z] },
  { id: 'taketomi-coral-wall-east', position: [TAKETOMI_CORAL_EAST.x, TAKETOMI_CORAL_EAST.z] },
  { id: 'taketomi-buffalo-cart', position: [TAKETOMI_BUFFALO.x, TAKETOMI_BUFFALO.z] },
  { id: 'senaga-terrace', position: [-14.0, 10.2] },
];

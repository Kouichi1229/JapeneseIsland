/**
 * 金澤茶街・前四站店面室內的純幾何計畫。
 *
 * 房間一律長在町家排屋的量體裡（立面 X=+2.2、屋身到 X=+8.2），
 * 站點 z 就是房間中心，櫃檯、貨架、座位、燈籠與店員站位全部集中在這裡。
 * 第五站「河岸佈告欄」是純戶外互動（見 `teaStreetBoardFocus.ts`），沒有室內房間。
 * 3D 元件只讀取這些數字，不得另寫尺寸；本檔不碰 React、Three.js 或瀏覽器 API。
 */
import { MACHIYA_ROW, TEA_STREET_STATIONS, type TeaStreetStationId } from './teaStreetLayout';
import type { CharacterEyeStyle, CharacterHairstyle, CharacterMouthStyle } from '../../../types';

/** 只有前四間町家有室內店面；佈告欄在戶外。 */
export type ShopInteriorId = Exclude<TeaStreetStationId, 'board'>;
export type ShopFloorKind = 'tatami' | 'stone' | 'wood';
export type ShopCounterKind = 'display' | 'desk' | 'table';
export type ShopCircle = { x: number; z: number; radius: number };

/** 室內淨尺寸：房間夾在町家立面與背牆之間，天花板留給吊燈籠。 */
export const SHOP_ROOM = {
  minX: 2.4,
  maxX: 7.9,
  halfZ: 2.25,
  ceilingY: 3.2,
  wallThickness: 0.16,
  doorWidth: 1.6,
  doorHeight: 2.16,
  counterX: 5.45,
  counterDepth: 0.7,
  npcX: 6.7,
} as const;

/**
 * 店內待機機位：站在房間中央偏後上方，斜俯角看整個店面。
 * 機位與四面牆、天花板都留出 `clearance` 淨距，關掉對話框也不會把鏡頭推進米色牆體。
 */
export const SHOP_CAMERA = {
  /** 機位離牆面、天花板的最小淨距。 */
  clearance: 0.55,
  /** 機位高度：高於玩家、低於天花吊樑。 */
  height: 2.55,
  /** 機位離開口側牆的退讓距離。 */
  doorInsetX: 1.05,
  /** 機位離後側牆的退讓距離，鏡頭不會貼在側牆上。 */
  backInsetZ: 0.85,
  /** 視線落點高度：略低於機位，形成斜俯角。 */
  lookAtHeight: 1.15,
  /** 視線落點離背牆的距離：櫃檯、貨架與店員都在畫面裡。 */
  lookAtInsetX: 1.35,
  /** 視線落點往店內偏移，櫃檯與店員剛好落在畫面中央。 */
  lookAtOffsetZ: -0.95,
} as const;

/** 店員手持道具：和菓子托盤、抹茶碗、帳簿、禮盒。 */
export type ShopNpcProp = 'tray' | 'matcha-bowl' | 'ledger' | 'gift-box';

export interface ShopNpcOutfit {
  /** 和服主色。 */
  garment: string;
  /** 腰帶。 */
  obi: string;
  /** 內領／襯衫。 */
  collar: string;
  /** 袴擺／褲子。 */
  lower: string;
  /** 木屐／足袋。 */
  boots?: string;
  /** 白色割烹著圍裙。 */
  apron?: string;
  /** 和菓子店頭巾。 */
  headscarf?: string;
  /** 黑羽織。 */
  haori?: string;
  /** Q 版髮型、眼型與嘴型。 */
  hairStyle: CharacterHairstyle;
  eyeStyle: CharacterEyeStyle;
  mouthStyle: CharacterMouthStyle;
  /** 胸前捧著的道具，維持各店辨識度。 */
  prop: ShopNpcProp;
  hair: string;
  skin: string;
}

export interface ShopInteriorNpcSpec {
  nameJa: string;
  nameZh: string;
  nameEn: string;
  roleZh: string;
  roleEn: string;
  x: number;
  z: number;
  /** 面向門口（-X）。 */
  facing: number;
  outfit: ShopNpcOutfit;
}

export interface ShopCounter {
  kind: ShopCounterKind;
  x: number;
  z: number;
  /** Z 方向長度。 */
  length: number;
  height: number;
  depth: number;
}

export interface ShopShelf {
  x: number;
  z: number;
  /** 沿著 X 或 Z 方向擺放。 */
  axis: 'x' | 'z';
  length: number;
  depth: number;
  height: number;
  rows: number;
  goods: string[];
}

export interface ShopSeat {
  x: number;
  z: number;
  rotY: number;
  radius: number;
  /** 長凳型座位（店內歇腳處）；沒有 bench 就是單張坐墊。 */
  bench?: boolean;
}

export interface ShopLamp {
  x: number;
  z: number;
  /** 吊繩長度：燈籠底 = ceilingY - drop。 */
  drop: number;
  color: string;
}

export interface ShopFeatures {
  /** 展示櫃（和菓子）。 */
  glassCase?: boolean;
  /** 茶具與鐵壺。 */
  teaSet?: boolean;
  /** 鑰匙架。 */
  keyRack?: boolean;
  /** 禮盒。 */
  gifts?: boolean;
}

export interface ShopPalette {
  wall: string;
  wainscot: string;
  beam: string;
  ceiling: string;
  floor: string;
  floorAlt: string;
  accent: string;
}

export interface ShopInteriorSpec {
  id: ShopInteriorId;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  ceilingY: number;
  doorZ: number;
  doorWidth: number;
  doorHeight: number;
  floor: ShopFloorKind;
  palette: ShopPalette;
  /** 進店後玩家落點與可行走範圍。 */
  spawn: [number, number];
  /** 街上門口：進店動畫的起點。 */
  streetDoor: [number, number];
  walk: { minX: number; maxX: number; minZ: number; maxZ: number };
  camera: { position: [number, number, number]; target: [number, number, number] };
  counter: ShopCounter;
  shelves: ShopShelf[];
  seats: ShopSeat[];
  lamps: ShopLamp[];
  features: ShopFeatures;
  obstacles: ShopCircle[];
  npc: ShopInteriorNpcSpec;
}

const stationZ = (id: ShopInteriorId) => TEA_STREET_STATIONS.find((station) => station.id === id)?.z ?? 0;

type ShopInput = Omit<
  ShopInteriorSpec,
  'minX' | 'maxX' | 'minZ' | 'maxZ' | 'ceilingY' | 'doorZ' | 'doorWidth' | 'doorHeight' | 'spawn' | 'streetDoor' | 'walk' | 'camera' | 'npc'
> & { npc: Omit<ShopInteriorNpcSpec, 'x' | 'z' | 'facing'> };

/** 房間框、門口、落點與相機一律由站點 z 推導，五間店不會各寫一套數字。 */
export function makeShop(input: ShopInput): ShopInteriorSpec {
  const z = stationZ(input.id);
  const { minX, maxX, halfZ, ceilingY, doorWidth, doorHeight, counterDepth } = SHOP_ROOM;
  return {
    ...input,
    minX,
    maxX,
    minZ: z - halfZ,
    maxZ: z + halfZ,
    ceilingY,
    doorZ: z,
    doorWidth,
    doorHeight,
    spawn: [4.3, z - 1.3],
    streetDoor: [1.5, z],
    walk: {
      minX: 3.35,
      maxX: input.counter.x - counterDepth / 2 - 0.35,
      minZ: z - 1.9,
      maxZ: z + 1.9,
    },
    camera: {
      position: [minX + SHOP_CAMERA.doorInsetX, SHOP_CAMERA.height, z + halfZ - SHOP_CAMERA.backInsetZ],
      target: [maxX - SHOP_CAMERA.lookAtInsetX, SHOP_CAMERA.lookAtHeight, z + SHOP_CAMERA.lookAtOffsetZ],
    },
    npc: { ...input.npc, x: SHOP_ROOM.npcX, z: z - 0.15, facing: -Math.PI / 2 },
  };
}

export const counter = (z: number, kind: ShopCounterKind, length = 3): ShopCounter => ({
  kind,
  x: SHOP_ROOM.counterX,
  z,
  length,
  height: kind === 'table' ? 0.42 : 0.95,
  depth: SHOP_ROOM.counterDepth,
});

export const backShelf = (z: number, goods: string[], rows = 3): ShopShelf => ({
  x: 7.62,
  z,
  axis: 'x',
  length: 3.2,
  depth: 0.34,
  height: 1.85,
  rows,
  goods,
});

/**
 * 沖繩旅行島「每一張椅子」的集中座標清冊（純資料層）。
 *
 * 這裡補齊過去只畫 3D、沒有註冊成可坐互動點的座椅：那霸空港巴士站候車椅、
 * 首里古民家正前方的無椅背白石凳與庭院木桌椅、瀬長島涼亭長凳、
 * 廣場遮陽傘桌椅與三層露台咖啡座。座標一律由場景共用的資料換算，
 * 3D 幾何與坐下互動點永遠對齊。本檔不得引入 Three.js／React。
 */
import type { OkinawaTourZoneId } from './tourZones';
import { NAHA_AIRPORT_PROPS } from './worldProps';
import {
  SHURI_MINSHUKU_FRONT_STOOL,
  SHURI_MINSHUKU_GARDEN,
} from './shuriMinshuku';
import {
  SENAGA_PLAZA_PARASOLS,
  type SenagaPlazaProp,
} from './senagaPlaza';
import { SENAGA_PLAZA_AVENUE_PARASOLS } from './senagaPlazaAvenue';
import { SENAGA_PLAZA_PAVILION } from './senagaPlazaDecor';
import { SENAGA_CAFE_TABLES, SENAGA_CLUSTER, SENAGA_DECK } from './senagaTerrace';

export type OkinawaSeatKind = 'chair' | 'rest' | 'sidewalk' | 'stone';

export interface OkinawaSeatDef {
  id: string;
  zoneId: OkinawaTourZoneId;
  kind: OkinawaSeatKind;
  x: number;
  z: number;
  /** 0 = 椅面正對 +z；`Math.PI` = 正對 -z。 */
  rotation: number;
  baseY: number;
  seatTop: number;
  width: number;
}

interface PairedChairInput {
  idPrefix: string;
  zoneId: OkinawaTourZoneId;
  kind: OkinawaSeatKind;
  /** 桌子中心。 */
  x: number;
  z: number;
  rotation: number;
  /** 椅子離桌心的距離。 */
  offset: number;
  seatTop: number;
  width: number;
  baseY?: number;
}

/** 桌子的兩側各一張椅子：座標依桌子朝向旋轉，椅背朝外、椅面朝桌心。 */
function pairedChairs(input: PairedChairInput): OkinawaSeatDef[] {
  return [-1, 1].map((side) => {
    const localZ = side * input.offset;
    return {
      id: `${input.idPrefix}-${side < 0 ? 'a' : 'b'}`,
      zoneId: input.zoneId,
      kind: input.kind,
      x: input.x + Math.sin(input.rotation) * localZ,
      z: input.z + Math.cos(input.rotation) * localZ,
      rotation: side > 0 ? input.rotation + Math.PI : input.rotation,
      baseY: input.baseY ?? 0,
      seatTop: input.seatTop,
      width: input.width,
    };
  });
}

/** 廣場遮陽傘座：每張傘下兩張木椅（座面 0.25m）。 */
const PLAZA_PARASOL_CHAIRS = [...SENAGA_PLAZA_PARASOLS, ...SENAGA_PLAZA_AVENUE_PARASOLS]
  .flatMap((parasol: SenagaPlazaProp, index) => pairedChairs({
    idPrefix: `senaga-parasol-chair-${index}`,
    zoneId: 'senagajima',
    kind: 'chair',
    x: parasol.x,
    z: parasol.z,
    rotation: parasol.rotation,
    offset: 0.74,
    seatTop: 0.25,
    width: 0.44,
  }));

/** 三層露台咖啡座：木桌兩側各一張木椅，座面隨露台高度抬升。 */
const CAFE_CHAIRS = SENAGA_CAFE_TABLES.flatMap((table, index) => pairedChairs({
  idPrefix: `senaga-cafe-chair-${index}`,
  zoneId: 'senagajima',
  kind: 'chair',
  x: table.x,
  z: table.z,
  rotation: 0,
  offset: 0.72,
  baseY: table.y,
  seatTop: table.y + 0.25,
  width: 0.42,
}));

/** 海風涼亭的木桌椅：座面 0.35m，南北各一張長凳。 */
const PAVILION_BENCHES: OkinawaSeatDef[] = [
  {
    id: 'senaga-pavilion-bench-north',
    zoneId: 'senagajima',
    kind: 'rest',
    x: SENAGA_PLAZA_PAVILION.x,
    z: SENAGA_PLAZA_PAVILION.z + 0.68,
    rotation: 0,
    baseY: 0,
    seatTop: 0.35,
    width: 1.1,
  },
  {
    id: 'senaga-pavilion-bench-south',
    zoneId: 'senagajima',
    kind: 'rest',
    x: SENAGA_PLAZA_PAVILION.x,
    z: SENAGA_PLAZA_PAVILION.z - 0.68,
    rotation: Math.PI,
    baseY: 0,
    seatTop: 0.35,
    width: 1.1,
  },
];

/** 山頂木棧觀景台的兩張白色躺椅：座面 0.32m，躺面向外海。 */
const DECK_LOUNGERS: OkinawaSeatDef[] = [-1.7, 1.7].map((offset) => ({
  id: `senaga-deck-lounger-${offset < 0 ? 'west' : 'east'}`,
  zoneId: 'senagajima',
  kind: 'chair',
  x: SENAGA_CLUSTER.centerX + offset,
  z: SENAGA_DECK.z + 0.2,
  rotation: Math.PI,
  baseY: SENAGA_DECK.y,
  seatTop: SENAGA_DECK.y + 0.32,
  width: 0.7,
}));

const GARDEN_TABLE = SHURI_MINSHUKU_GARDEN.table;
/** 首里古民家「美ら島の宿」庭院木桌的南北長椅：椅背朝外、椅面朝桌心。 */
const SHURI_GARDEN_BENCHES: OkinawaSeatDef[] = [
  {
    id: 'shuri-garden-bench-south',
    zoneId: 'shuri-street',
    kind: 'rest',
    x: GARDEN_TABLE.x,
    z: GARDEN_TABLE.z - SHURI_MINSHUKU_GARDEN.benchOffset,
    rotation: 0,
    baseY: 0,
    seatTop: SHURI_MINSHUKU_GARDEN.benchSeatTop,
    width: SHURI_MINSHUKU_GARDEN.benchWidth,
  },
  {
    id: 'shuri-garden-bench-north',
    zoneId: 'shuri-street',
    kind: 'rest',
    x: GARDEN_TABLE.x,
    z: GARDEN_TABLE.z + SHURI_MINSHUKU_GARDEN.benchOffset,
    rotation: Math.PI,
    baseY: 0,
    seatTop: SHURI_MINSHUKU_GARDEN.benchSeatTop,
    width: SHURI_MINSHUKU_GARDEN.benchWidth,
  },
];

/** 古民家正前方（緣側石階）的無椅背白石凳：座面與緣側同高 0.42m。 */
const SHURI_FRONT_STONE_STOOL: OkinawaSeatDef = {
  id: 'shuri-minshuku-front-stone-stool',
  zoneId: 'shuri-street',
  kind: 'stone',
  x: SHURI_MINSHUKU_FRONT_STOOL.x,
  z: SHURI_MINSHUKU_FRONT_STOOL.z,
  rotation: 0,
  baseY: 0,
  seatTop: SHURI_MINSHUKU_FRONT_STOOL.seatTop,
  width: SHURI_MINSHUKU_FRONT_STOOL.width,
};

/** 那霸空港巴士站候車木椅：座面 0.48m，面向航廈前廣場。 */
const AIRPORT_BUS_STOP_BENCH: OkinawaSeatDef = {
  id: 'airport-bus-stop-bench',
  zoneId: 'naha-airport',
  kind: 'sidewalk',
  x: NAHA_AIRPORT_PROPS.busStop.x,
  z: NAHA_AIRPORT_PROPS.busStop.z + 0.25,
  rotation: 0,
  baseY: 0,
  seatTop: 0.48,
  width: 1.3,
};

export const OKINAWA_EXTRA_SEAT_SPOTS: readonly OkinawaSeatDef[] = [
  AIRPORT_BUS_STOP_BENCH,
  ...SHURI_GARDEN_BENCHES,
  SHURI_FRONT_STONE_STOOL,
  ...PAVILION_BENCHES,
  ...DECK_LOUNGERS,
  ...PLAZA_PARASOL_CHAIRS,
  ...CAFE_CHAIRS,
];

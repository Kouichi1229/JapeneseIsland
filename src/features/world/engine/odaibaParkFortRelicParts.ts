/**
 * 分區⑤：台場公園高台的四大史跡（純幾何，禁 three／React）。
 *
 * 砲台跡（一座石砌砲台＋三門對準海灣的青銅古砲與砲彈堆）、
 * 火薬庫跡（石砌半地下拱門建築，屋頂改為貼合拱頂弧度的自然覆土綠草圓丘）、
 * 陣屋跡（石砌地基輪廓＋礎石＋礎盤）、かまど跡（石砌古灶、鐵鍋與煙囪石），
 * 以及每處史跡旁的日英雙語木質解說牌（柱頂止於牌框下緣）。
 */
import {
  ODAIBA_PARK_COLORS as C,
  ODAIBA_PARK_RELICS,
  ODAIBA_PARK_SURFACE,
} from '../../../data/world/odaibaParkLayout';
import {
  ODAIBA_PARK_FORT_BATTERY as BATTERY,
  ODAIBA_PARK_FORT_BOARD as BOARD,
} from '../../../data/world/odaibaParkFortLayout';
import { geo, type PartGroup, type PartVec3 } from './districtParts';
import { doublePostSign, many, one, signFaceOffsets } from './odaibaParkKit';
import { odaibaParkFortBattery } from './odaibaParkFortPlan';
import { odaibaParkRelicSignSpecs, type RelicId } from './odaibaParkFortSigns';

const PLATEAU_Y = ODAIBA_PARK_SURFACE.plateau;
const BARREL = BATTERY.barrel;

/** 單門青銅古砲：砲架、木輪、仰角 12° 的砲身、砲口箍與砲彈堆。 */
function gunParts(gun: { x: number; z: number; yaw: number }): PartGroup[] {
  const baseY = PLATEAU_Y + BATTERY.platform.height;
  const rotation = [0, Math.PI / 2 - gun.yaw, -(Math.PI / 2 - BARREL.elevation)] as PartVec3;
  const muzzleZ = gun.z - BARREL.length * 0.46;
  const muzzleX = gun.x + Math.sin(gun.yaw) * BARREL.length * 0.46;
  return [
    // 砲架與木輪：砲身坐在砲架上，兩顆木輪夾在砲架兩側。
    one(geo.box(0.62, 0.22, 0.5), C.woodDark, [gun.x, baseY + 0.19, gun.z], { roughness: 0.93 }, { rotation: [0, gun.yaw, 0] }, { castShadow: true }),
    many(geo.cylinder(0.2, 0.2, 0.09, 12), C.wood, [-1, 1].map((side) => [
      gun.x + Math.cos(gun.yaw) * side * 0.34,
      baseY + 0.2,
      gun.z - Math.sin(gun.yaw) * side * 0.34,
    ] as PartVec3), { roughness: 0.92 }, { rotation: [0, 0, Math.PI / 2] }),
    // 青銅砲身：砲尾粗、砲口細，仰角 12° 指向東京灣。
    one(geo.cylinder(BARREL.muzzle, BARREL.breech, BARREL.length, 14), C.bronze, [gun.x, baseY + BARREL.lift, gun.z], { roughness: 0.4, metalness: 0.58, flatShading: true }, { rotation }, { castShadow: true }),
    one(geo.cylinder(0.14, 0.14, 0.12, 12), C.stoneDark, [muzzleX, baseY + BARREL.lift + BARREL.length * 0.1, muzzleZ], { roughness: 0.5, metalness: 0.5 }, { rotation }),
    // 砲彈堆：砲架旁的實心鐵彈，一層層疊起來。
    many(geo.sphere(BATTERY.shot.radius, 8, 6), C.stoneDark, [
      [gun.x + 0.5, baseY + BATTERY.shot.radius, gun.z + 0.55],
      [gun.x + 0.72, baseY + BATTERY.shot.radius, gun.z + 0.6],
      [gun.x + 0.61, baseY + BATTERY.shot.radius * 2.7, gun.z + 0.58],
      [gun.x + 0.61, baseY + BATTERY.shot.radius, gun.z + 0.82],
    ] as PartVec3[], { roughness: 0.55, metalness: 0.35 }),
  ];
}

/** 砲台跡：一整條石砌砲座 ＋ 三門青銅古砲。 */
function batteryParts(): PartGroup[] {
  const relic = ODAIBA_PARK_RELICS.cannon;
  const guns = odaibaParkFortBattery();
  return [
    one(geo.box(relic.width, BATTERY.platform.height, relic.depth), C.stone, [relic.x, PLATEAU_Y + BATTERY.platform.height / 2, relic.z], { roughness: 0.98, flatShading: true }, { rotation: [0, relic.yaw, 0] }, { castShadow: true, receiveShadow: true }),
    one(geo.box(relic.width * 0.96, 0.14, relic.depth * 0.82), C.stoneLight, [relic.x, PLATEAU_Y + BATTERY.platform.height, relic.z], { roughness: 0.96 }, { rotation: [0, relic.yaw, 0] }, { receiveShadow: true }),
    ...guns.flatMap((gun) => gunParts(gun)),
  ];
}

/**
 * 火薬庫跡：石砌半地下拱門建築。
 *
 * 拱頂改由「貼合弧度的自然覆土綠草圓丘」覆蓋（不再是屋頂那塊直角方形綠草塊），
 * 拱頂長度刻意比石砌本體短 6cm、覆土再長 6mm，兩個端面不共面 → 側面不再 Z-Fighting。
 */
function magazineParts(): PartGroup[] {
  const relic = ODAIBA_PARK_RELICS.magazine;
  const bodyHeight = 1.5;
  const archLength = relic.width * 0.94;
  const archRadius = relic.depth * 0.42;
  const front = relic.z - relic.depth / 2;
  const bodyTop = PLATEAU_Y + bodyHeight;
  return [
    one(geo.box(relic.width, bodyHeight, relic.depth), C.stone, [relic.x, PLATEAU_Y + bodyHeight / 2, relic.z], { roughness: 0.98, flatShading: true }, { rotation: [0, relic.yaw, 0] }, { castShadow: true, receiveShadow: true }),
    // 半圓拱頂：橫放的圓柱，兩端封實（端面比石砌本體短，不會與側牆共面）。
    one(geo.cylinder(archRadius, archRadius, archLength, 18), C.stoneLight, [relic.x, bodyTop, relic.z], { roughness: 0.96, flatShading: true }, { rotation: [0, relic.yaw, Math.PI / 2] }, { castShadow: true }),
    // 拱門門洞、門額石與門框。
    one(geo.box(0.9, 1.05, 0.12), C.stoneDark, [relic.x, PLATEAU_Y + 0.55, front - 0.02], { roughness: 0.98 }, { rotation: [0, relic.yaw, 0] }),
    one(geo.cylinder(0.45, 0.45, 0.12, 14), C.stoneDark, [relic.x, PLATEAU_Y + 1.08, front - 0.02], { roughness: 0.98 }, { rotation: [Math.PI / 2, 0, 0] }),
    // 自然覆土綠草圓丘：比拱頂半徑大 0.18m、長度再長 6mm，整座拱頂被草坡包住。
    one(geo.cylinder(archRadius + 0.18, archRadius + 0.18, archLength + 0.12, 18), C.grassDark, [relic.x, bodyTop + 0.05, relic.z], { roughness: 0.99, flatShading: true }, { rotation: [0, relic.yaw, Math.PI / 2] }, { receiveShadow: true }),
    // 覆土與石砌本體的收邊：沿拱頂兩側各一道淺灰壓頂石。
    many(geo.box(relic.width * 0.96, 0.1, 0.18), C.stoneLight, [-1, 1].map((side) => [
      relic.x,
      bodyTop + 0.05,
      relic.z + side * (relic.depth / 2 - 0.09),
    ] as PartVec3), { roughness: 0.97 }, { rotation: [0, relic.yaw, 0] }),
  ];
}

/** 陣屋跡：石砌地基輪廓（中間留空）＋礎石。 */
function jinyaParts(): PartGroup[] {
  const relic = ODAIBA_PARK_RELICS.jinya;
  const halfW = relic.width / 2;
  const halfD = relic.depth / 2;
  const y = PLATEAU_Y;
  return [
    many(geo.box(relic.width, 0.26, 0.3), C.stone, [
      [relic.x, y + 0.13, relic.z - halfD],
      [relic.x, y + 0.13, relic.z + halfD],
    ] as PartVec3[], { roughness: 0.98, flatShading: true }, { rotation: [0, relic.yaw, 0] }, { receiveShadow: true }),
    many(geo.box(0.3, 0.26, relic.depth), C.stone, [
      [relic.x - halfW, y + 0.13, relic.z],
      [relic.x + halfW, y + 0.13, relic.z],
    ] as PartVec3[], { roughness: 0.98, flatShading: true }, { rotation: [0, relic.yaw, 0] }, { receiveShadow: true }),
    many(geo.box(0.34, 0.12, 0.34), C.stoneLight, [
      [relic.x - halfW + 0.4, y + 0.32, relic.z - halfD + 0.4],
      [relic.x + halfW - 0.4, y + 0.32, relic.z - halfD + 0.4],
      [relic.x - halfW + 0.4, y + 0.32, relic.z + halfD - 0.4],
      [relic.x + halfW - 0.4, y + 0.32, relic.z + halfD - 0.4],
    ] as PartVec3[], { roughness: 0.96 }),
  ];
}

/** かまど跡：石砌古灶（灶口、灶壁、鐵鍋與煙囪石）。 */
function kamadoParts(): PartGroup[] {
  const relic = ODAIBA_PARK_RELICS.kamado;
  const y = PLATEAU_Y;
  return [
    one(geo.box(relic.width, 0.55, relic.depth), C.stone, [relic.x, y + 0.27, relic.z], { roughness: 0.98, flatShading: true }, { rotation: [0, relic.yaw, 0] }, { castShadow: true, receiveShadow: true }),
    one(geo.box(relic.width * 0.55, 0.32, 0.14), C.stoneDark, [relic.x, y + 0.24, relic.z - relic.depth / 2 - 0.02], { roughness: 0.99 }, { rotation: [0, relic.yaw, 0] }),
    one(geo.box(relic.width * 0.9, 0.1, relic.depth * 0.9), C.stoneLight, [relic.x, y + 0.58, relic.z], { roughness: 0.97 }, { rotation: [0, relic.yaw, 0] }),
    one(geo.cylinder(0.22, 0.18, 0.16, 12), C.stoneDark, [relic.x, y + 0.68, relic.z], { roughness: 0.7, metalness: 0.3 }),
    one(geo.box(0.22, 0.5, 0.22), C.stone, [relic.x + 0.42, y + 0.8, relic.z + 0.3], { roughness: 0.97 }, { rotation: [0, relic.yaw, 0] }, { castShadow: true }),
  ];
}

/** 四處史跡的日英雙語木質解說牌（雙柱，柱頂止於牌框下緣，文字面朝步道）。 */
function relicBoardParts(): PartGroup[] {
  return odaibaParkRelicSignSpecs().flatMap((spec) => doublePostSign({
    x: spec.x,
    z: spec.z,
    yaw: spec.yaw,
    baseY: PLATEAU_Y,
    postSpan: BOARD.postSpan,
    postHeight: BOARD.postHeight,
    postSize: BOARD.postSize,
    boardWidth: BOARD.boardWidth,
    boardHeight: BOARD.boardHeight,
    boardThickness: BOARD.boardThickness,
    postColor: C.woodDark,
    boardColor: C.wood,
    paperColor: C.paper,
    doubleSided: true,
  }).parts);
}

/**
 * 解說牌正反兩面文字貼圖的姿態（`OdaibaParkSigns` 各疊一片日英雙語文字）。
 *
 * 兩面各往牌框外推 `BOARD.faceGap`（0.02 ≥0.015），不會與木板或背面和紙 Z-Fighting；
 * 法線垂直於環形步道切線（徑向朝外），遊客不論從哪一側走近都清楚可讀。
 */
export function odaibaParkRelicBoardPose(id: RelicId) {
  const spec = odaibaParkRelicSignSpecs().find((entry) => entry.id === id)!;
  const face = signFaceOffsets(BOARD.boardThickness);
  const gap = Math.max(face.textFace, BOARD.faceGap);
  const centerY = PLATEAU_Y + BOARD.postHeight + BOARD.boardHeight / 2;
  return {
    spec,
    faceGap: gap,
    front: {
      position: [
        spec.x + Math.sin(spec.yaw) * gap,
        centerY,
        spec.z + Math.cos(spec.yaw) * gap,
      ] as PartVec3,
      rotation: [0, spec.yaw, 0] as PartVec3,
    },
    back: {
      position: [
        spec.x - Math.sin(spec.yaw) * gap,
        centerY,
        spec.z - Math.cos(spec.yaw) * gap,
      ] as PartVec3,
      rotation: [0, spec.yaw + Math.PI, 0] as PartVec3,
    },
    width: BOARD.boardWidth * 0.84,
    height: BOARD.boardHeight * 0.76,
  };
}

/** 高台史跡與解說牌的全部片段。 */
export function odaibaParkFortRelicParts(): PartGroup[] {
  return [
    ...batteryParts(),
    ...magazineParts(),
    ...jinyaParts(),
    ...kamadoParts(),
    ...relicBoardParts(),
  ];
}

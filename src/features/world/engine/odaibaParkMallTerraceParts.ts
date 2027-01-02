/**
 * 分區④：AQUA CITY 二樓「連接 Sky Walk 的戶外木甲板露台」（純幾何，禁 three／React）。
 *
 * 露台與 Sky Walk 同高（Y＝2.2），北端直接接上橋面，東西兩側外緣各一道木扶手，
 * 南端貼著商場玻璃帷幕；露台上擺兩組遮陽傘與咖啡桌，是海濱商場最好拍的角落。
 * 走面高度由 `odaibaParkSkywalkPlan.skywalkMallTerraceHeightAt` 註冊，
 * 護欄線段由 `skywalkRailingRuns` 的 `terrace` 段提供，3D 只負責長出量體。
 */
import {
  ODAIBA_PARK_COLORS as C,
  ODAIBA_PARK_MALL_TERRACE as TERRACE,
  ODAIBA_PARK_SURFACE,
} from '../../../data/world/odaibaParkLayout';
import { geo, part, type PartGroup, type PartVec3 } from './districtParts';
import { many, one } from './odaibaParkKit';
import { railBarGeometry, railBarPose, railPostPositions, type RailRun } from './odaibaParkRailing';
import { odaibaParkMallTerraceGap } from './odaibaParkMallDoor';

const GROUND_Y = ODAIBA_PARK_SURFACE.ground;

/**
 * 露台外緣的護欄線段：北端是 Sky Walk 出入口（不設欄杆），
 * 南端（商場正面）在二樓自動門正前方讓開一道缺口，玩家才走得進門。
 */
export function odaibaParkMallTerraceRuns(): RailRun[] {
  const base = { fromY: TERRACE.deckY, toY: TERRACE.deckY, height: TERRACE.railHeight };
  const gap = odaibaParkMallTerraceGap();
  return [
    { ...base, from: [TERRACE.minX, TERRACE.minZ] as const, to: [TERRACE.minX, TERRACE.maxZ] as const },
    { ...base, from: [TERRACE.maxX, TERRACE.minZ] as const, to: [TERRACE.maxX, TERRACE.maxZ] as const },
    { ...base, from: [TERRACE.minX, TERRACE.maxZ] as const, to: [gap.minX, TERRACE.maxZ] as const },
    { ...base, from: [gap.maxX, TERRACE.maxZ] as const, to: [TERRACE.maxX, TERRACE.maxZ] as const },
  ];
}

/** 木甲板（交錯木板）、圓柱橋墩與木扶手。 */
function terraceShellParts(): PartGroup[] {
  const width = TERRACE.maxX - TERRACE.minX;
  const depth = TERRACE.maxZ - TERRACE.minZ;
  const centerX = (TERRACE.minX + TERRACE.maxX) / 2;
  const centerZ = (TERRACE.minZ + TERRACE.maxZ) / 2;
  const planks: PartVec3[] = [];
  const count = Math.max(2, Math.round(depth / TERRACE.plankWidth));
  for (let index = 0; index < count; index += 1) {
    planks.push([centerX, TERRACE.deckY - 0.045, TERRACE.minZ + (index + 0.5) * (depth / count)] as PartVec3);
  }
  const piers = [TERRACE.minX + 0.4, centerX, TERRACE.maxX - 0.4].flatMap((x) =>
    [TERRACE.minZ + 0.4, TERRACE.maxZ - 0.4].map((z) => [x, GROUND_Y + (TERRACE.deckY - 0.1) / 2, z] as PartVec3));
  return [
    one(geo.box(width, 0.14, depth), C.woodDark, [centerX, TERRACE.deckY - 0.07, centerZ], { roughness: 0.94, flatShading: true }, {}, { receiveShadow: true, castShadow: true }),
    many(geo.box(width - 0.04, 0.02, depth / count - 0.03), C.plankA, planks.filter((_, index) => index % 2 === 0), { roughness: 0.92, flatShading: true }, {}, { receiveShadow: true }),
    many(geo.box(width - 0.04, 0.02, depth / count - 0.03), C.plankB, planks.filter((_, index) => index % 2 === 1), { roughness: 0.92, flatShading: true }, {}, { receiveShadow: true }),
    // 圓柱橋墩：露台真的撐在地面上，底下留空可以走過去。
    many(geo.cylinder(TERRACE.pierRadius, TERRACE.pierRadius, TERRACE.deckY - 0.1, 10), C.concrete, piers, { roughness: 0.9, flatShading: true }, {}, { castShadow: true }),
    // 東、西、南三面木扶手。
    part(railBarGeometry(), { color: C.wood, roughness: 0.86 }, odaibaParkMallTerraceRuns().map((run) => railBarPose(run, 1, 0.09, 0.07)), { castShadow: true }),
    part(railBarGeometry(), { color: C.wood, roughness: 0.88 }, odaibaParkMallTerraceRuns().map((run) => railBarPose(run, 0.55, 0.05, 0.05))),
    part(geo.box(0.07, 1, 0.07), { color: C.woodDark, roughness: 0.9 }, odaibaParkMallTerraceRuns().flatMap((run) => railPostPositions(run, 1.4, 0.07))),
  ];
}

/**
 * 露台上的咖啡座：比例正常的圓桌、兩張帶靠背的休閒椅與小遮陽傘。
 *
 * 舊版是「大黃香菇傘桌」——1.2m 半徑的錐形大傘直接蓋住桌面、又擺在露台正中央
 * 擋住自動門。這一版把兩組咖啡座縮到正常比例（桌面 0.9m、傘半徑 0.78m）並移到
 * 露台左右兩側（`TERRACE.spots`），中央留出 4m 寬的進出動線。
 */
function terraceFurnitureParts(): PartGroup[] {
  const spots = TERRACE.spots;
  const cafe = TERRACE.cafe;
  const deckY = TERRACE.deckY;
  return [
    // 小遮陽傘：細傘桿＋收邊傘面＋中央傘頭（不是一朵巨型香菇）。
    many(geo.cylinder(cafe.poleRadius, cafe.poleRadius * 1.2, cafe.parasolTopY, 8), C.woodLight,
      spots.map(([x, z]) => [x, deckY + cafe.parasolTopY / 2, z] as PartVec3), { roughness: 0.9 }, {}, { castShadow: true }),
    many(geo.cone(cafe.parasolRadius, 0.28, 10), '#F2E6CE',
      spots.map(([x, z]) => [x, deckY + cafe.parasolTopY + 0.1, z] as PartVec3), { roughness: 0.86, flatShading: true }, {}, { castShadow: true }),
    many(geo.sphere(0.05, 8, 6), C.woodDark,
      spots.map(([x, z]) => [x, deckY + cafe.parasolTopY + 0.28, z] as PartVec3), { roughness: 0.8 }),
    // 咖啡圓桌：桌面、細桌柱與落地圓盤。
    many(geo.cylinder(cafe.tableRadius, cafe.tableRadius, 0.05, 14), C.woodLight,
      spots.map(([x, z]) => [x, deckY + cafe.tableTopY, z] as PartVec3), { roughness: 0.88 }, {}, { castShadow: true }),
    many(geo.cylinder(0.05, 0.07, cafe.tableTopY - 0.03, 8), C.stoneDark,
      spots.map(([x, z]) => [x, deckY + (cafe.tableTopY - 0.03) / 2, z] as PartVec3), { roughness: 0.7, metalness: 0.2 }),
    many(geo.cylinder(0.24, 0.26, 0.03, 12), C.stoneDark,
      spots.map(([x, z]) => [x, deckY + 0.015, z] as PartVec3), { roughness: 0.9 }),
    // 帶靠背的休閒椅：椅面＋椅背＋四支椅腳（左右各一張，面對桌面）。
    many(geo.box(0.42, 0.05, 0.42), C.woodLight,
      spots.flatMap(([x, z]) => [
        [x - cafe.chairOffset, deckY + cafe.seatY, z] as PartVec3,
        [x + cafe.chairOffset, deckY + cafe.seatY, z] as PartVec3,
      ]), { roughness: 0.88 }, {}, { castShadow: true }),
    many(geo.box(0.42, 0.44, 0.05), C.woodLight,
      spots.flatMap(([x, z]) => [
        [x - cafe.chairOffset - 0.19, deckY + cafe.backY, z] as PartVec3,
        [x + cafe.chairOffset + 0.19, deckY + cafe.backY, z] as PartVec3,
      ]), { roughness: 0.88 }, {}, { castShadow: true }),
    many(geo.box(0.035, cafe.seatY, 0.035), C.stoneDark,
      spots.flatMap(([x, z]) => [-1, 1].flatMap((side) => [-1, 1].map((legZ) => [
        x + side * cafe.chairOffset + side * 0.17,
        deckY + cafe.seatY / 2,
        z + legZ * 0.17,
      ] as PartVec3))), { roughness: 0.85 }),
  ];
}

/** 分區④二樓木甲板露台的全部片段。 */
export function odaibaParkMallTerraceParts(): PartGroup[] {
  return [...terraceShellParts(), ...terraceFurnitureParts()];
}

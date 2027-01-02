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

const GROUND_Y = ODAIBA_PARK_SURFACE.ground;

/** 露台三面外緣的護欄線段（北端是 Sky Walk 出入口，不設欄杆）。 */
export function odaibaParkMallTerraceRuns(): RailRun[] {
  const base = { fromY: TERRACE.deckY, toY: TERRACE.deckY, height: TERRACE.railHeight };
  return [
    { ...base, from: [TERRACE.minX, TERRACE.minZ] as const, to: [TERRACE.minX, TERRACE.maxZ] as const },
    { ...base, from: [TERRACE.maxX, TERRACE.minZ] as const, to: [TERRACE.maxX, TERRACE.maxZ] as const },
    { ...base, from: [TERRACE.minX, TERRACE.maxZ] as const, to: [TERRACE.maxX, TERRACE.maxZ] as const },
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

/** 露台上的遮陽傘與咖啡桌。 */
function terraceFurnitureParts(): PartGroup[] {
  const spots = TERRACE.parasols;
  return [
    many(geo.cylinder(0.05, 0.06, 2.1, 6), C.woodLight, spots.map(([x, z]) => [x, TERRACE.deckY + 1.05, z] as PartVec3), { roughness: 0.9 }, {}, { castShadow: true }),
    many(geo.cone(1.2, 0.44, 8), C.sail[1], spots.map(([x, z]) => [x, TERRACE.deckY + 2.2, z] as PartVec3), { roughness: 0.84, flatShading: true }, {}, { castShadow: true }),
    many(geo.cylinder(0.42, 0.42, 0.06, 12), C.woodLight, spots.map(([x, z]) => [x, TERRACE.deckY + 0.72, z] as PartVec3), { roughness: 0.9 }, {}, { castShadow: true }),
    many(geo.cylinder(0.06, 0.08, 0.7, 6), C.woodDark, spots.map(([x, z]) => [x, TERRACE.deckY + 0.36, z] as PartVec3), { roughness: 0.92 }),
    many(geo.box(0.34, 0.05, 0.34), C.woodLight, spots.flatMap(([x, z]) => [
      [x - 0.62, TERRACE.deckY + 0.44, z] as PartVec3,
      [x + 0.62, TERRACE.deckY + 0.44, z] as PartVec3,
    ]), { roughness: 0.9 }),
  ];
}

/** 分區④二樓木甲板露台的全部片段。 */
export function odaibaParkMallTerraceParts(): PartGroup[] {
  return [...terraceShellParts(), ...terraceFurnitureParts()];
}

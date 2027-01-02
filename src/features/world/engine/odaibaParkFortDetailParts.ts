/**
 * 分區⑤：台場公園（第三台場跡）的遺跡細節（純幾何，禁 three／React）。
 *
 * 在既有的石垣／土壘／四大史跡之上補三組江戶遺構細節：
 * ① 石垣腰帶：多圈略為外凸的壓頂石，讓六角石垣看得出分層砌石的層理；
 * ② 石階前的石砌門柱與門楣：走上高台的入口有實體門型；
 * ③ 火藥庫前的三階石階與砲座前的石砌砲眼胸牆：史跡不是浮在草皮上的方塊。
 *
 * 尺寸讀 `data/world/odaibaParkLayout`，走面高度讀 `odaibaParkTerrain`。
 */
import {
  ODAIBA_PARK_COLORS as C,
  ODAIBA_PARK_FORT as FORT,
  ODAIBA_PARK_RELICS,
  ODAIBA_PARK_SURFACE,
} from '../../../data/world/odaibaParkLayout';
import { geo, type PartGroup, type PartVec3 } from './districtParts';
import { many, one } from './odaibaParkKit';
import { odaibaParkFortStairAxis } from './odaibaParkTerrain';

const TERRACE_Y = ODAIBA_PARK_SURFACE.terrace;
const PLATEAU_Y = ODAIBA_PARK_SURFACE.plateau;

/** ① 石垣腰帶：三圈分層壓頂石（越靠頂端半徑越小，貼合上窄下寬的石垣）。 */
function wallCourseParts(): PartGroup[] {
  return [0.28, 0.52, 0.76].map((ratio) => {
    const y = TERRACE_Y * ratio;
    const radius = FORT.wallRadius + (FORT.terraceRadius - FORT.wallRadius) * (y / TERRACE_Y);
    return one(
      geo.cylinder(radius + 0.14, radius + 0.2, 0.11, 6),
      C.stoneLight,
      [FORT.center[0], y, FORT.center[1]],
      { roughness: 0.97, flatShading: true },
      { rotation: [0, FORT.rotation, 0] },
    );
  });
}

/** ② 石階前的石砌門柱與門楣（走上高台的入口）。 */
function stairGateParts(): PartGroup[] {
  const [axisX, axisZ] = odaibaParkFortStairAxis();
  const yaw = Math.atan2(axisX, axisZ);
  const along = FORT.plateauRadius - 0.5;
  const across = FORT.stair.width / 2 + 0.45;
  const posts = [-1, 1].map((side) => [
    FORT.center[0] + axisX * along + axisZ * side * across,
    PLATEAU_Y + 1.05,
    FORT.center[1] + axisZ * along - axisX * side * across,
  ] as PartVec3);
  return [
    many(geo.box(0.42, 2.1, 0.42), C.stone, posts, { roughness: 0.98, flatShading: true }, { rotation: [0, yaw, 0] }, { castShadow: true }),
    many(geo.box(0.52, 0.12, 0.52), C.stoneLight, posts.map(([x, y, z]) => [x, y + 1.11, z] as PartVec3), { roughness: 0.97, flatShading: true }, { rotation: [0, yaw, 0] }),
    // 門楣：橫跨兩根石柱，正對石階軸線。
    one(geo.box(across * 2 + 0.5, 0.3, 0.4), C.stoneDark, [
      FORT.center[0] + axisX * along,
      PLATEAU_Y + 2.25,
      FORT.center[1] + axisZ * along,
    ], { roughness: 0.98, flatShading: true }, { rotation: [0, yaw, 0] }, { castShadow: true }),
  ];
}

/** ③ 火藥庫前的石砌前庭與門檻石（半地下拱門前的踏面）。 */
function magazineForecourtParts(): PartGroup[] {
  const relic = ODAIBA_PARK_RELICS.magazine;
  const front = relic.z - relic.depth / 2;
  return [
    one(geo.box(relic.width * 0.92, 0.05, 1.2), C.stoneLight, [relic.x, PLATEAU_Y + 0.025, front - 0.62], { roughness: 0.98, flatShading: true }, { rotation: [0, relic.yaw, 0] }, { receiveShadow: true }),
    one(geo.box(relic.width * 0.42, 0.09, 0.26), C.stoneDark, [relic.x, PLATEAU_Y + 0.045, front - 0.13], { roughness: 0.98, flatShading: true }, { rotation: [0, relic.yaw, 0] }),
    // 前庭兩側的界石：把拱門前的踏面收乾淨。
    many(geo.box(0.18, 0.3, 0.18), C.stone, [-1, 1].map((side) => [
      relic.x + side * (relic.width * 0.42),
      PLATEAU_Y + 0.15,
      front - 1.1,
    ] as PartVec3), { roughness: 0.97, flatShading: true }, { rotation: [0, relic.yaw, 0] }, { castShadow: true }),
  ];
}

/** ④ 砲座前的石砌砲眼胸牆與砲彈堆（面海那一側）。 */
function cannonEmbrasureParts(): PartGroup[] {
  const relic = ODAIBA_PARK_RELICS.cannon;
  const front = relic.z - relic.depth / 2 - 0.35;
  return [
    one(geo.box(relic.width * 1.1, 0.62, 0.4), C.stoneDark, [relic.x, PLATEAU_Y + 0.31, front], { roughness: 0.98, flatShading: true }, { rotation: [0, relic.yaw, 0] }, { castShadow: true, receiveShadow: true }),
    one(geo.box(relic.width * 0.32, 0.24, 0.16), C.stoneLight, [relic.x, PLATEAU_Y + 0.52, front + 0.14], { roughness: 0.97 }, { rotation: [0, relic.yaw, 0] }),
    many(geo.sphere(0.1, 8, 6), C.stoneDark, [
      [relic.x + relic.width * 0.32, PLATEAU_Y + 0.11, front + 0.5],
      [relic.x + relic.width * 0.32 + 0.22, PLATEAU_Y + 0.11, front + 0.5],
      [relic.x + relic.width * 0.32 + 0.11, PLATEAU_Y + 0.28, front + 0.5],
    ] as PartVec3[], { roughness: 0.6, metalness: 0.3 }),
  ];
}

/** 分區⑤的遺跡細節片段。 */
export function odaibaParkFortDetailParts(): PartGroup[] {
  return [
    ...wallCourseParts(),
    ...stairGateParts(),
    ...magazineForecourtParts(),
    ...cannonEmbrasureParts(),
  ];
}

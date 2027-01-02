/**
 * 分區⑤：台場公園（第三台場跡）的砲台外殼（純幾何，禁 three／React）。
 *
 * 內容：跨海陸橋、連續平順的江戶斜坡梯形石垣護岸（七層砌石＋連續壓頂石）、
 * 草坡土壘、綠意草坡與碎石環形步道、連續八階石階，以及平緩的石垣夾道入口
 * （兩側對稱低矮御影石墩＋連續斜坡矮石牆）。
 *
 * 舊版的六座角樓狀突出與「一上一下斜插在土坡上的巨大灰長方體」已全部刪除，
 * 外圍只剩連續平整的砌石層理；尺寸讀 `odaibaParkFortLayout` 與 `odaibaParkLayout`。
 */
import {
  ODAIBA_PARK_BRIDGE,
  ODAIBA_PARK_COLORS as C,
  ODAIBA_PARK_FORT,
  ODAIBA_PARK_SURFACE,
} from '../../../data/world/odaibaParkLayout';
import { ODAIBA_PARK_FORT_GATE as GATE, ODAIBA_PARK_FORT_WALL as WALL } from '../../../data/world/odaibaParkFortLayout';
import { geo, type PartGroup, type PartVec3 } from './districtParts';
import { many, one } from './odaibaParkKit';
import { odaibaParkFortGate, odaibaParkFortPathRings, odaibaParkFortWallCourses } from './odaibaParkFortPlan';
import { railBarPose } from './odaibaParkRailing';
import { odaibaParkFortStairAxis } from './odaibaParkTerrain';

const TERRACE_Y = ODAIBA_PARK_SURFACE.terrace;
const PLATEAU_Y = ODAIBA_PARK_SURFACE.plateau;
const GROUND_Y = ODAIBA_PARK_SURFACE.ground;
/** 石垣平台的走面半徑（壓頂石與草坡之間的環形步道）。 */
const FORT_WALK_RADIUS = ODAIBA_PARK_FORT.terraceRadius + 0.04;

/** 跨海陸橋：12 段水平橋面（每段自己貼齊走面高度）＋ 兩側短護欄＋陸側橋台。 */
function bridgeParts(): PartGroup[] {
  const bridge = ODAIBA_PARK_BRIDGE;
  const dx = bridge.to[0] - bridge.from[0];
  const dz = bridge.to[1] - bridge.from[1];
  const length = Math.hypot(dx, dz);
  const yaw = Math.atan2(dx, dz);
  const segments = 12;
  const deck: PartVec3[] = [];
  const posts: PartVec3[] = [];
  const bars: PartVec3[] = [];
  for (let index = 0; index < segments; index += 1) {
    const t = (index + 0.5) / segments;
    const x = bridge.from[0] + dx * t;
    const z = bridge.from[1] + dz * t;
    const y = GROUND_Y + (TERRACE_Y - GROUND_Y) * t;
    deck.push([x, y - 0.06, z] as PartVec3);
    for (const side of [-1, 1]) {
      const ox = Math.cos(yaw) * (side * bridge.width) / 2;
      const oz = -Math.sin(yaw) * (side * bridge.width) / 2;
      posts.push([x + ox, y + 0.26, z + oz] as PartVec3);
      bars.push([x + ox, y + 0.5, z + oz] as PartVec3);
    }
  }
  return [
    many(geo.box(bridge.width, 0.12, length / segments + 0.03), C.plankA, deck, { roughness: 0.93, flatShading: true }, { rotation: [0, yaw, 0] }, { receiveShadow: true }),
    many(geo.box(0.07, 0.52, 0.07), C.woodDark, posts, { roughness: 0.92 }),
    many(geo.box(0.09, 0.07, length / segments + 0.05), C.woodLight, bars, { roughness: 0.9 }, { rotation: [0, yaw, 0] }, { castShadow: true }),
    // 橋墩：橋面下方兩側的木樁，高度跟著橋面爬升，橋不是浮在水上的。
    ...[0.25, 0.55, 0.85].map((t) => {
      const deckY = GROUND_Y + (TERRACE_Y - GROUND_Y) * t;
      const height = deckY + 0.5;
      return one(geo.cylinder(0.16, 0.18, height, 6), C.woodDark, [
        bridge.from[0] + dx * t,
        (deckY - 0.5) / 2,
        bridge.from[1] + dz * t,
      ], { roughness: 0.95 });
    }),
    // 陸側橋台與石砌橋墩：把橋牢牢釘在岸上。
    one(geo.box(bridge.width + 0.6, 0.5, 0.9), C.stone, [bridge.from[0], GROUND_Y + 0.1, bridge.from[1] - 0.2], { roughness: 0.98, flatShading: true }, {}, { castShadow: true, receiveShadow: true }),
  ];
}

/** 斜坡梯形石垣護岸：七層連續砌石 ＋ 頂面一圈連續壓頂石（沒有角樓、沒有鋸齒）。 */
function revetmentParts(): PartGroup[] {
  return [
    ...odaibaParkFortWallCourses().map((course) => one(
      geo.cylinder(course.radiusTop, course.radiusBottom, course.topY - course.baseY, WALL.segments),
      course.color === 'stone' ? C.stone : C.stoneLight,
      [ODAIBA_PARK_FORT.center[0], (course.baseY + course.topY) / 2, ODAIBA_PARK_FORT.center[1]],
      { roughness: 0.98, flatShading: true },
      { rotation: [0, ODAIBA_PARK_FORT.rotation, 0] },
      { castShadow: true, receiveShadow: true },
    )),
    // 石垣頂面的壓頂石：一圈連續的淺灰石環，玩家走的就是這一圈石垣平台。
    one(geo.cylinder(FORT_WALK_RADIUS, FORT_WALK_RADIUS, 0.08, WALL.segments), C.stoneLight, [
      ODAIBA_PARK_FORT.center[0],
      TERRACE_Y + 0.04,
      ODAIBA_PARK_FORT.center[1],
    ], { roughness: 0.96, flatShading: true }, { rotation: [0, ODAIBA_PARK_FORT.rotation, 0] }, { receiveShadow: true }),
  ];
}

/** 草坡土壘 ＋ 綠意草坡 ＋ 碎石環形步道與內圈草地（整個高台不再是灰色石板）。 */
function plateauParts(): PartGroup[] {
  const rings = odaibaParkFortPathRings();
  const center = ODAIBA_PARK_FORT.center;
  return [
    one(geo.cylinder(ODAIBA_PARK_FORT.plateauRadius, ODAIBA_PARK_FORT.terraceRadius, PLATEAU_Y - TERRACE_Y, 6), C.grass, [
      center[0],
      (TERRACE_Y + PLATEAU_Y) / 2,
      center[1],
    ], { roughness: 0.99, flatShading: true }, { rotation: [0, ODAIBA_PARK_FORT.rotation, 0] }, { receiveShadow: true }),
    // 碎石環形步道：外圈碎石面比草坡高 15mm，內圈草地再高 16mm（層層錯開，不共面閃爍）。
    one(geo.cylinder(rings.outerRadius, rings.outerRadius, 0.03, rings.segments), C.gravel, [center[0], rings.gravelTopY - 0.015, center[1]], { roughness: 0.99, flatShading: true }, {}, { receiveShadow: true }),
    one(geo.cylinder(rings.innerRadius, rings.innerRadius, 0.03, rings.segments), C.grassDark, [center[0], rings.grassTopY - 0.015, center[1]], { roughness: 0.99, flatShading: true }, {}, { receiveShadow: true }),
    // 步道內緣的淺灰界石：讓碎石步道與草坡之間有一道清楚的收邊。
    one(geo.torus(rings.innerRadius, 0.05, 6, 64), C.stoneLight, [center[0], rings.gravelTopY + 0.004, center[1]], { roughness: 0.97 }, { rotation: [Math.PI / 2, 0, 0] }),
  ];
}

/** 連續八階石階（實心踏步，從石垣平台走上土壘高台），兩側不再有斜插的灰方塊。 */
function stairParts(): PartGroup[] {
  const [axisX, axisZ] = odaibaParkFortStairAxis();
  const yaw = Math.atan2(axisX, axisZ);
  const run = (ODAIBA_PARK_FORT.terraceRadius - ODAIBA_PARK_FORT.plateauRadius) / ODAIBA_PARK_FORT.stair.steps;
  return Array.from({ length: ODAIBA_PARK_FORT.stair.steps }, (_, index) => {
    const innerRadius = ODAIBA_PARK_FORT.plateauRadius + (index + 1) * run;
    const along = ODAIBA_PARK_FORT.plateauRadius + (index + 0.5) * run;
    const slope = TERRACE_Y + (PLATEAU_Y - TERRACE_Y)
      * ((ODAIBA_PARK_FORT.terraceRadius - innerRadius) / (ODAIBA_PARK_FORT.terraceRadius - ODAIBA_PARK_FORT.plateauRadius));
    const top = slope + 0.02;
    return one(geo.box(ODAIBA_PARK_FORT.stair.width, top - GROUND_Y + 0.2, run + 0.02), index % 2 ? C.stone : C.stoneLight, [
      ODAIBA_PARK_FORT.center[0] + axisX * along,
      (top + GROUND_Y - 0.2) / 2,
      ODAIBA_PARK_FORT.center[1] + axisZ * along,
    ], { roughness: 0.97, flatShading: true }, { rotation: [0, yaw, 0] }, { castShadow: true, receiveShadow: true });
  });
}

/** 平緩石垣夾道入口：兩側對稱的低矮御影石墩 ＋ 連續斜坡矮石牆。 */
function gateParts(): PartGroup[] {
  const gate = odaibaParkFortGate();
  return [
    many(geo.box(gate.bollards[0].size, gate.bollards[0].height, gate.bollards[0].size), C.granite, gate.bollards.map((bollard) => [
      bollard.x,
      bollard.y + bollard.height / 2,
      bollard.z,
    ] as PartVec3), { roughness: 0.94, flatShading: true }, {}, { castShadow: true }),
    many(geo.box(gate.bollards[0].size + 0.12, GATE.bollardCap, gate.bollards[0].size + 0.12), C.graniteLight, gate.bollards.map((bollard) => [
      bollard.x,
      bollard.y + bollard.height + GATE.bollardCap / 2,
      bollard.z,
    ] as PartVec3), { roughness: 0.9, flatShading: true }, {}, { castShadow: true }),
    // 兩側矮石牆：沿著石階坡度連續延伸，牆頂是同一條順坡斜線（沒有鋸齒）。
    ...gate.cheeks.flatMap((cheek) => {
      const bar = railBarPose({ from: cheek.from, to: cheek.to, fromY: cheek.fromY, toY: cheek.toY, height: 0 }, 0, cheek.thickness, cheek.height);
      return [one(geo.box(1, 1, 1), C.stoneDark, bar.position as PartVec3, { roughness: 0.98, flatShading: true }, {
        rotation: bar.rotation,
        scale: bar.scale,
      }, { castShadow: true, receiveShadow: true })];
    }),
  ];
}

/** 砲台外殼的全部片段（陸橋、石垣、草坡、石階與入口石墩）。 */
export function odaibaParkFortShellParts(): PartGroup[] {
  return [
    ...bridgeParts(),
    ...revetmentParts(),
    ...plateauParts(),
    ...stairParts(),
    ...gateParts(),
  ];
}

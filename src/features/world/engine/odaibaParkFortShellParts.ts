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
import {
  ODAIBA_PARK_BRIDGE_HANDRAIL as BRIDGE_HANDRAIL,
  ODAIBA_PARK_BRIDGE_PARAPET as BRIDGE_PARAPET,
} from '../../../data/world/odaibaParkRoads';
import { geo, mat, part, singlePart, type PartGroup, type PartVec3 } from './districtParts';
import { many, one } from './odaibaParkKit';
import { odaibaParkFortGate, odaibaParkFortPathRings, odaibaParkFortWallCourses } from './odaibaParkFortPlan';
import { railBarPose } from './odaibaParkRailing';
import {
  ODAIBA_PARK_BRIDGE_DECK,
  ODAIBA_PARK_BRIDGE_PILE,
  odaibaParkBridgeAbutment,
  odaibaParkBridgeHandrails,
  odaibaParkBridgeParapetPoses,
  odaibaParkBridgePiles,
  odaibaParkBridgePlanks,
} from './odaibaParkFortBridgePlan';
import { odaibaParkFortStairAxis } from './odaibaParkTerrain';

const UNIT_BOX = geo.box(1, 1, 1);
const TERRACE_Y = ODAIBA_PARK_SURFACE.terrace;
const PLATEAU_Y = ODAIBA_PARK_SURFACE.plateau;
const GROUND_Y = ODAIBA_PARK_SURFACE.ground;
/** 石垣平台的走面半徑（壓頂石與草坡之間的環形步道）。 */
const FORT_WALK_RADIUS = ODAIBA_PARK_FORT.terraceRadius + 0.04;

/**
 * 跨海陸橋：12 段水平橋面（第一段是石砌入口踏板）＋ 兩側連續斜向石砌矮護欄
 * ＋ 沉在海水裡的木樁與岸邊橋台。
 *
 * 舊版有三個問題：①橋頭橫著一根 3.2m 寬的實心灰長方塊（頂面比橋板高 35cm）把入口封死、
 * 還與兩側砌石穿模；②橋下木樁的頂面算到橋板**頂面**，木板中央冒出兩顆深咖啡色圓木頭；
 * ③兩側護欄是一階一階往上疊的灰白方塊。現在橋面、橋樁與護欄的每一段座標
 * 全部由 `odaibaParkFortBridgePlan` 推算：樁頂鎖在木板底面以下、護欄是沿橋面傾角
 * 連續延伸的一整條石砌矮牆（含連續壓頂石）。
 */
function bridgeParts(): PartGroup[] {
  const planks = odaibaParkBridgePlanks();
  const parapets = odaibaParkBridgeParapetPoses();
  const abutment = odaibaParkBridgeAbutment();
  const piles = odaibaParkBridgePiles();
  const handrails = odaibaParkBridgeHandrails();
  const wood = planks.filter((plank) => !plank.stone);
  const stone = planks.filter((plank) => plank.stone);
  return [
    many(geo.box(ODAIBA_PARK_BRIDGE.width, ODAIBA_PARK_BRIDGE_DECK.thickness, wood[0].length), C.plankA,
      wood.map((plank) => [plank.x, plank.y, plank.z] as PartVec3),
      { roughness: 0.93, flatShading: true }, { rotation: [0, wood[0].yaw, 0] }, { receiveShadow: true }),
    // 石砌入口踏板：與海濱大道石磚齊平的一小段石板，走進陸橋沒有任何高低差。
    many(geo.box(ODAIBA_PARK_BRIDGE.width, ODAIBA_PARK_BRIDGE_DECK.thickness, stone[0].length), C.stoneLight,
      stone.map((plank) => [plank.x, plank.y, plank.z] as PartVec3),
      { roughness: 0.97, flatShading: true }, { rotation: [0, stone[0].yaw, 0] }, { receiveShadow: true }),
    // 兩側石砌矮護欄：只有左右兩段，沿橋面傾角連續延伸，上面再壓一道連續壓頂石。
    part(parapets.geometry, mat(BRIDGE_PARAPET.colors.stone, { roughness: 0.97, flatShading: true }), parapets.wall, { castShadow: true, receiveShadow: true }),
    part(parapets.geometry, mat(BRIDGE_PARAPET.colors.cap, { roughness: 0.96, flatShading: true }), parapets.cap, { castShadow: true }),
    // 兩側木製護欄：等距柚木立柱＋上下兩道貫穿全橋的橫桿（站在胸牆壓頂石上）。
    part(UNIT_BOX, mat(BRIDGE_HANDRAIL.colors.wood, { roughness: 0.9, flatShading: true }), handrails.posts, { castShadow: true }),
    part(UNIT_BOX, mat(BRIDGE_HANDRAIL.colors.cap, { roughness: 0.88, flatShading: true }), handrails.rails, { castShadow: true }),
    // 橋墩：頂面鎖在木板底面以下（不會從橋面冒出圓木樁頭），樁底沉進海水裡。
    many(geo.cylinder(ODAIBA_PARK_BRIDGE_PILE.radiusTop, ODAIBA_PARK_BRIDGE_PILE.radiusBottom, piles[0].height, 6), C.woodDark,
      piles.map((pile) => [pile.x, pile.centerY, pile.z] as PartVec3), { roughness: 0.95 }, {}, { castShadow: true }),
    // 陸側橋台：一整塊坐進岸邊的石砌橋墩，頂面同樣收在木板底面以下。
    singlePart(geo.box(abutment.width, abutment.topY - abutment.bottomY, abutment.depth), mat(C.stone, { roughness: 0.98, flatShading: true }),
      [abutment.x, (abutment.topY + abutment.bottomY) / 2, abutment.z] as PartVec3,
      { rotation: [0, abutment.yaw, 0] }, { castShadow: true, receiveShadow: true }),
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

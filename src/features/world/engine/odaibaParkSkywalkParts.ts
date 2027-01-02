/**
 * 分區①：雙層木棧道的「高架木棧空橋（Sky Walk）」純幾何片段（禁 three／React）。
 *
 * 弧形橋面由 26 塊橫向木棧板鋪成，兩側是「橫向木扶手＋垂直立柱」的簡潔欄杆；
 * 橋下只有等距的圓柱橋墩與一道橫樑，沒有任何交叉斜撐木棍（去 AI 化）。
 * 兩端是方形轉角平台，東端接平緩斜坡、西端接連續木階梯回到下層甲板；
 * 所有尺寸與高度都讀 `odaibaParkSkywalkPlan`（與 `getTerrainHeight` 同一份），
 * 因此玩家走上去時雙腳正好踩在橋板上，不會陷地或穿欄杆。
 */
import { ODAIBA_PARK_COLORS as C } from '../../../data/world/odaibaParkLayout';
import { ODAIBA_PARK_SKYWALK as SKY } from '../../../data/world/odaibaParkWestLayout';
import { geo, mat, part, type PartGroup, type PartPose, type PartVec3 } from './districtParts';
import {
  SKYWALK_DECK_Y,
  SKYWALK_LANDING_Y,
  SKYWALK_LOWER_Y,
  skywalkAccessRamp,
  skywalkAccessStairs,
  skywalkEnds,
  skywalkPiers,
  skywalkPlatform,
  skywalkRailingRuns,
  skywalkSegments,
  skywalkStairStep,
} from './odaibaParkSkywalkPlan';

type Point3 = { x: number; y: number; z: number };
const UNIT_BOX = geo.box(1, 1, 1);
const PIER_GEO = geo.cylinder(1, 1, 1, 10);
const RAIL_POST = SKY.colors.post;
const RAIL_TOP = SKY.colors.rail;

/** 兩點之間的箱體（長軸沿本地 +Z）：扶手與橋下橫樑共用。 */
function betweenBox(a: Point3, b: Point3, width: number, height: number): PartPose {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const dz = b.z - a.z;
  const horizontal = Math.hypot(dx, dz);
  return {
    position: [(a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2] as PartVec3,
    rotation: [-Math.atan2(dy, horizontal), Math.atan2(dx, dz), 0] as PartVec3,
    scale: [width, height, Math.hypot(horizontal, dy)] as PartVec3,
  };
}

/** 弧形橋板：26 段橫向木板沿圓弧鋪成，深淺交錯像真的木棧橋。 */
function arcDeckParts(): PartGroup[] {
  const segments = skywalkSegments();
  const geometry = geo.box(SKY.width, SKY.deckThickness, segments[0].chord);
  const even: PartPose[] = [];
  const odd: PartPose[] = [];
  const fascias: PartPose[] = [];
  for (const [index, segment] of segments.entries()) {
    const pose: PartPose = {
      position: [segment.x, SKYWALK_DECK_Y - SKY.deckThickness / 2, segment.z] as PartVec3,
      rotation: [0, segment.yaw, 0] as PartVec3,
    };
    (index % 2 === 0 ? even : odd).push(pose);
    // 橋板下緣的收邊橫樑：讓橋面看起來有厚度，不是一片薄紙。
    fascias.push({
      position: [segment.x, SKYWALK_DECK_Y - SKY.deckThickness - 0.06, segment.z] as PartVec3,
      rotation: [0, segment.yaw, 0] as PartVec3,
      scale: [SKY.width - 0.16, 0.12, segment.chord] as PartVec3,
    });
  }
  return [
    part(geometry, mat(SKY.colors.plankA, { roughness: 0.9, flatShading: true }), even, { castShadow: true, receiveShadow: true }),
    part(geometry, mat(SKY.colors.plankB, { roughness: 0.9, flatShading: true }), odd, { castShadow: true, receiveShadow: true }),
    part(UNIT_BOX, mat(C.woodDark, { roughness: 0.93 }), fascias),
  ];
}

/** 上層木欄杆：一道橫向木扶手 ＋ 等距垂直立柱（沒有任何交叉斜撐）。 */
function railParts(): PartGroup[] {
  const runs = skywalkRailingRuns();
  const tops: PartPose[] = [];
  const posts: PartPose[] = [];
  for (const run of runs) {
    tops.push(betweenBox(
      { x: run.from[0], z: run.from[1], y: run.fromY + run.height },
      { x: run.to[0], z: run.to[1], y: run.toY + run.height },
      0.1,
      0.08,
    ));
    const length = Math.hypot(run.to[0] - run.from[0], run.to[1] - run.from[1]);
    const count = Math.max(2, Math.round(length / SKY.railSpacing) + 1);
    for (let index = 0; index < count; index += 1) {
      const t = index / (count - 1);
      const y = run.fromY + (run.toY - run.fromY) * t;
      posts.push({
        position: [
          run.from[0] + (run.to[0] - run.from[0]) * t,
          y + run.height / 2,
          run.from[1] + (run.to[1] - run.from[1]) * t,
        ] as PartVec3,
        scale: [0.08, run.height, 0.08] as PartVec3,
      });
    }
  }
  return [
    part(UNIT_BOX, mat(RAIL_TOP, { roughness: 0.88 }), tops, { castShadow: true }),
    part(UNIT_BOX, mat(RAIL_POST, { roughness: 0.92 }), posts),
  ];
}

/** 圓柱橋墩與橋下橫樑：整座高架橋真的釘在下層甲板上（沒有斜撐木棍）。 */
function supportParts(): PartGroup[] {
  const piers = skywalkPiers();
  const columns: PartPose[] = [];
  const beams: PartPose[] = [];
  for (const pier of piers) {
    const height = pier.topY - pier.baseY;
    columns.push({
      position: [pier.x, pier.baseY + height / 2, pier.z] as PartVec3,
      scale: [SKY.pierRadius, height, SKY.pierRadius] as PartVec3,
    });
    const radial = { x: Math.cos(pier.angle), z: Math.sin(pier.angle) };
    const halfSpan = SKY.width / 2 + 0.04;
    beams.push(betweenBox(
      { x: pier.x - radial.x * halfSpan, z: pier.z - radial.z * halfSpan, y: pier.topY - 0.06 },
      { x: pier.x + radial.x * halfSpan, z: pier.z + radial.z * halfSpan, y: pier.topY - 0.06 },
      0.1,
      0.12,
    ));
  }
  return [
    part(PIER_GEO, mat(C.woodDark, { roughness: 0.92, flatShading: true }), columns, { castShadow: true }),
    part(UNIT_BOX, mat(C.wood, { roughness: 0.9 }), beams),
  ];
}

/** 觀景木平台：與橋面平齊的橫向木板平台、封邊與四根對稱支柱。 */
function platformParts(): PartGroup[] {
  const platform = skywalkPlatform();
  const width = platform.maxX - platform.minX;
  const depth = platform.maxZ - platform.minZ;
  const cx = (platform.minX + platform.maxX) / 2;
  const cz = (platform.minZ + platform.maxZ) / 2;
  const plankCount = Math.max(3, Math.round(depth / 0.36));
  const planks: PartVec3[] = Array.from({ length: plankCount }, (_, index) => [
    cx,
    SKYWALK_DECK_Y - SKY.deckThickness / 2,
    platform.minZ + (index + 0.5) * (depth / plankCount),
  ] as PartVec3);
  const supports: PartPose[] = [-1, 1].flatMap((sx) => [-1, 1].map((sz) => ({
    position: [
      cx + sx * (width / 2 - 0.18),
      (SKYWALK_LOWER_Y + SKYWALK_DECK_Y - SKY.deckThickness) / 2,
      cz + sz * (depth / 2 - 0.18),
    ] as PartVec3,
    scale: [0.1, SKYWALK_DECK_Y - SKY.deckThickness - SKYWALK_LOWER_Y, 0.1] as PartVec3,
  })));
  const plankGeometry = geo.box(width - 0.04, SKY.deckThickness, depth / plankCount - 0.03);
  return [
    part(plankGeometry, mat(SKY.colors.plankA, { roughness: 0.9, flatShading: true }), planks.filter((_, index) => index % 2 === 0).map((position) => ({ position })), { receiveShadow: true }),
    part(plankGeometry, mat(SKY.colors.plankB, { roughness: 0.9, flatShading: true }), planks.filter((_, index) => index % 2 === 1).map((position) => ({ position })), { receiveShadow: true }),
    part(UNIT_BOX, mat(C.woodDark, { roughness: 0.94, flatShading: true }), {
      position: [cx, SKYWALK_DECK_Y - SKY.deckThickness - 0.07, cz] as PartVec3,
      scale: [width, 0.14, depth] as PartVec3,
    }, { castShadow: true }),
    part(PIER_GEO, mat(C.woodDark, { roughness: 0.92 }), supports),
  ];
}

/** 東端平緩斜坡：一整片斜面木板（坡度 0.273）＋兩側斜樑與短柱。 */
function rampParts(): PartGroup[] {
  const ramp = skywalkAccessRamp();
  const midZ = (ramp.minZ + ramp.maxZ) / 2;
  const stringers = [-1, 1].map((side) => betweenBox(
    { x: ramp.minX, z: midZ + side * (SKY.ramp.width / 2 - 0.06), y: ramp.fromY - 0.1 },
    { x: ramp.maxX, z: midZ + side * (SKY.ramp.width / 2 - 0.06), y: ramp.toY - 0.1 },
    0.1,
    0.24,
  ));
  const posts = [0.35, 0.72].map((t) => {
    const top = ramp.fromY + (ramp.toY - ramp.fromY) * t - 0.2;
    return {
      position: [ramp.minX + (ramp.maxX - ramp.minX) * t, (top + SKYWALK_LOWER_Y) / 2, midZ] as PartVec3,
      scale: [0.1, top - SKYWALK_LOWER_Y, 0.1] as PartVec3,
    };
  });
  return [
    part(UNIT_BOX, mat(SKY.colors.plankA, { roughness: 0.9, flatShading: true }), [betweenBox(
      { x: ramp.minX - 0.04, z: midZ, y: ramp.fromY - 0.02 },
      { x: ramp.maxX + 0.04, z: midZ, y: ramp.toY + 0.06 },
      SKY.ramp.width,
      0.14,
    )], { castShadow: true, receiveShadow: true }),
    part(UNIT_BOX, mat(C.woodDark, { roughness: 0.92 }), stringers),
    part(PIER_GEO, mat(C.woodDark, { roughness: 0.92 }), posts),
  ];
}

/** 西端連續木階梯：每階頂面與 `getTerrainHeight` 完全一致（不會踩空或陷地）。 */
function stairParts(): PartGroup[] {
  const stairs = skywalkAccessStairs();
  const midZ = (stairs.minZ + stairs.maxZ) / 2;
  const steps: PartPose[] = [];
  for (let index = 0; index < stairs.steps; index += 1) {
    const step = skywalkStairStep(index);
    const bottom = SKYWALK_LOWER_Y - 0.04;
    steps.push({
      position: [(step.minX + step.maxX) / 2, (step.top + bottom) / 2, midZ] as PartVec3,
      scale: [stairs.tread + 0.02, step.top - bottom, SKY.stairs.width] as PartVec3,
    });
  }
  const stringers = [-1, 1].map((side) => betweenBox(
    { x: stairs.maxX, z: midZ + side * (SKY.stairs.width / 2 - 0.06), y: stairs.fromY - 0.18 },
    { x: stairs.minX, z: midZ + side * (SKY.stairs.width / 2 - 0.06), y: stairs.toY - 0.18 },
    0.1,
    0.26,
  ));
  return [
    part(UNIT_BOX, mat(SKY.colors.plankB, { roughness: 0.92, flatShading: true }), steps, { castShadow: true, receiveShadow: true }),
    part(UNIT_BOX, mat(C.woodDark, { roughness: 0.93 }), stringers),
  ];
}

/** 兩端方形轉角平台（只比橋面低 2mm，兩塊木板不共面才不會 Z-Fighting）。 */
function landingParts(): PartGroup[] {
  const { east, west } = skywalkEnds();
  const size = SKY.landingSize;
  const decks: PartPose[] = [east, west].map((end) => ({
    position: [end.x, SKYWALK_LANDING_Y - 0.07, end.z] as PartVec3,
    scale: [size, 0.14, size] as PartVec3,
  }));
  const posts: PartPose[] = [east, west].flatMap((end) => [-1, 1].flatMap((sx) => [-1, 1].map((sz) => ({
    position: [
      end.x + sx * (size / 2 - 0.2),
      (SKYWALK_LOWER_Y + SKYWALK_LANDING_Y - 0.14) / 2,
      end.z + sz * (size / 2 - 0.2),
    ] as PartVec3,
    scale: [0.1, SKYWALK_LANDING_Y - 0.14 - SKYWALK_LOWER_Y, 0.1] as PartVec3,
  }))));
  return [
    part(UNIT_BOX, mat(SKY.colors.plankB, { roughness: 0.9, flatShading: true }), decks, { castShadow: true, receiveShadow: true }),
    part(PIER_GEO, mat(C.woodDark, { roughness: 0.92 }), posts),
  ];
}

/** 分區①高架木棧空橋的全部片段。 */
export function odaibaParkSkywalkParts(): PartGroup[] {
  return [
    ...arcDeckParts(),
    ...railParts(),
    ...supportParts(),
    ...platformParts(),
    ...landingParts(),
    ...rampParts(),
    ...stairParts(),
  ];
}

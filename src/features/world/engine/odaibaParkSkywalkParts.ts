/**
 * 分區①：雙層木棧道的「高架木棧空橋（Sky Walk）」純幾何片段（禁 three／React）。
 *
 * 上層弧形木棧橋由橋板、兩側木欄杆、圓柱橋墩與鋼管桁架組成；
 * 東側接著與橋面平齊的觀景木平台，兩端各有轉角平台，
 * 東端平緩斜坡、西端連續木階梯回到下層甲板。
 * 所有尺寸與高度都讀 `odaibaParkSkywalkPlan`（與 `getTerrainHeight` 同一份），
 * 因此玩家走上去時雙腳正好踩在橋板上，不會陷地或穿欄杆。
 */
import { ODAIBA_PARK_COLORS as C } from '../../../data/world/odaibaParkLayout';
import { ODAIBA_PARK_SKYWALK as SKY } from '../../../data/world/odaibaParkWestLayout';
import { geo, mat, part, type PartGroup, type PartPose, type PartVec3 } from './districtParts';
import {
  SKYWALK_DECK_Y,
  SKYWALK_LOWER_Y,
  skywalkAccessRamp,
  skywalkAccessStairs,
  skywalkEnds,
  skywalkPiers,
  skywalkRailingRuns,
  skywalkSegments,
  skywalkStairStep,
} from './odaibaParkSkywalkPlan';

type Point3 = { x: number; y: number; z: number };
const UNIT_BOX = geo.box(1, 1, 1);
const RAIL_POST = C.woodDark;
const RAIL_TOP = C.woodLight;

/** 兩點之間的箱體（長軸沿本地 +Z）：扶手、斜撐與桁架橫樑共用。 */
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

/** 兩點之間的圓管（長軸沿本地 +Y）：鋼管桁架的斜撐。 */
function betweenPipe(a: Point3, b: Point3, radius: number): PartPose {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const dz = b.z - a.z;
  const horizontal = Math.hypot(dx, dz);
  return {
    position: [(a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2] as PartVec3,
    rotation: [Math.PI / 2 - Math.atan2(dy, horizontal), Math.atan2(dx, dz), 0] as PartVec3,
    scale: [radius, Math.hypot(horizontal, dy), radius] as PartVec3,
  };
}

/** 弧形橋板：26 段木板沿圓弧鋪成，深淺交錯像真的木棧橋。 */
function arcDeckParts(): PartGroup[] {
  const segments = skywalkSegments();
  const geometry = geo.box(SKY.width, SKY.deckThickness, segments[0].chord);
  const even: PartPose[] = [];
  const odd: PartPose[] = [];
  for (const [index, segment] of segments.entries()) {
    const pose: PartPose = {
      position: [segment.x, SKYWALK_DECK_Y - SKY.deckThickness / 2, segment.z] as PartVec3,
      rotation: [0, segment.yaw, 0] as PartVec3,
    };
    (index % 2 === 0 ? even : odd).push(pose);
  }
  return [
    part(geometry, mat(C.plankA, { roughness: 0.9, flatShading: true }), even, { castShadow: true, receiveShadow: true }),
    part(geometry, mat(C.plankB, { roughness: 0.9, flatShading: true }), odd, { castShadow: true, receiveShadow: true }),
  ];
}

/** 上層木欄杆：扶手、次扶手與立柱；斜坡與階梯的扶手會跟著高度傾斜。 */
function railParts(): PartGroup[] {
  const runs = skywalkRailingRuns();
  const tops: PartPose[] = [];
  const mids: PartPose[] = [];
  const posts: PartPose[] = [];
  for (const run of runs) {
    const top = run.height;
    tops.push(betweenBox(
      { x: run.from[0], z: run.from[1], y: run.fromY + top },
      { x: run.to[0], z: run.to[1], y: run.toY + top },
      0.09,
      0.07,
    ));
    mids.push(betweenBox(
      { x: run.from[0], z: run.from[1], y: run.fromY + top * 0.55 },
      { x: run.to[0], z: run.to[1], y: run.toY + top * 0.55 },
      0.05,
      0.05,
    ));
    for (const [x, z, y] of [
      [run.from[0], run.from[1], run.fromY],
      [run.to[0], run.to[1], run.toY],
    ] as Array<[number, number, number]>) {
      posts.push({
        position: [x, y + top / 2, z] as PartVec3,
        scale: [0.07, top, 0.07] as PartVec3,
      });
    }
  }
  return [
    part(UNIT_BOX, mat(RAIL_TOP, { roughness: 0.88 }), tops, { castShadow: true }),
    part(UNIT_BOX, mat(RAIL_POST, { roughness: 0.9 }), mids),
    part(UNIT_BOX, mat(RAIL_POST, { roughness: 0.92 }), posts),
  ];
}

/** 圓柱橋墩、橫樑與鋼管斜撐：整座高架橋真的釘在下層甲板上。 */
function supportParts(): PartGroup[] {
  const piers = skywalkPiers();
  const columns: PartVec3[] = [];
  const beams: PartPose[] = [];
  const braces: PartPose[] = [];
  for (const pier of piers) {
    const height = pier.topY - pier.baseY;
    columns.push([pier.x, pier.baseY + height / 2, pier.z] as PartVec3);
    const radial = { x: Math.cos(pier.angle), z: Math.sin(pier.angle) };
    const halfSpan = SKY.width / 2 + 0.06;
    beams.push(betweenBox(
      { x: pier.x - radial.x * halfSpan, z: pier.z - radial.z * halfSpan, y: pier.topY - 0.05 },
      { x: pier.x + radial.x * halfSpan, z: pier.z + radial.z * halfSpan, y: pier.topY - 0.05 },
      0.08,
      0.1,
    ));
    for (const side of [-1, 1]) {
      braces.push(betweenPipe(
        { x: pier.x, z: pier.z, y: pier.baseY + 0.12 },
        { x: pier.x + radial.x * halfSpan * side, z: pier.z + radial.z * halfSpan * side, y: pier.topY - 0.14 },
        SKY.trussRadius,
      ));
    }
  }
  return [
    part(geo.cylinder(1, 1, 1, 8), mat(C.woodDark, { roughness: 0.92, flatShading: true }), columns.map((position) => ({
      position,
      scale: [SKY.pierRadius, 0.97, SKY.pierRadius] as PartVec3,
    })), { castShadow: true }),
    part(UNIT_BOX, mat(C.wood, { roughness: 0.9 }), beams),
    part(geo.cylinder(1, 1, 1, 6), mat(C.stoneDark, { roughness: 0.55, metalness: 0.45 }), braces),
  ];
}

/** 觀景木平台：與橋面平齊的木板平台、封邊與下方支柱。 */
function platformParts(): PartGroup[] {
  const platform = SKY.platform;
  const width = platform.maxX - platform.minX;
  const depth = platform.maxZ - platform.minZ;
  const cx = (platform.minX + platform.maxX) / 2;
  const cz = (platform.minZ + platform.maxZ) / 2;
  const plankCount = 7;
  const planks = Array.from({ length: plankCount }, (_, index) => [
    cx,
    SKYWALK_DECK_Y - 0.02,
    platform.minZ + (index + 0.5) * (depth / plankCount),
  ] as PartVec3);
  const even = planks.filter((_, index) => index % 2 === 0);
  const odd = planks.filter((_, index) => index % 2 === 1);
  const supports: PartVec3[] = [-1, 1].flatMap((sx) => [-1, 1].map((sz) => [
    cx + sx * (width / 2 - 0.16),
    (SKYWALK_LOWER_Y + SKYWALK_DECK_Y - 0.12) / 2,
    cz + sz * (depth / 2 - 0.16),
  ] as PartVec3));
  const plankGeometry = geo.box(width - 0.04, 0.04, depth / plankCount - 0.03);
  return [
    part(geo.box(width, 0.12, depth), mat(C.woodDark, { roughness: 0.94, flatShading: true }), {
      position: [cx, SKYWALK_DECK_Y - 0.14, cz] as PartVec3,
    }, { castShadow: true, receiveShadow: true }),
    part(plankGeometry, mat(C.plankA, { roughness: 0.9, flatShading: true }), even.map((position) => ({ position })), { receiveShadow: true }),
    part(plankGeometry, mat(C.plankB, { roughness: 0.9, flatShading: true }), odd.map((position) => ({ position })), { receiveShadow: true }),
    part(geo.cylinder(1, 1, 1, 6), mat(C.woodDark, { roughness: 0.92 }), supports.map((position) => ({
      position,
      scale: [0.09, SKYWALK_DECK_Y - 0.12 - SKYWALK_LOWER_Y, 0.09] as PartVec3,
    }))),
  ];
}

/** 東端平緩斜坡：一整片斜面木板，坡度 0.24，可以直接走上去。 */
function rampParts(): PartGroup[] {
  const ramp = skywalkAccessRamp();
  const midZ = (ramp.minZ + ramp.maxZ) / 2;
  const treads: PartPose[] = Array.from({ length: 6 }, (_, index) => {
    const t = (index + 0.5) / 6;
    return {
      position: [
        ramp.minX + (ramp.maxX - ramp.minX) * t,
        ramp.fromY + (ramp.toY - ramp.fromY) * t + 0.02,
        midZ,
      ] as PartVec3,
      scale: [0.07, 0.03, SKY.ramp.width - 0.08] as PartVec3,
    };
  });
  // 斜坡下方的短柱：柱腳踩在下層甲板上、柱頂頂住斜面木板（不會插進地面）。
  const supports = [0.25, 0.7].map((t) => {
    const top = ramp.fromY + (ramp.toY - ramp.fromY) * t - 0.08;
    const bottom = SKYWALK_LOWER_Y;
    return {
      position: [ramp.minX + (ramp.maxX - ramp.minX) * t, (top + bottom) / 2, midZ] as PartVec3,
      scale: [0.08, top - bottom, 0.08] as PartVec3,
    };
  });
  return [
    part(UNIT_BOX, mat(C.plankB, { roughness: 0.9, flatShading: true }), [betweenBox(
      { x: ramp.minX - 0.04, z: midZ, y: ramp.fromY - 0.02 },
      { x: ramp.maxX + 0.04, z: midZ, y: ramp.toY + 0.06 },
      SKY.ramp.width,
      0.12,
    )], { castShadow: true, receiveShadow: true }),
    part(UNIT_BOX, mat(C.woodDark, { roughness: 0.92 }), treads),
    part(geo.cylinder(1, 1, 1, 6), mat(C.woodDark, { roughness: 0.92 }), supports),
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
  const stringers = [-1, 1].map((side): PartPose => betweenBox(
    { x: stairs.maxX, z: midZ + side * (SKY.stairs.width / 2 - 0.05), y: stairs.fromY - 0.16 },
    { x: stairs.minX, z: midZ + side * (SKY.stairs.width / 2 - 0.05), y: stairs.toY - 0.16 },
    0.07,
    0.22,
  ));
  return [
    part(UNIT_BOX, mat(C.plankA, { roughness: 0.92, flatShading: true }), steps, { castShadow: true, receiveShadow: true }),
    part(UNIT_BOX, mat(C.woodDark, { roughness: 0.93 }), stringers),
  ];
}

/** 兩端轉角平台（與橋面平齊的方形木平台）。 */
function landingParts(): PartGroup[] {
  const { east, west } = skywalkEnds();
  const decks: PartVec3[] = [east, west].map((end) => [end.x, SKYWALK_DECK_Y - 0.06, end.z] as PartVec3);
  const posts: PartVec3[] = [east, west].flatMap((end) => [-1, 1].flatMap((sx) => [-1, 1].map((sz) => [
    end.x + sx * (SKY.landingSize / 2 - 0.14),
    (SKYWALK_LOWER_Y + SKYWALK_DECK_Y - 0.12) / 2,
    end.z + sz * (SKY.landingSize / 2 - 0.14),
  ] as PartVec3)));
  return [
    part(geo.box(SKY.landingSize, 0.12, SKY.landingSize), mat(C.plankB, { roughness: 0.9, flatShading: true }), decks.map((position) => ({ position })), { castShadow: true, receiveShadow: true }),
    part(geo.cylinder(1, 1, 1, 6), mat(C.woodDark, { roughness: 0.92 }), posts.map((position) => ({
      position,
      scale: [0.08, SKYWALK_DECK_Y - 0.12 - SKYWALK_LOWER_Y, 0.08] as PartVec3,
    }))),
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

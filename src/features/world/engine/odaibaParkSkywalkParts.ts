/**
 * 分區①：真實上下雙層的「觀景大露台＋米白色 Sky Walk」純幾何（禁 three／React）。
 *
 * 上層是寬闊平順的現代高架長廊：米白色橋板、乾淨鋼梁、細金屬扶手，
 * 橋下只有等距的圓柱橋墩與橫樑，沒有任何斜撐木棍。西側露台下方是
 * 整齊的圓柱網格與南側擋土石牆；東端寬石階與無障礙緩坡把上下兩層接起來。
 * 所有尺寸與高度都讀 `odaibaParkSkywalkPlan`（與 `getTerrainHeight` 同一份）。
 */
import {
  ODAIBA_PARK_SKYWALK as SKY,
  ODAIBA_PARK_TERRACE as TERR,
} from '../../../data/world/odaibaParkWestLayout';
import { geo, mat, part, type PartGroup, type PartPose, type PartVec3 } from './districtParts';
import { railBarGeometry, railBarPose, railPostPositions } from './odaibaParkRailing';
import { odaibaParkSkywalkDetailParts } from './odaibaParkSkywalkDetailParts';
import { odaibaParkSkywalkEastStair } from './odaibaParkSkywalkEastStair';
import {
  SKYWALK_LOWER_Y,
  skywalkAccessRamp,
  skywalkAccessStairs,
  skywalkPiers,
  skywalkSegments,
  skywalkStairStep,
  skywalkTerracePiers,
  skywalkRailingRuns,
} from './odaibaParkSkywalkPlan';

const UNIT_BOX = geo.box(1, 1, 1);
const UNIT_CYLINDER = geo.cylinder(1, 1, 1, 12);

/** Sky Walk 橋面：米白色橋板、深色收邊與兩道縱向鋼梁。 */
function corridorDeckParts(): PartGroup[] {
  const segments = skywalkSegments();
  const plankGeometry = geo.box(SKY.width, SKY.deckThickness, segments[0].chord);
  const length = SKY.toX - SKY.fromX;
  const centerX = (SKY.fromX + SKY.toX) / 2;
  const even: PartPose[] = [];
  const odd: PartPose[] = [];
  const fascias: PartPose[] = [];
  for (const [index, segment] of segments.entries()) {
    const pose: PartPose = {
      position: [segment.x, SKY.deckY - SKY.deckThickness / 2, segment.z] as PartVec3,
      rotation: [0, 0, 0] as PartVec3,
    };
    (index % 2 === 0 ? even : odd).push(pose);
    fascias.push({
      position: [segment.x, SKY.deckY - SKY.deckThickness - 0.04, segment.z] as PartVec3,
      scale: [SKY.width + 0.08, 0.08, segment.chord] as PartVec3,
    });
  }
  return [
    part(plankGeometry, mat(SKY.colors.deck, { roughness: 0.82 }), even, { receiveShadow: true }),
    part(plankGeometry, mat('#E7E1D5', { roughness: 0.84 }), odd, { receiveShadow: true }),
    part(UNIT_BOX, mat(SKY.colors.deckEdge, { roughness: 0.85 }), fascias, { castShadow: true }),
    // 兩道縱向鋼梁：橋面下緣乾淨俐落，看不到亂竄的木棍。
    part(UNIT_BOX, mat(SKY.colors.steel, { roughness: 0.54, metalness: 0.45 }), [-1, 1].map((side) => ({
      position: [centerX, SKY.deckY - SKY.deckThickness - SKY.beamDepth / 2, SKY.centerZ + side * (SKY.width / 2 - 0.28)] as PartVec3,
      scale: [length, SKY.beamDepth, 0.2] as PartVec3,
    })), { castShadow: true }),
  ];
}

/** 圓柱橋墩、柱頂橫樑與橫向鋼梁：整條長廊真的撐在地面上。 */
function supportParts(): PartGroup[] {
  const piers = skywalkPiers();
  const columns = piers.map((pier) => {
    const height = pier.topY - pier.baseY;
    return {
      position: [pier.x, pier.baseY + height / 2, pier.z] as PartVec3,
      scale: [SKY.pierRadius, height, SKY.pierRadius] as PartVec3,
    };
  });
  const caps = piers.map((pier) => ({
    position: [pier.x, pier.topY - 0.1, pier.z] as PartVec3,
    scale: [1.1, 0.2, 0.42] as PartVec3,
  }));
  const crossBeams = piers.map((pier) => ({
    position: [pier.x, pier.topY - 0.2, SKY.centerZ] as PartVec3,
    scale: [0.2, 0.24, SKY.width] as PartVec3,
  }));
  return [
    part(UNIT_CYLINDER, mat(SKY.colors.pier, { roughness: 0.88, flatShading: true }), columns, { castShadow: true }),
    part(UNIT_BOX, mat(SKY.colors.concrete, { roughness: 0.9 }), caps, { castShadow: true }),
    part(UNIT_BOX, mat(SKY.colors.steel, { roughness: 0.55, metalness: 0.4 }), crossBeams),
  ];
}

/** 西側觀景大露台：米白色厚板、收邊、網格圓柱橋墩與南側擋土石牆。 */
function terraceParts(): PartGroup[] {
  const width = TERR.maxX - TERR.minX;
  const depth = TERR.maxZ - TERR.minZ;
  const cx = (TERR.minX + TERR.maxX) / 2;
  const cz = (TERR.minZ + TERR.maxZ) / 2;
  const piers = skywalkTerracePiers();
  const columns = piers.map((pier) => ({
    position: [pier.x, (pier.baseY + pier.topY) / 2, pier.z] as PartVec3,
    scale: [TERR.pierRadius, pier.topY - pier.baseY, TERR.pierRadius] as PartVec3,
  }));
  const edgeY = TERR.deckY - TERR.deckThickness;
  return [
    part(UNIT_BOX, mat(TERR.colors.deck, { roughness: 0.82 }), {
      position: [cx, TERR.deckY - TERR.deckThickness / 2, cz] as PartVec3,
      scale: [width, TERR.deckThickness, depth] as PartVec3,
    }, { receiveShadow: true, castShadow: true }),
    // 四面收邊：露台不是一片薄紙。
    part(UNIT_BOX, mat(TERR.colors.deckEdge, { roughness: 0.85 }), [-1, 1].map((side) => ({
      position: [cx, edgeY - 0.04, cz + side * (depth / 2 - 0.05)] as PartVec3,
      scale: [width, 0.1, 0.12] as PartVec3,
    }))),
    part(UNIT_BOX, mat(TERR.colors.deckEdge, { roughness: 0.85 }), [-1, 1].map((side) => ({
      position: [cx + side * (width / 2 - 0.05), edgeY - 0.04, cz] as PartVec3,
      scale: [0.12, 0.1, depth] as PartVec3,
    }))),
    part(UNIT_CYLINDER, mat(TERR.colors.pier, { roughness: 0.88, flatShading: true }), columns, { castShadow: true }),
    // 南側擋土石牆：把土坡收乾淨，露台底下看得到實心石牆。
    part(UNIT_BOX, mat(TERR.colors.stone, { roughness: 0.96, flatShading: true }), {
      position: [cx, (edgeY - 0.1) / 2, TERR.maxZ - TERR.retaining.thickness / 2] as PartVec3,
      scale: [width, edgeY - 0.1, TERR.retaining.thickness] as PartVec3,
    }, { castShadow: true, receiveShadow: true }),
  ];
}

/**
 * 細金屬扶手：一道主橫桿＋兩道細橫桿＋等距垂直立柱。
 *
 * 橫桿姿態一律走 `odaibaParkRailing` 的 `railBarPose`：長軸沿線段、
 * 俯仰角等於 `atan2(Δy, 水平長度)`，因此斜坡與木階梯兩側的扶手
 * 完全平行於坡面，立柱也等距落在坡面上（不再水平硬插、坡頂懸空）。
 */
function railParts(): PartGroup[] {
  const tops: PartPose[] = [];
  const mids: PartPose[] = [];
  const posts: PartPose[] = [];
  for (const run of skywalkRailingRuns()) {
    tops.push(railBarPose(run, 1, 0.05, 0.05));
    for (const ratio of [0.42, 0.68]) mids.push(railBarPose(run, ratio, 0.025, 0.025));
    posts.push(...railPostPositions(run, SKY.railSpacing, 0.045));
  }
  return [
    part(railBarGeometry(), mat(SKY.colors.rail, { roughness: 0.42, metalness: 0.55 }), tops, { castShadow: true }),
    part(railBarGeometry(), mat(SKY.colors.rail, { roughness: 0.46, metalness: 0.5 }), mids),
    part(UNIT_BOX, mat(SKY.colors.steel, { roughness: 0.5, metalness: 0.45 }), posts),
  ];
}

/** 東端連續石階：每階頂面與 `getTerrainHeight` 完全一致，底部落到下層地面。 */
function stairParts(): PartGroup[] {
  const stairs = skywalkAccessStairs();
  const midZ = (stairs.minZ + stairs.maxZ) / 2;
  const steps: PartPose[] = [];
  for (let index = 0; index < stairs.steps; index += 1) {
    const step = skywalkStairStep(index);
    steps.push({
      position: [(step.minX + step.maxX) / 2, step.top / 2, midZ] as PartVec3,
      scale: [stairs.tread + 0.02, step.top, stairs.maxZ - stairs.minZ] as PartVec3,
    });
  }
  return [
    part(UNIT_BOX, mat(TERR.colors.deck, { roughness: 0.88, flatShading: true }), steps, { castShadow: true, receiveShadow: true }),
    // 兩側石階壓邊，讓寬石階看起來氣派而不是一整塊水泥。
    part(UNIT_BOX, mat(TERR.colors.stone, { roughness: 0.95, flatShading: true }), [-1, 1].map((side) => ({
      position: [
        (stairs.minX + stairs.maxX) / 2,
        (stairs.fromY + stairs.toY) / 4,
        midZ + side * ((stairs.maxZ - stairs.minZ) / 2 + 0.16),
      ] as PartVec3,
      scale: [stairs.maxX - stairs.minX, (stairs.fromY + stairs.toY) / 2, 0.3] as PartVec3,
    })), { castShadow: true }),
  ];
}

/** 無障礙緩坡：一整片平順斜面＋兩側斜梁＋橋墩，輪椅與推車都能上下。 */
function rampParts(): PartGroup[] {
  const ramp = skywalkAccessRamp();
  const midZ = (ramp.minZ + ramp.maxZ) / 2;
  const dx = ramp.maxX - ramp.minX;
  const dy = ramp.toY - ramp.fromY;
  const angle = Math.atan2(dy, dx);
  const length = Math.hypot(dx, dy);
  const supports = [0.3, 0.62].map((t) => {
    const x = ramp.minX + dx * t;
    const top = ramp.fromY + dy * t - 0.06;
    return {
      position: [x, top / 2, midZ] as PartVec3,
      scale: [0.16, top, 0.16] as PartVec3,
    };
  });
  return [
    // 薄斜面橋板：低端只比地面高 2cm，不會有一大塊混凝土埋進路面。
    part(UNIT_BOX, mat(TERR.colors.deck, { roughness: 0.88, flatShading: true }), {
      position: [(ramp.minX + ramp.maxX) / 2, (ramp.fromY + ramp.toY) / 2, midZ] as PartVec3,
      rotation: [0, 0, angle] as PartVec3,
      scale: [length, 0.04, ramp.maxZ - ramp.minZ] as PartVec3,
    }, { castShadow: true, receiveShadow: true }),
    part(UNIT_BOX, mat(TERR.colors.steel, { roughness: 0.55, metalness: 0.4 }), [-1, 1].map((side) => ({
      position: [(ramp.minX + ramp.maxX) / 2, (ramp.fromY + ramp.toY) / 2 - 0.03, midZ + side * (ramp.maxZ - ramp.minZ) / 2] as PartVec3,
      rotation: [0, 0, angle] as PartVec3,
      scale: [length, 0.05, 0.12] as PartVec3,
    }))),
    part(UNIT_CYLINDER, mat(TERR.colors.pier, { roughness: 0.88 }), supports, { castShadow: true }),
  ];
}

/**
 * 東段下橋石階（Marine House 旁）：連續實心踏步＋兩側順坡矮石牆。
 *
 * 每階頂面與 `getTerrainHeight` 的走面完全一致（`odaibaParkSkywalkEastStair`），
 * 玩家從長廊走下來雙腳都貼在石板上，不會陷進階梯。
 */
function eastStairParts(): PartGroup[] {
  const stair = odaibaParkSkywalkEastStair();
  const midX = (stair.minX + stair.maxX) / 2;
  const steps: PartPose[] = Array.from({ length: stair.steps }, (_, index) => {
    const top = stair.fromY - (index + 1) * stair.rise;
    const maxZ = stair.maxZ - index * stair.tread;
    return {
      position: [midX, top / 2, maxZ - stair.tread / 2] as PartVec3,
      scale: [stair.maxX - stair.minX, top, stair.tread + 0.02] as PartVec3,
    };
  });
  return [
    part(UNIT_BOX, mat(TERR.colors.deck, { roughness: 0.88, flatShading: true }), steps, { castShadow: true, receiveShadow: true }),
    // 兩側矮石牆：沿著石階兩側連續收邊（高度取整段的平均，不會翹到地面上）。
    part(UNIT_BOX, mat(TERR.colors.stone, { roughness: 0.95, flatShading: true }), [-1, 1].map((side) => ({
      position: [
        midX + side * ((stair.maxX - stair.minX) / 2 + 0.14),
        (stair.fromY + stair.toY) / 4,
        (stair.minZ + stair.maxZ) / 2,
      ] as PartVec3,
      scale: [0.28, (stair.fromY + stair.toY) / 2, stair.maxZ - stair.minZ] as PartVec3,
    })), { castShadow: true }),
  ];
}

/** 分區①上層的全部片段。 */
export function odaibaParkSkywalkParts(): PartGroup[] {
  return [
    ...corridorDeckParts(),
    ...supportParts(),
    ...terraceParts(),
    ...railParts(),
    ...stairParts(),
    ...rampParts(),
    ...eastStairParts(),
    ...odaibaParkSkywalkDetailParts(),
  ];
}

/** 世界座標的露台高度（HUD 與測試核對用）。 */
export const ODAIBA_TERRACE_Y = TERR.deckY;
/** 下層大道高度。 */
export const ODAIBA_LOWER_PROMENADE_Y = SKYWALK_LOWER_Y;

/**
 * 世界群島地圖上「戀愛心動島」與「單字冒險島」主島的量體配置。
 *
 * 3D 地標、包圍盒覆蓋率測試與入口站立點共用同一份座標，避免兩座新島
 * 在大島基上又縮回中央一小撮。座標系與島嶼本地座標一致：+Z 為入口方向、
 * 島面高度為 `surfaceY`。此檔為純資料＋幾何計算，不引入 three／React。
 */

export type LandmarkMassKind = 'structure' | 'platform' | 'garden' | 'grove' | 'gateway';

export type LandmarkMassShape = 'rect' | 'circle' | 'octagon';

export type LandmarkMass = {
  kind: LandmarkMassKind;
  x: number;
  z: number;
  width: number;
  depth: number;
  /** 平面形狀；正八角形與圓形以 width（外接圓直徑）為準。 */
  shape?: LandmarkMassShape;
};

export type LandmarkPlan = {
  id: string;
  /** 自繪島基的外接圓半徑（整體量體基準）。 */
  baseRadius: number;
  /** 島面（草地／石板）高度，玩家角色在此高度站立。 */
  surfaceY: number;
  entrance: { x: number; z: number };
  masses: readonly LandmarkMass[];
};

export type LandmarkFootprint = {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  width: number;
  depth: number;
};

const SAKURA = [
  { x: -9.4, z: -6.6, scale: 1.04 },
  { x: -9.6, z: -3.6, scale: 1.12 },
  { x: -9.4, z: 0.8, scale: 1.08 },
  { x: -9.0, z: 4.8, scale: 0.96 },
  { x: 9.4, z: -6.6, scale: 1.04 },
  { x: 9.6, z: -3.6, scale: 1.12 },
  { x: 9.4, z: 0.8, scale: 1.08 },
  { x: 9.0, z: 4.8, scale: 0.96 },
  { x: -3.6, z: -8.6, scale: 0.9 },
  { x: 3.6, z: -8.6, scale: 0.9 },
  { x: -6.6, z: 8.4, scale: 0.88 },
  { x: 6.6, z: 8.4, scale: 0.88 },
] as const;

export const LOVE_LANDMARK_PLAN = {
  id: 'love-island',
  baseRadius: 11.6,
  lawnRadius: 10.6,
  surfaceY: 0.56,
  entrance: { x: 0, z: 7.44 },
  cathedral: { x: -0.6, z: -4.4, width: 8.4, depth: 5.6, bodyHeight: 4.6, roofRise: 1.9 },
  bellTower: { x: -6.9, z: -0.9, width: 2.8, depth: 2.8, shaftHeight: 9.2 },
  heartFountain: { x: 0, z: 2, radius: 1.9 },
  arches: [3.8, 5.4, 7] as const,
  archHalfWidth: 1.85,
  promenade: { width: 3.6, fromZ: -1.6, toZ: 9.2 },
  entranceTerrace: { x: 0, z: 8.8, radius: 2.6 },
  sakura: SAKURA,
  lanterns: [
    { x: -2.5, z: 7.8 },
    { x: 2.5, z: 7.8 },
    { x: -2.5, z: 4.4 },
    { x: 2.5, z: 4.4 },
    { x: -2.5, z: 0.2 },
    { x: 2.5, z: 0.2 },
  ] as const,
  masses: [
    { kind: 'structure', x: -0.6, z: -4.4, width: 8.4, depth: 5.6 },
    { kind: 'structure', x: -6.9, z: -0.9, width: 2.8, depth: 2.8 },
    { kind: 'garden', x: 0, z: 2, width: 5.4, depth: 5.4, shape: 'circle' },
    { kind: 'garden', x: 0, z: 5.4, width: 4.4, depth: 5.6 },
    { kind: 'garden', x: 0, z: 8.8, width: 5.2, depth: 3.2 },
    { kind: 'garden', x: -4.5, z: 3.4, width: 3, depth: 9.6 },
    { kind: 'garden', x: 4.5, z: 3.4, width: 3, depth: 9.6 },
    { kind: 'grove', x: -8.8, z: 0, width: 5.6, depth: 20.6 },
    { kind: 'grove', x: 8.8, z: 0, width: 5.6, depth: 20.6 },
    { kind: 'grove', x: 0, z: -8.6, width: 9.6, depth: 3.4 },
  ] as const,
} as const;

export const WORD_ADVENTURE_LANDMARK_PLAN = {
  id: 'vocab-rpg-island',
  baseRadius: 11.4,
  surfaceY: 0.56,
  entrance: { x: 0, z: 7.44 },
  bailey: { x: 0, z: -0.4, radius: 10.5 },
  keep: {
    x: 0,
    z: -2.4,
    tiers: [
      { width: 7.4, depth: 7.4, height: 2.8 },
      { width: 5.6, depth: 5.6, height: 2.5 },
      { width: 3.8, depth: 3.8, height: 2.2 },
    ] as const,
  },
  torii: { x: 0, z: 8.2, scale: 3 },
  steps: { x: 0, z: 5.2, width: 4.6, depth: 4.4 },
  runeRing: { radius: 8.4, count: 6, pillarWidth: 1.9, pillarHeight: 4.4 },
  masses: [
    { kind: 'platform', x: 0, z: -0.4, width: 21, depth: 21, shape: 'octagon' },
    { kind: 'structure', x: 0, z: -2.4, width: 7.4, depth: 7.4 },
    { kind: 'gateway', x: 0, z: 8.2, width: 6.2, depth: 1.6 },
    { kind: 'garden', x: 0, z: 5.2, width: 4.6, depth: 4.4 },
  ] as const,
} as const;

/** 六根靈石柱的島嶼本地座標：正前方留給朱紅鳥居與石階。 */
export function runePillarPositions(radius = WORD_ADVENTURE_LANDMARK_PLAN.runeRing.radius, count = WORD_ADVENTURE_LANDMARK_PLAN.runeRing.count) {
  return Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * Math.PI * 2;
    return { x: Math.cos(angle) * radius, z: Math.sin(angle) * radius, angle };
  });
}

export function landmarkFootprint(plan: LandmarkPlan): LandmarkFootprint {
  let minX = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let minZ = Number.POSITIVE_INFINITY;
  let maxZ = Number.NEGATIVE_INFINITY;
  for (const mass of plan.masses) {
    minX = Math.min(minX, mass.x - mass.width / 2);
    maxX = Math.max(maxX, mass.x + mass.width / 2);
    minZ = Math.min(minZ, mass.z - mass.depth / 2);
    maxZ = Math.max(maxZ, mass.z + mass.depth / 2);
  }
  return { minX, maxX, minZ, maxZ, width: maxX - minX, depth: maxZ - minZ };
}

/** 只計算實體建築（含城垣基座與鳥居），不含庭園與樹林。 */
export function landmarkBuildingFootprint(plan: LandmarkPlan): LandmarkFootprint {
  return landmarkFootprint({ ...plan, masses: plan.masses.filter((mass) => mass.kind !== 'garden' && mass.kind !== 'grove') });
}

function insideOctagon(dx: number, dz: number, radius: number): boolean {
  const vertices = Array.from({ length: 8 }, (_, index) => {
    const angle = (index / 8) * Math.PI * 2 + Math.PI / 8;
    return { x: Math.cos(angle) * radius, z: Math.sin(angle) * radius };
  });
  let inside = false;
  for (let i = 0, j = vertices.length - 1; i < vertices.length; j = i, i += 1) {
    const a = vertices[i];
    const b = vertices[j];
    if ((a.z > dz) !== (b.z > dz) && dx < ((b.x - a.x) * (dz - a.z)) / (b.z - a.z) + a.x) inside = !inside;
  }
  return inside;
}

export function massContainsPoint(mass: LandmarkMass, x: number, z: number): boolean {
  const dx = x - mass.x;
  const dz = z - mass.z;
  if (mass.shape === 'circle') return Math.hypot(dx, dz) <= mass.width / 2;
  if (mass.shape === 'octagon') {
    return Math.abs(dx) <= mass.width / 2 && Math.abs(dz) <= mass.depth / 2 && insideOctagon(dx, dz, mass.width / 2);
  }
  return Math.abs(dx) <= mass.width / 2 && Math.abs(dz) <= mass.depth / 2;
}

/** 以格點取樣計算主體量體實際覆蓋島基圓面積的比例（0～1）。 */
export function landmarkCoverage(plan: LandmarkPlan, samples = 96): number {
  const step = (plan.baseRadius * 2) / samples;
  let covered = 0;
  let island = 0;
  for (let ix = 0; ix < samples; ix += 1) {
    const x = -plan.baseRadius + (ix + 0.5) * step;
    for (let iz = 0; iz < samples; iz += 1) {
      const z = -plan.baseRadius + (iz + 0.5) * step;
      if (Math.hypot(x, z) > plan.baseRadius) continue;
      island += 1;
      if (plan.masses.some((mass) => massContainsPoint(mass, x, z))) covered += 1;
    }
  }
  return island === 0 ? 0 : covered / island;
}

/**
 * 入口站立點是否被實體建築或樹木佔住（必須為 false）。
 * 平台、石板參道與鳥居本身可站立／可穿過，不算阻擋。
 */
export function entranceBlocked(plan: LandmarkPlan): boolean {
  return plan.masses.some((mass) => (mass.kind === 'structure' || mass.kind === 'grove')
    && massContainsPoint(mass, plan.entrance.x, plan.entrance.z));
}

/**
 * 好古園茶室數寄屋的柱網、礎石、桁條與障子排版（純計算）。
 *
 * 五層組裝公式（`specs/3D_MODELING_GUIDELINES.md` 第二節）在這裡落成數字：
 * 1. 緣側木地板貼地（`bottomY = 0`），立柱腳下各壓一顆礎石圓盤。
 * 2. 立柱一律退到白牆面外 `walkway`（≥ 0.4），排成等距柱網，絕不與牆體重疊。
 * 3. 桁條長度鎖在柱心之間，柱頂鎖在該柱位屋瓦斜面下緣，木條不會穿出屋頂。
 * 4. 屋簷下緣（`roofBase`）比牆頂低 0.15，正面飛簷壓在立柱上方。
 *
 * `kokoTeaHouseParts` 與 `src/tests/world/kokoGardenStructure.test.ts` 共用這一份結果，
 * 元件與測試都不得自行推算柱子或橫樑座標。本檔禁止引入 three／React／瀏覽器 API。
 */
import { KOKO_GARDEN_POND, KOKO_GARDEN_WALL, KOKO_TEA_HOUSE } from '../../../data/world/himejiLayout';

const HOUSE = KOKO_TEA_HOUSE;

/** 柱心到白牆面的走道淨距下限（施工單規定）。 */
export const TEA_HOUSE_MIN_WALKWAY = 0.4;

/** 屋簷下緣包覆牆頂的最小重疊量（3D 建模規範第三層）。 */
export const TEA_HOUSE_EAVE_OVERLAP = 0.15;

/** 緣側立柱與屋瓦斜面之間保留的淨空。 */
const POST_UNDER_ROOF_GAP = 0.02;

/** 緣側木板外緣到柱面的收邊。 */
const DECK_LIP = 0.05;

export interface PlanRect {
  /** 庭園局部座標的中心。 */
  x: number;
  z: number;
  halfWidth: number;
  halfDepth: number;
  yaw: number;
}

export interface FramePoint {
  /** 茶室局部座標（原點在屋身中心、+Z 為緣側正面）。 */
  localX: number;
  localZ: number;
  /** 庭園局部座標。 */
  x: number;
  z: number;
  y: number;
}

export interface TeaHouseGrid {
  wallTop: number;
  roofBase: number;
  ridgeY: number;
  postTop: number;
  postBottom: number;
  postHeight: number;
  /** 柱心到白牆面的走道淨距（柱面量起）。 */
  wallClearance: number;
  posts: FramePoint[];
  footings: FramePoint[];
  purlins: Array<{ localX: number; localZ: number; x: number; z: number; y: number; length: number; axis: 'x' | 'z' }>;
  /** 屋瓦斜面在 |x| 處的下緣高度（gable 屋頂）。 */
  roofUndersideAt: (localX: number) => number;
  roof: PlanRect;
  /** 屋瓦斜板連同飛簷的外徑（半寬／半深）。 */
  roofHalfWidth: number;
  roofHalfDepth: number;
  deck: PlanRect;
  wall: PlanRect;
  /** 障子拉門（米白和紙）與格柵的擺放。 */
  shoji: { panels: FramePoint[]; panelWidth: number; panelHeight: number; panelY: number; z: number };
  /** 緣側坐榻。 */
  bench: { x: number; z: number; localZ: number; y: number; length: number };
}

/** 茶室局部座標 → 庭園局部座標（只有平移與繞 Y 旋轉）。 */
export function teaHouseToGarden(localX: number, localZ: number): { x: number; z: number } {
  const cos = Math.cos(HOUSE.yaw);
  const sin = Math.sin(HOUSE.yaw);
  return { x: HOUSE.x + cos * localX - sin * localZ, z: HOUSE.z + sin * localX + cos * localZ };
}

/** 茶室局部的矩形 → 庭園局部的矩形（旋轉疊加）。 */
export function teaHouseRect(x: number, z: number, halfWidth: number, halfDepth: number): PlanRect {
  const center = teaHouseToGarden(x, z);
  return { x: center.x, z: center.z, halfWidth, halfDepth, yaw: HOUSE.yaw };
}

let cached: TeaHouseGrid | null = null;

export function kokoTeaHouseGrid(): TeaHouseGrid {
  if (cached) return cached;
  const halfW = HOUSE.width / 2;
  const halfD = HOUSE.depth / 2;
  const halfPost = HOUSE.postSize / 2;
  const halfRoof = HOUSE.roofWidth / 2;
  // 屋瓦斜板連同飛簷的實際外徑：斜板沿斜率再往外展 eave，山牆兩端再加 eaveZ。
  const roofSlope = Math.atan2(HOUSE.roofHeight, halfRoof);
  const roofHalfWidth = halfRoof + HOUSE.eave * Math.cos(roofSlope);
  const roofHalfDepth = HOUSE.roofDepth / 2 + HOUSE.eaveZ;
  const wallTop = HOUSE.deckHeight + HOUSE.wallHeight;
  const roofBase = wallTop - TEA_HOUSE_EAVE_OVERLAP;
  const ridgeY = roofBase + HOUSE.roofHeight;
  const roofUndersideAt = (localX: number) => {
    const distance = Math.min(Math.abs(localX), halfRoof);
    return roofBase + (halfRoof - distance) * (HOUSE.roofHeight / halfRoof);
  };

  const postBottom = HOUSE.deckHeight + HOUSE.footingHeight;
  const postSpanX = HOUSE.deckWidth - DECK_LIP * 2 - HOUSE.postSize;
  const frontZ = halfD + HOUSE.walkway + halfPost;
  // 後側立柱改立在屋身中段的兩側：後方直接由白牆承重，柱子不會插進牆體。
  const sideZ = HOUSE.sidePostZ;
  const frontCount = HOUSE.frontPostCount;
  const frontXs = Array.from({ length: frontCount }, (_, index) => (
    frontCount <= 1 ? 0 : -postSpanX / 2 + (postSpanX * index) / (frontCount - 1)
  ));
  const localPosts = [
    ...frontXs.map((localX) => ({ localX, localZ: frontZ })),
    { localX: -postSpanX / 2, localZ: sideZ },
    { localX: postSpanX / 2, localZ: sideZ },
  ];
  // 柱頂鎖在「該柱位屋瓦斜面下緣」再退 0.02，柱頭永遠躲在飛簷之下。
  const postTop = Math.min(...localPosts.map((post) => roofUndersideAt(post.localX))) - POST_UNDER_ROOF_GAP;
  const postHeight = postTop - postBottom;
  const toPoint = (localX: number, localZ: number, y: number): FramePoint => {
    const point = teaHouseToGarden(localX, localZ);
    return { localX, localZ, x: point.x, z: point.z, y };
  };
  const posts = localPosts.map((post) => toPoint(post.localX, post.localZ, postTop));
  const footings = localPosts.map((post) => toPoint(post.localX, post.localZ, postBottom - HOUSE.footingHeight / 2));

  const purlinY = postTop - 0.03;
  const frontPurlinLength = postSpanX + HOUSE.postSize;
  const sidePurlinLength = frontZ - sideZ + HOUSE.postSize;
  const sidePurlinZ = (frontZ + sideZ) / 2;
  const purlins = [
    { ...toPoint(0, frontZ, purlinY), length: frontPurlinLength, axis: 'x' as const },
    { ...toPoint(-postSpanX / 2, sidePurlinZ, purlinY), length: sidePurlinLength, axis: 'z' as const },
    { ...toPoint(postSpanX / 2, sidePurlinZ, purlinY), length: sidePurlinLength, axis: 'z' as const },
  ];

  const headerHeight = HOUSE.wallHeight * 0.24;
  const shojiTop = wallTop - headerHeight;
  const panelWidth = (HOUSE.width - HOUSE.wallThickness * 2) / HOUSE.shojiPanelCount;
  const panelHeight = shojiTop - HOUSE.deckHeight - 0.02;
  const shojiZ = halfD - HOUSE.wallThickness / 2;
  const shojiPanels = Array.from({ length: HOUSE.shojiPanelCount }, (_, index) => {
    const localX = (index - (HOUSE.shojiPanelCount - 1) / 2) * panelWidth;
    return toPoint(localX, shojiZ, HOUSE.deckHeight + 0.02 + panelHeight / 2);
  });

  const benchZ = (shojiZ + frontZ) / 2 + 0.02;
  const bench = {
    ...toPoint(0, benchZ, HOUSE.deckHeight + HOUSE.benchSeatHeight + 0.03),
    length: HOUSE.width * 0.94,
  };

  cached = {
    wallTop,
    roofBase,
    ridgeY,
    postTop,
    postBottom,
    postHeight,
    wallClearance: HOUSE.walkway,
    posts,
    footings,
    purlins,
    roofUndersideAt,
    roof: teaHouseRect(0, HOUSE.roofOffsetZ, roofHalfWidth, roofHalfDepth),
    roofHalfWidth,
    roofHalfDepth,
    deck: teaHouseRect(0, HOUSE.deckOffsetZ, HOUSE.deckWidth / 2, HOUSE.deckDepth / 2),
    wall: teaHouseRect(0, 0, halfW, halfD),
    shoji: { panels: shojiPanels, panelWidth, panelHeight, panelY: HOUSE.deckHeight + 0.02 + panelHeight / 2, z: shojiZ },
    bench: { x: bench.x, z: bench.z, localZ: benchZ, y: bench.y, length: bench.length },
  };
  return cached;
}

/* ------------------------------------------------------------ 幾何輔助函式 */

export function rectCorners(rect: PlanRect): Array<{ x: number; z: number }> {
  const cos = Math.cos(rect.yaw);
  const sin = Math.sin(rect.yaw);
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sz]) => ({
    x: rect.x + cos * (sx * rect.halfWidth) - sin * (sz * rect.halfDepth),
    z: rect.z + sin * (sx * rect.halfWidth) + cos * (sz * rect.halfDepth),
  }));
}

/** 兩軸分離（SAT）：兩個有向矩形是否相交（含相切）。 */
export function rectsOverlap(a: PlanRect, b: PlanRect): boolean {
  const axes = [a.yaw, a.yaw + Math.PI / 2, b.yaw, b.yaw + Math.PI / 2];
  const cornersA = rectCorners(a);
  const cornersB = rectCorners(b);
  for (const angle of axes) {
    const axis = { x: Math.cos(angle), z: Math.sin(angle) };
    const project = (corners: Array<{ x: number; z: number }>) => {
      const values = corners.map((corner) => corner.x * axis.x + corner.z * axis.z);
      return { min: Math.min(...values), max: Math.max(...values) };
    };
    const spanA = project(cornersA);
    const spanB = project(cornersB);
    if (spanA.max <= spanB.min + 1e-9 || spanB.max <= spanA.min + 1e-9) return false;
  }
  return true;
}

/** 圓形與有向矩形是否相交（含相切）。 */
export function circleRectOverlap(cx: number, cz: number, radius: number, rect: PlanRect): boolean {
  const cos = Math.cos(-rect.yaw);
  const sin = Math.sin(-rect.yaw);
  const dx = cx - rect.x;
  const dz = cz - rect.z;
  const localX = cos * dx - sin * dz;
  const localZ = sin * dx + cos * dz;
  const nearestX = Math.min(rect.halfWidth, Math.max(-rect.halfWidth, localX));
  const nearestZ = Math.min(rect.halfDepth, Math.max(-rect.halfDepth, localZ));
  return Math.hypot(localX - nearestX, localZ - nearestZ) <= radius + 1e-9;
}

export interface TeaHouseAudit {
  ok: boolean;
  violations: string[];
}

/**
 * 茶室結構稽核：柱礎對齊、柱與牆走道淨距、桁條內縮在屋簷下，
 * 以及屋身／緣側／屋簷不與築地塀或池水相交。
 */
export function kokoTeaHouseAudit(): TeaHouseAudit {
  const frame = kokoTeaHouseGrid();
  const violations: string[] = [];

  for (const [index, post] of frame.posts.entries()) {
    const footing = frame.footings[index];
    if (Math.hypot(post.x - footing.x, post.z - footing.z) > 1e-9) {
      violations.push(`post-${index} 沒有落在礎石正上方`);
    }
    const footingTop = footing.y + HOUSE.footingHeight / 2;
    if (Math.abs(post.y - frame.postHeight - footingTop) > 1e-9) {
      violations.push(`post-${index} 柱腳與礎石頂面有縫隙`);
    }
    if (frame.wallClearance < TEA_HOUSE_MIN_WALKWAY - 1e-9) {
      violations.push(`post-${index} 與白牆的走道淨距 ${frame.wallClearance.toFixed(2)}m 不足 0.4m`);
    }
  }

  const halfRoof = HOUSE.roofWidth / 2;
  // 屋瓦斜板連同飛簷的實際外徑：斜板沿斜率再往外展 eave，山牆兩端再加 eaveZ。
  const roofSlope = Math.atan2(HOUSE.roofHeight, halfRoof);
  const roofHalfWidth = halfRoof + HOUSE.eave * Math.cos(roofSlope);
  const roofHalfDepth = HOUSE.roofDepth / 2 + HOUSE.eaveZ;
  const roofFrontZ = HOUSE.roofOffsetZ + HOUSE.roofDepth / 2;
  const roofBackZ = HOUSE.roofOffsetZ - HOUSE.roofDepth / 2;
  for (const [index, purlin] of frame.purlins.entries()) {
    const halfLength = purlin.length / 2;
    const localCenterX = purlin.localX;
    const localCenterZ = purlin.localZ;
    const reachX = purlin.axis === 'x' ? Math.abs(localCenterX) + halfLength : Math.abs(localCenterX) + 0.03;
    const reachZMin = purlin.axis === 'x' ? localCenterZ - 0.03 : localCenterZ - halfLength;
    const reachZMax = purlin.axis === 'x' ? localCenterZ + 0.03 : localCenterZ + halfLength;
    if (reachX > halfRoof - 0.02 + 1e-9) {
      violations.push(`purlin-${index} 橫樑長度超出屋簷外徑（${reachX.toFixed(2)}m）`);
    }
    if (reachZMin < roofBackZ - 1e-9 || reachZMax > roofFrontZ + 1e-9) {
      violations.push(`purlin-${index} 橫樑超出屋瓦深度範圍`);
    }
    const underside = frame.roofUndersideAt(reachX);
    if (purlin.y + 0.03 > underside + 1e-9) {
      violations.push(`purlin-${index} 穿出屋瓦斜面`);
    }
  }

  const bodies: Array<[string, PlanRect]> = [['deck', frame.deck], ['roof', frame.roof], ['wall', frame.wall]];
  for (const [label, rect] of bodies) {
    for (const [index, section] of KOKO_GARDEN_WALL.sections.entries()) {
      const wallRect: PlanRect = {
        x: section.x,
        z: section.z,
        halfWidth: section.length / 2,
        halfDepth: KOKO_GARDEN_WALL.thickness / 2,
        yaw: section.yaw,
      };
      if (rectsOverlap(rect, wallRect)) violations.push(`${label} 與築地塀 wall-${index} 穿模`);
    }
  }

  // 屋簷高於池面（roofBase 0.63 > 水面 0.075），只有貼地的緣側與牆體需要排除池水。
  for (const [index, lump] of KOKO_GARDEN_POND.lumps.entries()) {
    if (circleRectOverlap(lump.x, lump.z, lump.radius, frame.deck)) {
      violations.push(`pond-${index} 與緣側木地板重疊`);
    }
    if (circleRectOverlap(lump.x, lump.z, lump.radius, frame.wall)) {
      violations.push(`pond-${index} 與茶室牆體重疊`);
    }
  }
  for (const [index, stone] of KOKO_GARDEN_POND.steppingStones.entries()) {
    if (circleRectOverlap(stone.x, stone.z, 0.23, frame.deck)) {
      violations.push(`stepping-${index} 與緣側木地板重疊`);
    }
  }
  // 弧形切石橋：整座橋（含橋墩）不得壓到緣側或牆體，兩端必須真的跨在水面上。
  const bridge = KOKO_GARDEN_POND.stoneArchBridge;
  const bridgeRect = {
    x: bridge.x,
    z: bridge.z,
    halfWidth: bridge.halfWidth,
    halfDepth: bridge.halfLength,
    yaw: bridge.yaw,
  };
  if (rectsOverlap(bridgeRect, frame.deck)) violations.push('弧形切石橋與緣側木地板重疊');
  if (rectsOverlap(bridgeRect, frame.wall)) violations.push('弧形切石橋與茶室牆體重疊');
  for (const side of [-1, 1]) {
    const endZ = bridge.z + Math.cos(bridge.yaw) * side * bridge.halfLength;
    const endX = bridge.x + Math.sin(bridge.yaw) * side * bridge.halfLength;
    const overWater = KOKO_GARDEN_POND.lumps.some((lump) => Math.hypot(lump.x - endX, lump.z - endZ) < lump.radius);
    if (!overWater) violations.push(`切石橋第 ${side} 端沒有跨在水面上`);
    const pierZ = bridge.z + Math.cos(bridge.yaw) * side * (bridge.halfLength + 0.12);
    const pierX = bridge.x + Math.sin(bridge.yaw) * side * (bridge.halfLength + 0.12);
    if (circleRectOverlap(pierX, pierZ, bridge.halfWidth + 0.06, frame.deck)) {
      violations.push(`切石橋橋墩第 ${side} 端與緣側木地板重疊`);
    }
  }

  return { ok: violations.length === 0, violations };
}

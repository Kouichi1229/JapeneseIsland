/**
 * 御台場沙盒「分區⑤：台場公園（第三台場跡）」的幾何推算（純數學，禁 three／React）。
 *
 * 把 `ODAIBA_PARK_FORT_*` 的尺寸換算成可鋪的石垣分層、碎石環形步道、入口御影石墩、
 * 青銅古砲群、沿海黑松林與守門稽核。3D 幾何（`odaibaParkFort*Parts`）、
 * 走面（`odaibaParkTerrain`）、碰撞（`odaibaParkCollision`）與測試全部讀這一份。
 *
 * 第三台場是實心的六角砲台：外圈斜坡梯形石垣（分層砌石、連續壓頂）、
 * 頂面一圈連續石砌矮胸牆，中央草坡土壘上是綠意草坡、碎石步道與四大史跡。
 */
import {
  ODAIBA_PARK_FORT,
  ODAIBA_PARK_RELICS,
  ODAIBA_PARK_SURFACE,
} from '../../../data/world/odaibaParkLayout';
import {
  ODAIBA_PARK_FORT_BATTERY as BATTERY,
  ODAIBA_PARK_FORT_BOARD as BOARD,
  ODAIBA_PARK_FORT_GATE as GATE,
  ODAIBA_PARK_FORT_PATH as PATH,
  ODAIBA_PARK_FORT_RELIC_GAP as RELIC_GAP,
  ODAIBA_PARK_FORT_TREE_RING as TREE_RING,
  ODAIBA_PARK_FORT_TREES as TREE_CANDIDATES,
  ODAIBA_PARK_FORT_WALL as WALL,
} from '../../../data/world/odaibaParkFortLayout';
import { odaibaParkRelicSignSpecs } from './odaibaParkFortSigns';
import { insideSignView } from './odaibaParkSignView';
import { getOdaibaParkTerrainHeight as getTerrainAt, odaibaParkFortStairAxis, odaibaParkHexRadius } from './odaibaParkTerrain';

export type Rect2 = { id: string; minX: number; maxX: number; minZ: number; maxZ: number };

const rectAt = (id: string, x: number, z: number, width: number, depth: number, pad = 0): Rect2 => ({
  id,
  minX: x - width / 2 - pad,
  maxX: x + width / 2 + pad,
  minZ: z - depth / 2 - pad,
  maxZ: z + depth / 2 + pad,
});

/** 兩個軸向包圍盒的水平最近距離（重疊時為 0）。 */
export function fortRectGap(a: Rect2, b: Rect2): number {
  const dx = Math.max(0, Math.max(a.minX, b.minX) - Math.min(a.maxX, b.maxX));
  const dz = Math.max(0, Math.max(a.minZ, b.minZ) - Math.min(a.maxZ, b.maxZ));
  return Math.hypot(dx, dz);
}

/** 石垣的七層砌石：由下往上收分，上一層的底緣正好坐進下一層的頂緣（零縫隙）。 */
export function odaibaParkFortWallCourses() {
  const { bottomY, topY, bottomRadius, courses, courseBite } = WALL;
  const stepY = (topY - bottomY) / courses;
  const taper = (ODAIBA_PARK_FORT.terraceRadius - bottomRadius) / courses;
  return Array.from({ length: courses }, (_, index) => {
    const baseY = bottomY + stepY * index;
    const courseTopY = baseY + stepY;
    return {
      baseY,
      topY: courseTopY,
      radiusBottom: bottomRadius + taper * index + courseBite,
      radiusTop: bottomRadius + taper * (index + 1) + courseBite,
      color: index % 2 === 0 ? 'stone' : 'stoneLight',
    };
  });
}

/** 高台的碎石環形步道：外圈碎石面與內圈草地的分層高度（不共面）。 */
export function odaibaParkFortPathRings() {
  const top = ODAIBA_PARK_FORT.plateauY;
  return {
    outerRadius: PATH.outerRadius,
    innerRadius: PATH.innerRadius,
    gravelTopY: top + PATH.gravelLift,
    grassTopY: top + PATH.grassLift,
    segments: PATH.segments,
  };
}

/** 入口的兩側對稱低矮御影石墩（站在石階外緣、夾出平緩的石垣夾道）。 */
export function odaibaParkFortGate() {
  const [axisX, axisZ] = odaibaParkFortStairAxis();
  const tangent = [-axisZ, axisX] as const;
  const along = ODAIBA_PARK_FORT.terraceRadius - 0.45;
  const across = ODAIBA_PARK_FORT.stair.width / 2 + 0.62;
  const center = ODAIBA_PARK_FORT.center;
  return {
    along,
    across,
    bollards: [-1, 1].map((side) => ({
      x: center[0] + axisX * along + tangent[0] * across * side,
      z: center[1] + axisZ * along + tangent[1] * across * side,
      y: ODAIBA_PARK_SURFACE.terrace,
      height: GATE.bollardHeight,
      size: GATE.bollardSize,
    })),
    /** 兩側的斜坡矮石牆：沿著石階坡度連續延伸，頂端沒有鋸齒。 */
    cheeks: [-1, 1].map((side) => ({
      from: [
        center[0] + axisX * ODAIBA_PARK_FORT.terraceRadius + tangent[0] * (ODAIBA_PARK_FORT.stair.width / 2 + GATE.cheekThickness / 2) * side,
        center[1] + axisZ * ODAIBA_PARK_FORT.terraceRadius + tangent[1] * (ODAIBA_PARK_FORT.stair.width / 2 + GATE.cheekThickness / 2) * side,
      ] as [number, number],
      to: [
        center[0] + axisX * ODAIBA_PARK_FORT.plateauRadius + tangent[0] * (ODAIBA_PARK_FORT.stair.width / 2 + GATE.cheekThickness / 2) * side,
        center[1] + axisZ * ODAIBA_PARK_FORT.plateauRadius + tangent[1] * (ODAIBA_PARK_FORT.stair.width / 2 + GATE.cheekThickness / 2) * side,
      ] as [number, number],
      fromY: ODAIBA_PARK_SURFACE.terrace,
      toY: ODAIBA_PARK_FORT.plateauY,
      height: GATE.cheekHeight,
      thickness: GATE.cheekThickness,
    })),
  } as const;
}

/** 三門青銅古砲：主砲（`ODAIBA_PARK_RELICS.cannon`）＋左右兩門同型古砲。 */
export function odaibaParkFortBattery() {
  const main = ODAIBA_PARK_RELICS.cannon;
  const platform = rectAt('cannon', main.x, main.z, main.width, main.depth);
  return BATTERY.guns.map((gun, index) => ({
    id: index === 1 ? 'cannon' : `battery${index}`,
    x: gun.x,
    z: gun.z,
    yaw: gun.yaw,
    relic: index === 1,
    platform,
    height: BATTERY.platform.height,
    /** 砲眼胸牆：砲座前方（−Z）一道石砌矮牆，正對海面。 */
    embrasure: {
      x: gun.x - Math.sin(gun.yaw) * (main.depth / 2 + BATTERY.embrasure.offset),
      z: gun.z - Math.cos(gun.yaw) * (main.depth / 2 + BATTERY.embrasure.offset),
      width: BATTERY.embrasure.width,
      height: BATTERY.embrasure.height,
      thickness: BATTERY.embrasure.thickness,
    },
  }));
}

/** 高台上的四處史跡包圍盒（含砲座前緣），兩兩淨距 ≥1.25m。 */
export function odaibaParkFortRelicRects(): Rect2[] {
  return (Object.keys(ODAIBA_PARK_RELICS) as Array<keyof typeof ODAIBA_PARK_RELICS>)
    .map((id) => rectAt(id, ODAIBA_PARK_RELICS[id].x, ODAIBA_PARK_RELICS[id].z,
      ODAIBA_PARK_RELICS[id].width, ODAIBA_PARK_RELICS[id].depth));
}

/**
 * 沿海黑松與常綠樹林：候選座標依遺跡、解說牌視野、碎石步道與石垣淨距逐一解算，
 * 樹幹離遺跡 ≥1.0m、離解說牌正前方扇形的視線一律讓開，站在步道上的樹一律淘汰。
 */
export function odaibaParkFortTrees() {
  const center = ODAIBA_PARK_FORT.center;
  const relics = odaibaParkFortRelicRects();
  const signs = odaibaParkRelicSignSpecs();
  const rings = odaibaParkFortPathRings();
  const [axisX, axisZ] = odaibaParkFortStairAxis();
  const stairAngle = Math.atan2(axisZ, axisX);
  const kept: Array<{ x: number; z: number; height: number; kind: 'pine' | 'evergreen'; baseY: number; onPlateau: boolean }> = [];
  const candidates = [
    ...TREE_CANDIDATES.map(([x, z, height, kind]) => ({ x, z, height, kind })),
    ...odaibaParkFortTreeRingCandidates(),
  ];
  for (const { x, z, height, kind } of candidates) {
    const radius = odaibaParkHexRadius(x, z);
    const onPlateau = radius <= ODAIBA_PARK_FORT.plateauRadius - 0.55;
    // 土壘草坡外圈也可以種（沿海黑松林），但不得壓到石垣壓頂石與入口動線。
    const onSlope = radius > ODAIBA_PARK_FORT.plateauRadius + 0.15 && radius < ODAIBA_PARK_FORT.terraceRadius - 0.45;
    if (!onPlateau && !onSlope) continue;
    // 樹幹不得站在碎石環形步道上（步道內外各留 0.25m）。
    const planar = Math.hypot(x - center[0], z - center[1]);
    if (onPlateau && planar > rings.innerRadius - 0.25 && planar < rings.outerRadius + 0.25) continue;
    // 入口石階與陸橋動線保持淨空。
    const angle = Math.atan2(z - center[1], x - center[0]);
    const delta = Math.abs(Math.atan2(Math.sin(angle - stairAngle), Math.cos(angle - stairAngle)));
    if (delta < Math.asin(Math.min(1, (ODAIBA_PARK_FORT.stair.width / 2 + 1.1) / Math.max(1, planar)))) continue;
    const trunk: Rect2 = rectAt('tree', x, z, 0.24, 0.24);
    if (relics.some((relic) => fortRectGap(trunk, relic) < 1.0)) continue;
    if (signs.some((sign) => insideSignView(sign, x, z))) continue;
    if (signs.some((sign) => Math.hypot(x - sign.x, z - sign.z) < BOARD.postSpan / 2 + 0.7)) continue;
    if (kept.some((tree) => Math.hypot(x - tree.x, z - tree.z) < 1.0)) continue;
    kept.push({
      x,
      z,
      height,
      kind,
      baseY: onPlateau ? ODAIBA_PARK_FORT.plateauY : getTerrainAt(x, z),
      onPlateau,
    });
  }
  return kept;
}

/**
 * 沿海黑松林的環形候選座標：把「六角軸向半徑」換算成該方向的實際歐氏半徑，
 * 因此整圈松林都剛好站在同一圈土壘斜坡上（不會有幾棵掉到石垣外海）。
 */
export function odaibaParkFortTreeRingCandidates() {
  const center = ODAIBA_PARK_FORT.center;
  const axes = [0, 1, 2].map((index) => ODAIBA_PARK_FORT.rotation + Math.PI / 6 + (index * Math.PI) / 3);
  return Array.from({ length: TREE_RING.count }, (_, index) => {
    const angle = TREE_RING.startAngle + (index * Math.PI * 2) / TREE_RING.count;
    const reach = Math.max(...axes.map((axis) => Math.abs(Math.cos(angle - axis))));
    const radius = (TREE_RING.hexRadius * Math.cos(Math.PI / 6)) / reach;
    return {
      x: center[0] + Math.cos(angle) * radius,
      z: center[1] + Math.sin(angle) * radius,
      height: index % 2 === 0 ? TREE_RING.maxHeight : TREE_RING.minHeight,
      kind: (index % 3 === 0 ? 'evergreen' : 'pine') as 'pine' | 'evergreen',
    };
  });
}


/** 台場公園幾何稽核（守門測試要求空陣列）。 */
export function odaibaParkFortAudit(): string[] {
  const problems: string[] = [];
  const center = ODAIBA_PARK_FORT.center;
  // ① 石垣分層：由下往上連續、上一層底緣坐進下一層頂緣。
  const courses = odaibaParkFortWallCourses();
  for (let index = 1; index < courses.length; index += 1) {
    if (Math.abs(courses[index].baseY - courses[index - 1].topY) > 1e-9) problems.push('石垣分層之間有縫隙');
    if (courses[index].radiusBottom > courses[index - 1].radiusTop) problems.push('石垣沒有上窄下寬（不是斜坡梯形護岸）');
  }
  if (Math.abs(courses[courses.length - 1].topY - ODAIBA_PARK_SURFACE.terrace) > 1e-9) problems.push('石垣頂面與石垣平台走面不同高');
  // ② 碎石步道必須落在土壘高台內，而且內外分層不共面。
  const rings = odaibaParkFortPathRings();
  if (rings.outerRadius >= ODAIBA_PARK_FORT.plateauRadius) problems.push('碎石步道超出土壘高台');
  if (rings.gravelTopY - ODAIBA_PARK_FORT.plateauY < 0.015) problems.push('碎石步道與草坡共面（會閃爍）');
  if (rings.grassTopY - rings.gravelTopY < 0.015) problems.push('內圈草地與碎石步道共面（會閃爍）');
  // ③ 四大史跡：全在高台內、兩兩淨距 ≥1.25m、解說牌站在步道內緣。
  const rects = odaibaParkFortRelicRects();
  for (const relic of rects) {
    for (const corner of [[relic.minX, relic.minZ], [relic.maxX, relic.minZ], [relic.minX, relic.maxZ], [relic.maxX, relic.maxZ]]) {
      if (odaibaParkHexRadius(corner[0], corner[1]) > ODAIBA_PARK_FORT.plateauRadius) problems.push(`${relic.id} 超出土壘高台`);
    }
  }
  for (let a = 0; a < rects.length; a += 1) {
    for (let b = a + 1; b < rects.length; b += 1) {
      const gap = fortRectGap(rects[a], rects[b]);
      if (gap < RELIC_GAP) problems.push(`${rects[a].id} 與 ${rects[b].id} 只隔 ${gap.toFixed(2)}m（要求 ≥${RELIC_GAP}m）`);
    }
  }
  const signs = odaibaParkRelicSignSpecs();
  for (const sign of signs) {
    const radius = Math.hypot(sign.x - center[0], sign.z - center[1]);
    if (sign.anchored === 'ring') {
      if (radius > rings.innerRadius + 0.3) problems.push(`${sign.id} 解說牌沒有站在碎石步道內緣`);
      if (radius < rings.innerRadius - 1.4) problems.push(`${sign.id} 解說牌縮進高台中央（看不到遺跡）`);
    } else if (sign.clearance < BOARD.clearance) {
      // 入口型解說牌（火薬庫跡）：站在正面入口旁，離石砌立面仍要留足安全淨距。
      problems.push(`${sign.id} 解說牌貼在建築立面上（淨距 ${sign.clearance.toFixed(2)}m）`);
    }
    if (odaibaParkHexRadius(sign.x, sign.z) > ODAIBA_PARK_FORT.plateauRadius) problems.push(`${sign.id} 解說牌超出土壘高台`);
    if (signs.some((other) => other !== sign && Math.hypot(sign.x - other.x, sign.z - other.z) < 1.6)) problems.push(`${sign.id} 解說牌與其他牌擠在一起`);
  }
  // ④ 入口：兩側對稱御影石墩，不擋住石階動線。
  const gate = odaibaParkFortGate();
  const halfStair = ODAIBA_PARK_FORT.stair.width / 2;
  for (const bollard of gate.bollards) {
    const radius = Math.hypot(bollard.x - center[0], bollard.z - center[1]);
    if (radius > ODAIBA_PARK_FORT.terraceRadius) problems.push('入口石墩掉到石垣外緣');
    if (Math.abs(bollard.x - center[0]) < halfStair + GATE.bollardSize / 2) problems.push('入口石墩擋住石階中央');
  }
  if (Math.abs(gate.bollards[0].height - gate.bollards[1].height) > 1e-9) problems.push('入口石墩左右不對稱');
  // ⑤ 樹林：全部落在高台草坡上，離遺跡與解說牌都有淨距。
  const trees = odaibaParkFortTrees();
  if (trees.length < 8) problems.push(`沿海黑松林太少（只剩 ${trees.length} 棵）`);
  for (const tree of trees) {
    if (odaibaParkHexRadius(tree.x, tree.z) > ODAIBA_PARK_FORT.terraceRadius - 0.4) problems.push('樹木長到石垣外緣');
    if (tree.baseY < ODAIBA_PARK_SURFACE.terrace - 1e-9) problems.push('樹木的樹幹底部低於石垣平台');
    const trunk = rectAt('tree', tree.x, tree.z, 0.24, 0.24);
    if (rects.some((relic) => fortRectGap(trunk, relic) < 1.0)) problems.push('樹木貼在史跡上');
    if (signs.some((sign) => insideSignView(sign, tree.x, tree.z))) problems.push('樹木擋住解說牌視野');
  }
  // ⑥ 砲群：三門古砲都在高台內，砲口朝海（−Z），彼此不重疊。
  for (const gun of odaibaParkFortBattery()) {
    if (odaibaParkHexRadius(gun.x, gun.z) > ODAIBA_PARK_FORT.plateauRadius) problems.push(`${gun.id} 跑到高台外`);
    if (Math.cos(gun.yaw) < 0.85) problems.push(`${gun.id} 砲口沒有朝向海灣`);
  }
  return problems;
}

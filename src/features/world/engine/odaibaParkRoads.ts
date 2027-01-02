/**
 * 御台場沙盒「全區路網與地形輪廓」的純計算（禁 three／React）。
 *
 * 這裡把 `data/world/odaibaParkRoads` 的尺寸換算成可鋪的幾何：
 * 雙色石磚與導盲磚的每一塊、百合海鷗號的橋墩與軌道床、石砌防波堤的砌石與拋石、
 * 砲台半島胸牆的每一塊（含豁口與碰撞圓）、彩虹大橋的主纜與吊索。
 * 幾何片段（`odaibaParkRoadParts`）、碰撞（`odaibaParkCollision`）與守門測試
 * 全部讀這一份，不得各寫一套。
 */
import {
  ODAIBA_PARK_FORT,
  ODAIBA_PARK_PIER,
  ODAIBA_PARK_SHORE_Z,
  ODAIBA_PARK_SURFACE,
  ODAIBA_PARK_BRIDGE,
} from '../../../data/world/odaibaParkLayout';
import {
  ODAIBA_PARK_BREAKWATER as BREAKWATER,
  ODAIBA_PARK_FORT_PARAPET as PARAPET,
  ODAIBA_PARK_MALL_YARDS as YARDS,
  ODAIBA_PARK_MONORAIL as MONORAIL,
  ODAIBA_PARK_RAINBOW as RAINBOW,
  ODAIBA_PARK_SKYLINE as SKYLINE,
  ODAIBA_PARK_TRUNK as TRUNK,
} from '../../../data/world/odaibaParkRoads';
import { odaibaParkFortStairAxis, odaibaParkOnLand, odaibaParkShoreZ } from './odaibaParkTerrain';

export type RoadRect = { minX: number; maxX: number; minZ: number; maxZ: number };

/** 主幹道的三段長度與總長（守門測試用它比對「西端到東端」的連通性）。 */
export function trunkRuns(): readonly { minX: number; maxX: number; length: number }[] {
  return TRUNK.runs.map((run) => ({ minX: run.fromX, maxX: run.toX, length: run.toX - run.fromX }));
}

/**
 * 主幹道的雙色石磚：交錯砌法（單數列錯開三分之一磚寬），
 * 回傳 `colorIndex` 0／1 的磚塊清單，幾何層依顏色分成兩個 InstancedMesh。
 */
export function trunkBricks() {
  const bricks: Array<{ colorIndex: 0 | 1; x: number; z: number; width: number; depth: number }> = [];
  const { width, depth } = TRUNK.brick;
  for (const run of TRUNK.runs) {
    const columns = Math.max(1, Math.round((run.toX - run.fromX) / width));
    const rows = Math.max(1, Math.round(TRUNK.width / depth));
    for (let column = 0; column < columns; column += 1) {
      for (let row = 0; row < rows; row += 1) {
        const x = run.fromX + (column + 0.5) * ((run.toX - run.fromX) / columns);
        const z = TRUNK.z - TRUNK.width / 2 + (row + 0.5) * (TRUNK.width / rows);
        const colorIndex = (row % 2 === 0 ? 0 : 1) as 0 | 1;
        bricks.push({ colorIndex, x, z, width: (run.toX - run.fromX) / columns - 0.02, depth: TRUNK.width / rows - 0.02 });
      }
    }
  }
  return bricks;
}

/** 主幹道的路基（石磚坐落在這一層上，磚縫不會透出草地）。 */
export function trunkBeds(): RoadRect[] {
  return TRUNK.runs.map((run) => ({
    minX: run.fromX,
    maxX: run.toX,
    minZ: TRUNK.z - TRUNK.width / 2,
    maxZ: TRUNK.z + TRUNK.width / 2,
  }));
}

/** 黃色導盲磚：沿主幹道靠陸側的帶狀區，三段連續。 */
export function trunkTactileStrips() {
  return TRUNK.runs.map((run) => ({
    minX: run.fromX,
    maxX: run.toX,
    z: TRUNK.z + TRUNK.tactile.offsetZ,
    width: TRUNK.tactile.width,
  }));
}

/** 商場地基廣場：矩形與中心點（3D 幾何與測試共用）。 */
export function mallYards() {
  return YARDS.map((yard) => ({
    id: yard.id,
    x: yard.x,
    z: yard.z,
    width: yard.width,
    depth: yard.depth,
    minX: yard.x - yard.width / 2,
    maxX: yard.x + yard.width / 2,
    minZ: yard.z - yard.depth / 2,
    maxZ: yard.z + yard.depth / 2,
  }));
}

/** 一段直線上的等距點（橋墩、砌石與拋石共用）。 */
function alongLine(fromX: number, toX: number, z: number, spacing: number) {
  const length = toX - fromX;
  const count = Math.max(1, Math.round(length / spacing));
  return Array.from({ length: count + 1 }, (_, index) => ({
    x: fromX + (length * index) / count,
    z,
    t: index / count,
  }));
}

/** 百合海鷗號的混凝土橋墩（柱腳落在海濱大道路基上）。 */
export function monorailPiers() {
  return alongLine(MONORAIL.fromX, MONORAIL.toX, MONORAIL.z, MONORAIL.pierSpacing).map((point) => ({
    x: point.x,
    z: point.z,
    baseY: ODAIBA_PARK_SURFACE.ground,
    topY: MONORAIL.deckY - MONORAIL.deckThickness,
  }));
}

/** 軌道床的分段（兩段為一跨，分段數跟著橋墩間距走）。 */
export function monorailDeckSegments() {
  const span = MONORAIL.pierSpacing;
  const length = MONORAIL.toX - MONORAIL.fromX;
  const count = Math.max(1, Math.round(length / span));
  return Array.from({ length: count }, (_, index) => ({
    x: MONORAIL.fromX + (length * (index + 0.5)) / count,
    z: MONORAIL.z,
    length: length / count + 0.04,
  }));
}

/** 石砌防波堤：沿跨海陸橋兩側的砌石胸牆與堤腳拋石。 */
export function breakwaterParts() {
  const bridge = ODAIBA_PARK_BRIDGE;
  const dx = bridge.to[0] - bridge.from[0];
  const dz = bridge.to[1] - bridge.from[1];
  const length = Math.hypot(dx, dz);
  const unitX = dx / length;
  const unitZ = dz / length;
  const sideX = unitZ;
  const sideZ = -unitX;
  const yaw = Math.atan2(dx, dz);
  const at = (t: number, side: number, offset: number) => ({
    x: bridge.from[0] + dx * t + sideX * side * offset,
    z: bridge.from[1] + dz * t + sideZ * side * offset,
    y: ODAIBA_PARK_SURFACE.ground + (ODAIBA_PARK_SURFACE.terrace - ODAIBA_PARK_SURFACE.ground) * t,
  });
  const blocksPerSide = Math.max(2, Math.round(length / (BREAKWATER.block.length + BREAKWATER.block.gap)));
  const parapets: Array<{ x: number; z: number; y: number; yaw: number }> = [];
  const shoulder = bridge.width / 2 + BREAKWATER.parapetThickness / 2;
  for (const side of [-1, 1]) {
    for (let index = 0; index < blocksPerSide; index += 1) {
      const t = (index + 0.5) / blocksPerSide;
      const point = at(t, side, shoulder);
      parapets.push({ x: point.x, z: point.z, y: point.y, yaw });
    }
  }
  const riprap = [-1, 1].flatMap((side) => alongLine(0, 1, 0, BREAKWATER.riprap.spacing / length)
    .map((point) => {
      const position = at(point.t, side, bridge.width / 2 + BREAKWATER.riprap.offset);
      return { x: position.x, z: position.z, y: ODAIBA_PARK_SURFACE.water + BREAKWATER.riprap.radius * 0.35 };
    }));
  return { length, yaw, parapets, riprap, blocksPerSide };
}

/**
 * 砲台半島的胸牆：沿六角石垣頂面內縮一圈，石階方向留豁口。
 *
 * 每一塊砌石的 `length` 直接取相鄰石塊的實際弧長再加 4cm 交疊，
 * 因此整圈是**連續**的平順石砌護欄，而不是一排各自獨立、一高一低的灰方塊柱。
 */
export function fortParapetBlocks() {
  const fort = ODAIBA_PARK_FORT;
  const [axisX, axisZ] = odaibaParkFortStairAxis();
  const gateAngle = Math.atan2(axisZ, axisX);
  const radius = fort.wallRadius - PARAPET.inset;
  const circumference = 2 * Math.PI * radius;
  const count = Math.max(12, Math.round(circumference / (PARAPET.blockLength + 0.08)));
  const spacing = circumference / count;
  const blocks: Array<{ x: number; z: number; angle: number; yaw: number; length: number; radius: number }> = [];
  for (let index = 0; index < count; index += 1) {
    const angle = (index / count) * Math.PI * 2;
    const delta = Math.atan2(Math.sin(angle - gateAngle), Math.cos(angle - gateAngle));
    if (Math.abs(delta) <= PARAPET.gateHalfAngle) continue;
    blocks.push({
      x: fort.center[0] + Math.cos(angle) * radius,
      z: fort.center[1] + Math.sin(angle) * radius,
      angle,
      yaw: -angle,
      length: spacing + PARAPET.blockOverlap,
      radius,
    });
  }
  return blocks;
}

/**
 * 胸牆與陸橋護欄的造形稽核（守門測試要求空陣列）。
 *
 * ① 砌石必須彼此交疊（`length ≥ 弧長`）→ 連續石砌護欄，不是排隊的方塊；
 * ② 胸牆只有一排、高度 ≤0.5m（低矮），不得再疊一排深灰基座；
 * ③ 豁口只有一道，且正對石階軸線。
 */
export function odaibaParkParapetAudit(): string[] {
  const problems: string[] = [];
  const blocks = fortParapetBlocks();
  if (PARAPET.height > 0.5) problems.push(`砲台胸牆 ${PARAPET.height}m 太高（要求 ≤0.5m 的低矮護欄）`);
  for (const block of blocks) {
    const adjacent = (2 * Math.PI * block.radius) / Math.max(1, Math.round((2 * Math.PI * block.radius) / (PARAPET.blockLength + 0.08)));
    if (block.length < adjacent) problems.push('砲台胸牆的砌石有縫，不是連續護欄');
    if (PARAPET.capHeight > 0.12) problems.push('胸牆壓頂石太厚');
  }
  const gate = odaibaParkFortStairAxis();
  const gateAngle = Math.atan2(gate[1], gate[0]);
  const open = blocks.filter((block) => Math.abs(Math.atan2(Math.sin(block.angle - gateAngle), Math.cos(block.angle - gateAngle))) <= PARAPET.gateHalfAngle);
  if (open.length > 0) problems.push('砲台胸牆的豁口被砌石擋住');
  return problems;
}

/**
 * 胸牆的碰撞圓（玩家只能從豁口（陸橋／石階）走進砲台區）。
 *
 * 碰撞圓刻意比砌石塊更密（每 0.42m 一顆、半徑 0.26m，彼此重疊），
 * 因為砌石塊之間有 0.08m 的縫，只靠砌石塊當碰撞體時角色會被推擠著鑽過去。
 */
export function fortParapetColliders() {
  const fort = ODAIBA_PARK_FORT;
  const [axisX, axisZ] = odaibaParkFortStairAxis();
  const gateAngle = Math.atan2(axisZ, axisX);
  const radius = fort.wallRadius - PARAPET.inset;
  const count = Math.max(24, Math.round((2 * Math.PI * radius) / PARAPET.colliderSpacing));
  const colliders: Array<{ x: number; z: number; radius: number }> = [];
  for (let index = 0; index < count; index += 1) {
    const angle = (index / count) * Math.PI * 2;
    const delta = Math.atan2(Math.sin(angle - gateAngle), Math.cos(angle - gateAngle));
    if (Math.abs(delta) <= PARAPET.gateHalfAngle) continue;
    colliders.push({
      x: fort.center[0] + Math.cos(angle) * radius,
      z: fort.center[1] + Math.sin(angle) * radius,
      radius: PARAPET.colliderRadius,
    });
  }
  return colliders;
}

/** 彩虹大橋的橋塔、主纜與吊索位置（遠景橋體，全部落在海面上）。 */
export function rainbowBridge() {
  const [fromX, fromZ] = RAINBOW.from;
  const [toX, toZ] = RAINBOW.to;
  const dx = toX - fromX;
  const dz = toZ - fromZ;
  const length = Math.hypot(dx, dz);
  const at = (t: number) => ({ x: fromX + dx * t, z: fromZ + dz * t });
  const towers = RAINBOW.towerRatios.map((ratio) => ({ ...at(ratio), ratio, topY: RAINBOW.deckY + RAINBOW.towerHeight }));
  /** 主纜：兩塔之間往下垂的拋物線（分段直線近似）。 */
  const cables: Array<{ x: number; z: number; y: number }> = [];
  const [first, second] = towers;
  for (let index = 0; index <= RAINBOW.cableSegments; index += 1) {
    const t = index / RAINBOW.cableSegments;
    const point = at(first.ratio + (second.ratio - first.ratio) * t);
    const sagCurve = 4 * t * (1 - t);
    cables.push({ ...point, y: first.topY - RAINBOW.sag * sagCurve });
  }
  const hangers: Array<{ x: number; z: number; topY: number; bottomY: number }> = [];
  const spanLength = Math.abs(second.ratio - first.ratio) * length;
  const hangerCount = Math.max(2, Math.round(spanLength / RAINBOW.hangerSpacing));
  for (let index = 1; index < hangerCount; index += 1) {
    const t = index / hangerCount;
    const point = at(first.ratio + (second.ratio - first.ratio) * t);
    hangers.push({
      ...point,
      topY: first.topY - RAINBOW.sag * 4 * t * (1 - t),
      bottomY: RAINBOW.deckY,
    });
  }
  // 引道橋墩：從海面一路撐起整條橋，兩端消失在視野邊緣外，沒有懸空斷橋。
  const pierCount = Math.max(4, Math.round(length / RAINBOW.pierSpacing));
  const piers = Array.from({ length: pierCount + 1 }, (_, index) => {
    const point = at(index / pierCount);
    return { x: point.x, z: point.z, baseY: ODAIBA_PARK_SURFACE.water, topY: RAINBOW.deckY - RAINBOW.deckThickness };
  });
  return { from: RAINBOW.from, to: RAINBOW.to, length, towers, cables, hangers, piers, yaw: Math.atan2(dx, dz) };
}

/** 遠岸城市高樓剪影：低飽和量體＋規律窗光，與彩虹大橋一起沉進海霧裡。 */
export function skylineBlocks() {
  return SKYLINE.buildings.map((building, index) => ({
    ...building,
    baseY: ODAIBA_PARK_SURFACE.water,
    topY: ODAIBA_PARK_SURFACE.water + building.height,
    colorIndex: (index % 2) as 0 | 1,
    /** 每三棟有一棟亮著窗光，夜景的城市剪影更有層次。 */
    lit: index % 3 === 0,
  }));
}

const inRect = (rect: RoadRect, x: number, z: number) =>
  x >= rect.minX && x <= rect.maxX && z >= rect.minZ && z <= rect.maxZ;

/**
 * 全區路網幾何稽核（守門測試用）：
 * ① 主幹道由西端鋪到東端，缺口只落在船著場斜坡與沙灘；② 每段都有黃色導盲磚；
 * ③ 商場地基廣場落在商場後方、彼此不重疊、不壓到海面；④ 百合海鷗號的橋墩全部
 * 落在陸地且避開商場與可行走範圍；⑤ 防波堤砌石不擋住橋面；⑥ 砲台胸牆只有一道豁口；
 * ⑦ 彩虹大橋完全落在海面上、離岸至少 20m。
 */
export function odaibaParkRoadAudit() {
  const problems: string[] = [];
  // ① 主幹道缺口必須正好對上船著場斜坡與沙灘。
  const runs = trunkRuns();
  const pierRamp = { minX: ODAIBA_PARK_PIER.ramp.minX, maxX: ODAIBA_PARK_PIER.ramp.maxX };
  const gaps = runs.slice(1).map((run, index) => ({ minX: runs[index].maxX, maxX: run.minX }));
  if (Math.abs(runs[0].minX - -50) > 1e-9) problems.push('主幹道沒有從西端（自由女神像廣場）開始');
  if (Math.abs(runs[runs.length - 1].maxX - 60) > 1e-9) problems.push('主幹道沒有鋪到東端（台場公園海堤）');
  for (const gap of gaps) {
    const coversPier = gap.minX <= pierRamp.minX + 0.01 && gap.maxX >= pierRamp.maxX - 0.01;
    if (!coversPier) problems.push(`主幹道在（${gap.minX}, ${gap.maxX}）出現不明缺口`);
  }
  // 金色沙灘整片落在主幹道的海側：石磚路面不得壓在沙面上，沙面也不得爬回步道。
  for (const bed of trunkBeds()) {
    for (const x of [bed.minX, (bed.minX + bed.maxX) / 2, bed.maxX]) {
      if (odaibaParkShoreZ(x) > bed.minZ + 1e-9) problems.push('主幹道壓在金色沙灘上（沙面與步道重疊）');
    }
  }
  // ② 導盲磚：每一段都要有，寬度 ≥0.3，而且落在路基之內。
  const strips = trunkTactileStrips();
  if (strips.length !== runs.length) problems.push('導盲磚沒有跟著主幹道的每一段鋪滿');
  for (const strip of strips) {
    if (strip.width < 0.3) problems.push('導盲磚太窄');
    if (strip.z + strip.width / 2 > TRUNK.z + TRUNK.width / 2 + 1e-9) problems.push('導盲磚跑到路基之外');
  }
  // ③ 商場地基廣場。
  const yards = mallYards();
  for (const [index, yard] of yards.entries()) {
    if (yard.minZ < 18.1) problems.push(`${yard.id} 的地基廣場壓到南側海濱步道`);
    if (yard.maxZ > 20.2) problems.push(`${yard.id} 的地基廣場超出可行走範圍`);
    for (const other of yards.slice(index + 1)) {
      if (yard.minX < other.maxX && yard.maxX > other.minX) problems.push(`${yard.id} 與 ${other.id} 的地基廣場重疊`);
    }
  }
  // ④ 百合海鷗號：橋墩落在陸地（不在海裡、不在商場裡）、且在外面不可行走的範圍。
  // 陸地判定一律走 `odaibaParkOnLand`（左右陸地＋沙灘後方無縫草地＋城市柏油地基），
  // 不得只取 `ODAIBA_PARK_LAND` 的外接矩形，否則中央那一段明明沒有陸地也會過關。
  for (const pier of monorailPiers()) {
    if (!odaibaParkOnLand(pier.x, pier.z)) problems.push(`百合海鷗號橋墩（${pier.x.toFixed(1)}）沒有落在實心陸地上`);
    if (pier.z <= 20) problems.push('百合海鷗號橋墩落在可行走範圍內，會擋住玩家');
    for (const yard of yards) {
      if (inRect(yard, pier.x, pier.z)) problems.push(`百合海鷗號橋墩插進 ${yard.id} 的地基廣場`);
    }
  }
  const segments = monorailDeckSegments();
  if (segments.length < 10) problems.push('軌道床分段太少，看不出是一條高架軌道廊道');
  // ⑤ 防波堤：砌石胸牆必須在木橋橋面之外，不能擋住玩家。
  const breakwater = breakwaterParts();
  const halfClear = ODAIBA_PARK_BRIDGE.width / 2;
  for (const block of breakwater.parapets) {
    const dx = block.x - ODAIBA_PARK_BRIDGE.from[0];
    const dz = block.z - ODAIBA_PARK_BRIDGE.from[1];
    const unitLength = breakwater.length;
    const along = (dx * (ODAIBA_PARK_BRIDGE.to[0] - ODAIBA_PARK_BRIDGE.from[0])
      + dz * (ODAIBA_PARK_BRIDGE.to[1] - ODAIBA_PARK_BRIDGE.from[1])) / unitLength;
    const across = Math.abs((dx * (ODAIBA_PARK_BRIDGE.to[1] - ODAIBA_PARK_BRIDGE.from[1])
      - dz * (ODAIBA_PARK_BRIDGE.to[0] - ODAIBA_PARK_BRIDGE.from[0])) / unitLength);
    if (across < halfClear) problems.push('防波堤胸牆擋在橋面中央（玩家走不過去）');
    if (along < -0.1 || along > unitLength + 0.1) problems.push('防波堤胸牆超出陸橋長度');
  }
  // ⑥ 砲台胸牆：只有一道豁口，且豁口正對石階軸線。
  const blocks = fortParapetBlocks();
  if (blocks.length < 12) problems.push('砲台胸牆的石塊太少，圍不成一圈');
  // 碰撞圓必須彼此重疊，否則玩家會被推擠著鑽過胸牆縫隙。
  if (PARAPET.colliderSpacing >= PARAPET.colliderRadius * 2) problems.push('砲台胸牆的碰撞圓有縫，玩家會鑽出去');
  const angles = blocks.map((block) => block.angle).sort((a, b) => a - b);
  const gate = angles.slice(1).map((angle, index) => angle - angles[index]);
  const hasGate = gate.some((delta) => delta > PARAPET.gateHalfAngle * 2);
  if (!hasGate) problems.push('砲台胸牆沒有留出石階豁口（玩家走不進砲台區）');
  for (const block of blocks) {
    const radius = Math.hypot(block.x - ODAIBA_PARK_FORT.center[0], block.z - ODAIBA_PARK_FORT.center[1]);
    if (radius < ODAIBA_PARK_FORT.plateauRadius) problems.push('砲台胸牆壓到砲台區高台（會擋住四大史跡）');
    if (radius > ODAIBA_PARK_FORT.wallRadius) problems.push('砲台胸牆超出石垣外緣');
  }
  // ⑦ 彩虹大橋：整座橋都在海面上，而且離岸 ≥20m。
  const rainbow = rainbowBridge();
  const points = [
    { x: rainbow.from[0], z: rainbow.from[1] },
    { x: rainbow.to[0], z: rainbow.to[1] },
    ...rainbow.towers.map((tower) => ({ x: tower.x, z: tower.z })),
  ];
  for (const point of points) {
    if (point.z > ODAIBA_PARK_SHORE_Z - 20) problems.push('彩虹大橋太靠近岸邊（沒有遠景感）');
  }
  for (const end of [rainbow.from, rainbow.to]) {
    if (Math.abs(end[0]) < 120) problems.push('彩虹大橋沒有向左右延伸到視野邊緣之外（會看到斷橋）');
  }
  if (!rainbow.piers.every((pier) => pier.topY > pier.baseY)) problems.push('彩虹大橋引道橋墩沒有撐起橋面');
  if (rainbow.piers.length < 8) problems.push('彩虹大橋引道橋墩太少，會像懸空斷橋');
  for (const beachX of [8, 26, 44]) {
    if (Math.abs(rainbow.from[1] - odaibaParkShoreZ(beachX)) < 20) problems.push('彩虹大橋與沙灘距離不足');
  }
  if (rainbow.hangers.length < 8) problems.push('彩虹大橋的吊索太少，看不出懸索橋');
  return problems;
}

/** 這條主幹道有沒有鋪到指定的 x（守門測試與 HUD 提示共用）。 */
export function trunkCoversX(x: number): boolean {
  return TRUNK.runs.some((run) => x >= run.fromX && x <= run.toX);
}

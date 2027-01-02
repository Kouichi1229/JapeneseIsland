/**
 * 御台場沙盒「全區路網與地形輪廓」的純數學 + 幾何守門測試。
 *
 * 1. 雙色石磚海濱主幹道由西端鋪到東端（缺口只落在船著場斜坡與沙灘），每段都有導盲磚。
 * 2. ゆりかもめ高架軌道廊道落在商場後方的外環道路上，橋墩全部落地、不在可行走範圍。
 * 3. 商場地基廣場落在商場後方、彼此不重疊。
 * 4. 石砌防波堤包住跨海陸橋，胸牆不擋住橋面。
 * 5. 砲台半島後緣胸牆只有一道豁口，玩家最遠只能走到砲台區。
 * 6. 彩虹大橋遠景完全落在西北海面上。
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import * as THREE from 'three';
import {
  ODAIBA_PARK_AQUA_CITY,
  ODAIBA_PARK_BEACH,
  ODAIBA_PARK_BOUNDS,
  ODAIBA_PARK_BRIDGE,
  ODAIBA_PARK_DECKS,
  ODAIBA_PARK_FORT,
  ODAIBA_PARK_PIER,
  ODAIBA_PARK_SURFACE,
} from '@/data/world/odaibaParkLayout';
import {
  ODAIBA_PARK_BREAKWATER as BREAKWATER,
  ODAIBA_PARK_FORT_PARAPET as PARAPET,
  ODAIBA_PARK_MALL_YARDS as YARDS,
  ODAIBA_PARK_MONORAIL as MONORAIL,
  ODAIBA_PARK_RAINBOW as RAINBOW,
  ODAIBA_PARK_TRUNK as TRUNK,
} from '@/data/world/odaibaParkRoads';
import { poseMatrix, type PartGroup } from '@/features/world/engine/districtParts';
import { odaibaParkRoadParts } from '@/features/world/engine/odaibaParkRoadParts';
import { odaibaParkBayParts } from '@/features/world/engine/odaibaParkBayParts';
import {
  breakwaterParts,
  fortParapetBlocks,
  fortParapetColliders,
  mallYards,
  monorailDeckSegments,
  monorailEnvelope,
  monorailPiers,
  odaibaParkMonorailClearance,
  odaibaParkRoadAudit,
  ringRoadLane,
  rainbowBridge,
  trunkBeds,
  trunkBricks,
  trunkCoversX,
  trunkRuns,
  trunkTactileStrips,
} from '@/features/world/engine/odaibaParkRoads';
import { odaibaParkObstacles, resolveOdaibaParkPosition } from '@/features/world/engine/odaibaParkCollision';
import {
  getOdaibaParkTerrainHeight,
  odaibaParkBeachHeight,
  odaibaParkHexRadius,
  odaibaParkShoreZ,
  isOdaibaParkWater,
} from '@/features/world/engine/odaibaParkTerrain';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const lines = (path: string) => read(path).replace(/\n$/, '').split('\n').length;

const geometries = new Map<string, THREE.BufferGeometry>();
function geometryFor(key: string): THREE.BufferGeometry | null {
  const cached = geometries.get(key);
  if (cached) return cached;
  const [type, ...raw] = key.split('|');
  const args = raw.map(Number);
  let geometry: THREE.BufferGeometry;
  switch (type) {
    case 'box': geometry = new THREE.BoxGeometry(args[0], args[1], args[2]); break;
    case 'cylinder': geometry = new THREE.CylinderGeometry(args[0], args[1], args[2], args[3]); break;
    case 'dodecahedron': geometry = new THREE.DodecahedronGeometry(args[0], args[1] ?? 0); break;
    default: return null;
  }
  geometry.computeBoundingBox();
  geometries.set(key, geometry);
  return geometry;
}

function worldBoxes(parts: readonly PartGroup[]) {
  const boxes: Array<{ color: string; geometry: string; box: THREE.Box3 }> = [];
  for (const group of parts) {
    const geometry = geometryFor(group.geometry);
    if (!geometry) continue;
    for (const pose of group.poses) {
      const matrix = new THREE.Matrix4().fromArray([...(pose.matrix ?? poseMatrix(pose))]);
      const box = geometry.clone().applyMatrix4(matrix).boundingBox;
      if (box) boxes.push({ color: group.material.color, geometry: group.geometry, box });
    }
  }
  return boxes;
}

/** 沿一個方向連續走 40 步（每步 45cm），回傳終點與所在半島半徑。 */
function march(from: readonly [number, number], to: readonly [number, number], steps = 40) {
  let previous = from;
  let y = getOdaibaParkTerrainHeight(previous[0], previous[1]);
  const dx = to[0] - from[0];
  const dz = to[1] - from[1];
  const length = Math.hypot(dx, dz);
  for (let index = 0; index < steps; index += 1) {
    previous = resolveOdaibaParkPosition(previous[0] + (dx / length) * 0.45, previous[1] + (dz / length) * 0.45, previous, y);
    y = getOdaibaParkTerrainHeight(previous[0], previous[1]);
  }
  return { x: previous[0], z: previous[1], y, radius: odaibaParkHexRadius(previous[0], previous[1]) };
}

describe('御台場沙盒：全區路網與地形輪廓', () => {
  it('路網幾何稽核全數通過', () => {
    assert.deepEqual(odaibaParkRoadAudit(), []);
  });

  it('雙色石磚海濱主幹道由西端鋪到東端，缺口只落在船著場斜坡', () => {
    const runs = trunkRuns();
    assert.ok(runs.length >= 2, '主幹道分段不足');
    assert.equal(runs[0].minX, -50, '主幹道沒有從西端自由女神像廣場開始');
    assert.equal(runs[runs.length - 1].maxX, 60, '主幹道沒有鋪到東端台場公園海堤');
    // 唯一的缺口正好是船著場斜坡：金色沙灘整片落在主幹道的海側，不必再開第二道缺口。
    const gaps = runs.slice(1).map((run, index) => ({ minX: runs[index].maxX, maxX: run.minX }));
    assert.ok(gaps.length >= 1, '主幹道缺少船著場斜坡的缺口');
    for (const gap of gaps) {
      const pierGap = gap.minX <= ODAIBA_PARK_PIER.ramp.minX + 0.01 && gap.maxX >= ODAIBA_PARK_PIER.ramp.maxX - 0.01;
      assert.ok(pierGap, `主幹道出現不明缺口（${gap.minX}, ${gap.maxX}）`);
    }
    assert.equal(trunkCoversX(-45), true);
    assert.equal(trunkCoversX(0), true);
    assert.equal(trunkCoversX(26), true);
    assert.equal(trunkCoversX(50), true);
    // 沙面永遠在主幹道的海側（z 更小），石磚路面不會壓在沙灘上。
    for (const x of [ODAIBA_PARK_BEACH.minX, -20, 0, 26, ODAIBA_PARK_BEACH.maxX]) {
      assert.ok(odaibaParkShoreZ(x) <= TRUNK.z - TRUNK.width / 2, `主幹道在 x=${x} 壓到沙灘`);
    }
    // 雙色石磚：兩種顏色、磚塊坐落在路基上、路基之外沒有磚。
    const bricks = trunkBricks();
    assert.ok(bricks.length > 500, `石磚數量不足（${bricks.length}）`);
    assert.deepEqual([...new Set(bricks.map((brick) => brick.colorIndex))].sort(), [0, 1], '主幹道不是雙色石磚');
    const beds = trunkBeds();
    for (const brick of bricks) {
      assert.ok(beds.some((bed) => brick.x >= bed.minX && brick.x <= bed.maxX
        && brick.z >= bed.minZ && brick.z <= bed.maxZ), `石磚（${brick.x}, ${brick.z}）掉到路基之外`);
    }
    // 黃色導盲磚：每一段都有、寬度 ≥0.3、落在靠陸側的步道範圍內。
    const strips = trunkTactileStrips();
    assert.equal(strips.length, runs.length, '導盲磚沒有跟著主幹道鋪滿');
    for (const strip of strips) {
      assert.ok(strip.width >= 0.3, '導盲磚太窄');
      assert.ok(strip.z <= TRUNK.z + TRUNK.width / 2, '導盲磚跑到路基之外');
    }
  });

  it('商場地基廣場落在 AQUA CITY／DECKS 後方，彼此不重疊也不壓到海', () => {
    const yards = mallYards();
    assert.equal(yards.length, 2);
    for (const yard of yards) {
      const mall = yard.id === 'aquaCity' ? ODAIBA_PARK_AQUA_CITY : ODAIBA_PARK_DECKS;
      assert.ok(yard.width >= mall.width - 1, `${yard.id} 的地基廣場比商場還窄`);
      assert.ok(Math.abs(yard.x - mall.x) < 1e-9, `${yard.id} 的地基廣場沒有對齊商場`);
      assert.ok(yard.maxZ >= mall.z + mall.depth / 2 + 0.3, `${yard.id} 的地基廣場沒有延伸到商場後方`);
      assert.ok(yard.minZ >= 18.1 - 1e-9, `${yard.id} 的地基廣場壓到南側海濱步道`);
      assert.equal(isOdaibaParkWater(yard.x, yard.z), false, `${yard.id} 的地基廣場落在海面上`);
      assert.ok(yard.maxZ <= ODAIBA_PARK_BOUNDS.maxZ, `${yard.id} 的地基廣場超出可行走範圍`);
    }
    assert.ok(yards[0].maxX < yards[1].minX, '兩座商場的地基廣場重疊');
    assert.deepEqual(yards.map((yard) => yard.id), YARDS.map((yard) => yard.id));
  });

  it('ゆりかもめ高架軌道廊道：橋墩落地、軌道床連續、整條在可行走範圍之外', () => {
    const piers = monorailPiers();
    assert.ok(piers.length >= 12, `百合海鷗號橋墩不足（${piers.length}）`);
    for (const pier of piers) {
      assert.ok(Math.abs(pier.baseY - ODAIBA_PARK_SURFACE.ground) < 1e-9, '橋墩沒有踩在路基上');
      assert.ok(pier.topY < MONORAIL.deckY, '橋墩穿出軌道床');
      assert.ok(pier.z > ODAIBA_PARK_BOUNDS.maxZ, '橋墩落在可行走範圍內，會擋住玩家');
      assert.equal(isOdaibaParkWater(pier.x, pier.z), false, '橋墩插進海裡');
      assert.equal(getOdaibaParkTerrainHeight(pier.x, pier.z), ODAIBA_PARK_SURFACE.ground, '橋墩沒有落在平地上');
      // 橋墩整根坐在綠化隔離帶上（柱腳不壓到外環車道、也不跑到草帶外面）。
      assert.ok(pier.z - MONORAIL.pierRadius >= MONORAIL.verge.minZ - 1e-9, '橋墩柱腳超出綠化隔離帶（靠車道側）');
      assert.ok(pier.z + MONORAIL.pierRadius <= MONORAIL.verge.maxZ + 1e-9, '橋墩柱腳超出綠化隔離帶（外側）');
    }
    const segments = monorailDeckSegments();
    assert.ok(segments.length >= 10, '軌道床分段太少');
    const covered = segments.reduce((sum, segment) => sum + segment.length, 0);
    assert.ok(covered >= MONORAIL.toX - MONORAIL.fromX - 1, '軌道床沒有鋪滿整條廊道');
    assert.ok(MONORAIL.railGauge > 0.9, '兩條鋼軌的軌距太窄');
  });

  it('高架軌道整條退到外環道路外緣綠帶：與兩棟商場外牆（含雨庇）≥2.0m 零穿模、橋柱不插車道', () => {
    const corridor = monorailEnvelope();
    // 廊道整個落在綠化隔離帶內。
    assert.ok(corridor.minZ >= MONORAIL.verge.minZ - 1e-9, '軌道床靠車道側超出綠化隔離帶');
    assert.ok(corridor.maxZ <= MONORAIL.verge.maxZ + 1e-9, '軌道床外側超出綠化隔離帶');
    // 廊道與外環車道帶零交集（橋柱不會插在車道正中央）。
    const lane = ringRoadLane();
    assert.ok(corridor.minZ >= lane.maxZ || corridor.maxZ <= lane.minZ, '高架軌道壓在外環車道上');
    // 與兩棟商場（含屋簷 0.24m 外凸）的安全淨距 ≥2.0m。
    const clearances = odaibaParkMonorailClearance();
    assert.equal(clearances.length, 2);
    for (const entry of clearances) {
      assert.ok(entry.gap >= MONORAIL.clearance, `${entry.id} 與高架軌道淨距只有 ${entry.gap.toFixed(2)}m`);
    }
    // 幾何層：軌道床的長軸沿 X（不再是橫向一片片薄板）。
    const decks = odaibaParkRoadParts()
      .filter((group) => group.material.color === MONORAIL.colors.bed)
      .flatMap((group) => group.poses);
    assert.ok(decks.length >= 10, '軌道床沒有進到幾何層');
    for (const pose of decks) {
      const scale = pose.scale as readonly number[];
      assert.ok(scale[0] > scale[2] * 2, '軌道床的長軸不在廊道方向（會變成橫向薄板）');
    }
    // 幾何層：綠化隔離帶真的鋪了一條草帶。
    const verge = odaibaParkRoadParts().filter((group) => group.material.color === MONORAIL.colors.verge);
    assert.equal(verge.length, 1, '高架軌道底下沒有綠化隔離帶');
    const vergeBox = verge[0].poses[0];
    assert.ok((vergeBox.position as readonly number[])[1] < MONORAIL.verge.topY, '綠化隔離帶沒有貼在地面上');
  });

  it('石砌防波堤陸橋：胸牆在橋面兩側、拋石沉在水裡、不擋住玩家', () => {
    const breakwater = breakwaterParts();
    assert.ok(breakwater.parapets.length >= 16, '防波堤砌石太少');
    assert.ok(breakwater.riprap.length >= 10, '堤腳沒有拋石');
    const dx = ODAIBA_PARK_BRIDGE.to[0] - ODAIBA_PARK_BRIDGE.from[0];
    const dz = ODAIBA_PARK_BRIDGE.to[1] - ODAIBA_PARK_BRIDGE.from[1];
    const length = Math.hypot(dx, dz);
    for (const block of breakwater.parapets) {
      const px = block.x - ODAIBA_PARK_BRIDGE.from[0];
      const pz = block.z - ODAIBA_PARK_BRIDGE.from[1];
      const across = Math.abs((px * dz - pz * dx) / length);
      assert.ok(across >= ODAIBA_PARK_BRIDGE.width / 2, '防波堤胸牆擋在橋面中央');
      assert.ok(across <= ODAIBA_PARK_BRIDGE.width / 2 + 0.6, '防波堤胸牆離橋面太遠，變成兩道獨立石牆');
    }
    for (const stone of breakwater.riprap) {
      assert.ok(stone.y < ODAIBA_PARK_SURFACE.water + 0.3, '拋石浮在水面之上（會像漂浮的石頭）');
    }
  });

  it('砲台半島後緣胸牆只有一道豁口：玩家最遠只能走到砲台區', () => {
    const blocks = fortParapetBlocks();
    assert.ok(blocks.length >= 40, '胸牆石塊不足，圍不成一圈');
    for (const block of blocks) {
      const radius = Math.hypot(block.x - ODAIBA_PARK_FORT.center[0], block.z - ODAIBA_PARK_FORT.center[1]);
      assert.ok(radius > ODAIBA_PARK_FORT.plateauRadius, '胸牆壓在砲台高台上');
      assert.ok(radius <= ODAIBA_PARK_FORT.wallRadius, '胸牆超出石垣外緣');
    }
    assert.ok(fortParapetColliders().length >= 100, '胸牆碰撞圓不足');
    // 六個方向一路往外走，全部都會被胸牆擋在砲台區內（走不到外海側的石垣邊緣）。
    for (const angle of [0, Math.PI / 3, (2 * Math.PI) / 3, Math.PI, -Math.PI / 3, (-2 * Math.PI) / 3]) {
      const start: readonly [number, number] = [
        ODAIBA_PARK_FORT.center[0] + Math.cos(angle) * 6,
        ODAIBA_PARK_FORT.center[1] + Math.sin(angle) * 6,
      ];
      const target: readonly [number, number] = [
        ODAIBA_PARK_FORT.center[0] + Math.cos(angle) * 30,
        ODAIBA_PARK_FORT.center[1] + Math.sin(angle) * 30,
      ];
      const end = march(start, target);
      assert.ok(end.radius <= ODAIBA_PARK_FORT.wallRadius - PARAPET.inset, `玩家穿過胸牆走到石垣邊緣（半徑 ${end.radius.toFixed(2)}）`);
      assert.equal(isOdaibaParkWater(end.x, end.z), false, '玩家被推到海裡');
    }
    // 從跨海陸橋走進來仍然一路通到砲台高台（豁口正對石階軸線）。
    const throughGate = march(
      [ODAIBA_PARK_BRIDGE.to[0], ODAIBA_PARK_BRIDGE.to[1]],
      [ODAIBA_PARK_FORT.center[0], ODAIBA_PARK_FORT.center[1]],
    );
    assert.ok(throughGate.radius < ODAIBA_PARK_FORT.plateauRadius, '豁口不通，玩家走不進砲台區');
    assert.equal(throughGate.y, ODAIBA_PARK_SURFACE.plateau, '玩家沒有走上砲台高台');
    assert.ok(odaibaParkObstacles().some((obstacle) => obstacle.kind === 'circle'
      && Math.hypot(obstacle.x - ODAIBA_PARK_FORT.center[0], obstacle.z - ODAIBA_PARK_FORT.center[1]) > ODAIBA_PARK_FORT.plateauRadius
      && Math.hypot(obstacle.x - ODAIBA_PARK_FORT.center[0], obstacle.z - ODAIBA_PARK_FORT.center[1]) <= ODAIBA_PARK_FORT.wallRadius + 0.1),
    '胸牆沒有註冊進碰撞表');
  });

  it('彩虹大橋遠景完全落在西北側海面上，橋塔與吊索齊備', () => {
    const bridge = rainbowBridge();
    assert.ok(bridge.length > 50, '彩虹大橋太短，看不出是一座跨海大橋');
    assert.equal(bridge.towers.length, 2, '彩虹大橋要有兩座橋塔');
    assert.ok(bridge.hangers.length >= 8, '吊索太少');
    for (const tower of bridge.towers) {
      assert.ok(tower.topY > RAINBOW.deckY + RAINBOW.towerHeight - 0.1, '橋塔沒有高過橋面');
      assert.equal(isOdaibaParkWater(tower.x, tower.z), true, '橋塔沒有立在海面上');
    }
    // 主纜由塔頂下垂，跨中央最低（懸索橋而不是平拉的鋼索）。
    const ys = bridge.cables.map((point) => point.y);
    const middle = ys[Math.floor(ys.length / 2)];
    assert.ok(middle < ys[0] - 1, '主纜沒有下垂');
    assert.ok(Math.abs(ys[0] - bridge.towers[0].topY) < 1e-9 && Math.abs(ys[ys.length - 1] - bridge.towers[1].topY) < 1e-9, '主纜沒有掛在塔頂');
    for (const point of [bridge.from, bridge.to]) {
      assert.ok(point[1] < odaibaParkShoreZ(26) - 20, '彩虹大橋太靠近沙灘');
    }
    // 遠景橋體不得擋住玩家的可行走範圍。
    assert.ok(Math.min(bridge.from[1], bridge.to[1]) < ODAIBA_PARK_BOUNDS.minZ, '彩虹大橋落在沙盒內部');
  });

  it('弧形金沙灘緊貼岸線：沙面不外浮到海面上', () => {
    const step = (ODAIBA_PARK_BEACH.maxX - ODAIBA_PARK_BEACH.minX) / ODAIBA_PARK_BEACH.segments;
    for (let index = 0; index < ODAIBA_PARK_BEACH.segments; index += 1) {
      const x0 = ODAIBA_PARK_BEACH.minX + index * step;
      const x1 = x0 + step;
      const middle = (x0 + x1) / 2;
      const shore = odaibaParkShoreZ(middle);
      const sandEdge = (odaibaParkShoreZ(x0) + odaibaParkShoreZ(x1)) / 2;
      assert.ok(Math.abs(sandEdge - shore) < 0.5, `沙灘段（${middle.toFixed(1)}）沒有貼著岸線（差 ${Math.abs(sandEdge - shore).toFixed(2)}m）`);
      assert.equal(isOdaibaParkWater(middle, shore + 0.4), false, '沙灘內側落在海面上');
      // 船著場碼頭那一小段本來就伸進海裡，水陸判定由碼頭負責，跳過不檢查。
      if (middle < ODAIBA_PARK_PIER.minX - 0.1 || middle > ODAIBA_PARK_PIER.maxX + 0.1) {
        assert.equal(isOdaibaParkWater(middle, shore - 0.4), true, '沙灘外側沒有接上海面（沙子浮在陸地上）');
      }
      assert.ok(Math.abs((odaibaParkBeachHeight(middle, shore) ?? Number.NaN) - ODAIBA_PARK_SURFACE.beach) < 1e-9, '沙灘水際線高度沒有註冊');
      const inner = odaibaParkBeachHeight(middle, Math.min(ODAIBA_PARK_BEACH.inlandZ, sandEdge + 1));
      assert.ok(inner !== null && inner > ODAIBA_PARK_SURFACE.beach && inner <= ODAIBA_PARK_SURFACE.ground, '沙灘沒有從水際線平緩爬回大道');
      // 沙面的內陸側一律貼齊海濱大道的下緣（不壓到石磚路面）。
      assert.equal(odaibaParkBeachHeight(middle, ODAIBA_PARK_BEACH.inlandZ), ODAIBA_PARK_SURFACE.ground, '沙面沒有爬回步道高度');
    }
  });

  it('玩家可以從海濱大道自由走下金色沙灘，只有水際線的隱形邊界擋住落水', () => {
    const x = 34;
    const shore = odaibaParkShoreZ(x);
    const start = [x, ODAIBA_PARK_BEACH.inlandZ - 0.6] as const;
    const end = [x, shore + 0.4] as const;
    let previous: readonly [number, number] = start;
    let y = getOdaibaParkTerrainHeight(previous[0], previous[1]);
    const steps = Math.ceil(Math.hypot(end[0] - start[0], end[1] - start[1]) / 0.05);
    for (let index = 1; index <= steps; index += 1) {
      const t = index / steps;
      previous = resolveOdaibaParkPosition(
        start[0] + (end[0] - start[0]) * t,
        start[1] + (end[1] - start[1]) * t,
        previous,
        y,
      );
      y = getOdaibaParkTerrainHeight(previous[0], previous[1], y);
    }
    assert.ok(Math.abs(previous[1] - end[1]) < 0.06, `玩家被擋在沙灘中央（z=${previous[1].toFixed(2)}）`);
    assert.ok(y <= ODAIBA_PARK_SURFACE.ground && y >= ODAIBA_PARK_SURFACE.beach, '沙灘走面高度沒有從大道平緩下降');
    assert.equal(isOdaibaParkWater(previous[0], previous[1]), false, '沙灘盡頭被誤判成海面');
    const blocked = resolveOdaibaParkPosition(x, shore + 0.1, previous, y);
    assert.deepEqual(blocked, previous, '玩家可以越過水際線走進深海');
  });

  it('路網幾何全部貼地、沒有埋進地面的量體，也沒有共面閃爍的雙層路面', () => {
    const boxes = worldBoxes(odaibaParkRoadParts());
    assert.ok(boxes.length > 800, '路網幾何數量異常');
    for (const entry of boxes) {
      // 堤腳拋石與堤身砌石刻意沉在水裡（防波堤本來就泡在海水裡），其餘量體一律貼在地面之上。
      const submerged = entry.color === BREAKWATER.colors.riprap || entry.color === BREAKWATER.colors.stoneDark;
      const floor = submerged ? -1.2 : ODAIBA_PARK_SURFACE.water - 0.05;
      assert.ok(entry.box.min.y >= floor, `${entry.geometry}／${entry.color} 沉到海面以下`);
    }
    // 石磚／路基／導盲磚三層高度必須拉開 ≥0.015（防 Z-Fighting）。
    // 只看主幹道帶狀區（z 落在路基內）的量體，避免把防波堤／胸牆的砌石一起算進來。
    const inTrunk = (entry: { box: THREE.Box3 }) => {
      const centerZ = (entry.box.min.z + entry.box.max.z) / 2;
      const centerX = (entry.box.min.x + entry.box.max.x) / 2;
      // 只看薄薄一片的鋪面（0.016～0.04 高），避免把砌石胸牆一起算進來。
      return Math.abs(centerZ - TRUNK.z) <= TRUNK.width / 2 + 0.05
        && trunkCoversX(centerX)
        && entry.box.max.y - entry.box.min.y < 0.05;
    };
    const brick = boxes.filter((entry) => (entry.color === TRUNK.colors.brickA || entry.color === TRUNK.colors.brickB) && inTrunk(entry));
    const tactile = boxes.filter((entry) => entry.color === TRUNK.colors.tactile && inTrunk(entry));
    const bed = boxes.filter((entry) => entry.color === TRUNK.colors.bed && inTrunk(entry));
    assert.ok(brick.length > 400 && tactile.length >= 2 && bed.length >= 2, '主幹道缺少石磚／導盲磚／路基');
    assert.ok(Math.max(...brick.map((entry) => entry.box.max.y)) > Math.max(...bed.map((entry) => entry.box.max.y)), '石磚沒有浮出路基（磚縫會透出草地）');
    assert.ok(Math.min(...tactile.map((entry) => entry.box.min.y)) > Math.max(...brick.map((entry) => entry.box.max.y)), '導盲磚沒有高於石磚（會共面閃爍）');
    // 彩虹大橋的橋面遠高於地面（遠景橋體，不會壓到玩家；幾何已搬到 `odaibaParkBayParts`）。
    const deck = worldBoxes(odaibaParkBayParts()).filter((entry) => entry.color === RAINBOW.colors.deck);
    assert.ok(deck.length > 0 && deck.every((entry) => entry.box.min.y > 6), '彩虹大橋橋面高度異常');
  });

  it('新增／修改的路網檔案都在 400 行以內，engine／data 維持純 TS', () => {
    for (const path of [
      'src/data/world/odaibaParkRoads.ts',
      'src/features/world/engine/odaibaParkRoads.ts',
      'src/features/world/engine/odaibaParkRoadParts.ts',
      'src/tests/world/odaibaParkRoads.test.ts',
      'src/components/world/odaiba-park/OdaibaParkScene.tsx',
    ]) {
      assert.ok(lines(path) <= 400, `${path} 超過 400 行（${lines(path)} 行）`);
    }
    for (const path of [
      'src/features/world/engine/odaibaParkRoads.ts',
      'src/features/world/engine/odaibaParkRoadParts.ts',
    ]) {
      assert.doesNotMatch(read(path), /from 'three'|from 'react'|@react-three|useFrame|onClick/, `${path} 必須是純 TS`);
    }
  });
});

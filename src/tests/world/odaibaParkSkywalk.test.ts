import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import * as THREE from 'three';
import {
  ODAIBA_PARK_AQUA_CITY,
  ODAIBA_PARK_BOARD_SHED,
  ODAIBA_PARK_COLORS as C,
  ODAIBA_PARK_DECKS,
  ODAIBA_PARK_LIBERTY,
  ODAIBA_PARK_MARINE_HOUSE,
  ODAIBA_PARK_OFFICE,
  ODAIBA_PARK_SURFACE,
  ODAIBA_PARK_WAITING_ROOM,
} from '@/data/world/odaibaParkLayout';
import {
  ODAIBA_PARK_EVERGREENS,
  ODAIBA_PARK_PINES,
  ODAIBA_PARK_SHRUBS,
} from '@/data/world/odaibaParkForest';
import {
  ODAIBA_PARK_SKYWALK as SKY,
  ODAIBA_PARK_TERRACE as TERRACE,
  ODAIBA_PARK_WEST_GREEN as GREEN,
} from '@/data/world/odaibaParkWestLayout';
import { poseMatrix, type PartGroup } from '@/features/world/engine/districtParts';
import { odaibaParkWestParts } from '@/features/world/engine/odaibaParkWestParts';
import { odaibaParkRoadParts } from '@/features/world/engine/odaibaParkRoadParts';
import { odaibaParkForestParts } from '@/features/world/engine/odaibaParkForestParts';
import { odaibaParkForestAudit } from '@/features/world/engine/odaibaParkForest';
import { odaibaParkSkywalkParts } from '@/features/world/engine/odaibaParkSkywalkParts';
import {
  SKYWALK_DECK_Y,
  SKYWALK_LOWER_Y,
  SKYWALK_RAMP_SLOPE,
  SKYWALK_STAIR_RISE,
  getOdaibaSkywalkHeight,
  odaibaParkSkywalkAudit,
  skywalkAccessRamp,
  skywalkAccessStairs,
  skywalkCorridor,
  skywalkPiers,
  skywalkRailingRuns,
  skywalkStairStep,
  skywalkTerrace,
  skywalkTerracePiers,
} from '@/features/world/engine/odaibaParkSkywalkPlan';
import { getOdaibaParkTerrainHeight } from '@/features/world/engine/odaibaParkTerrain';
import { odaibaParkBenchAudit, odaibaParkBenchFacing } from '@/features/world/engine/odaibaParkCorridor';
import { ODAIBA_PARK_STEP_LIMIT, resolveOdaibaParkPosition } from '@/features/world/engine/odaibaParkCollision';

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
    case 'sphere': geometry = new THREE.SphereGeometry(args[0], args[1], args[2]); break;
    case 'cone': geometry = new THREE.ConeGeometry(args[0], args[1], args[2]); break;
    default: return null;
  }
  geometry.computeBoundingBox();
  geometries.set(key, geometry);
  return geometry;
}

type Box = { color: string; geometry: string; box: THREE.Box3 };

function worldBoxes(parts: readonly PartGroup[]): Box[] {
  const boxes: Box[] = [];
  for (const group of parts) {
    const geometry = geometryFor(group.geometry);
    if (!geometry) continue;
    for (const pose of group.poses) {
      const matrix = new THREE.Matrix4().fromArray([...(pose.matrix ?? poseMatrix(pose))]);
      const box = geometry.clone().applyMatrix4(matrix).boundingBox;
      if (!box) continue;
      boxes.push({ color: group.material.color, geometry: group.geometry, box });
    }
  }
  return boxes;
}

/** 走一段路（每步 7cm），回傳終點與沿途最高高度；會依目前腳高判斷橋下／橋上。 */
function walk(from: readonly [number, number], to: readonly [number, number]) {
  let previous: readonly [number, number] = from;
  let y = getOdaibaParkTerrainHeight(previous[0], previous[1]);
  let peak = y;
  const steps = Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / 0.07);
  for (let index = 1; index <= steps; index += 1) {
    const t = index / steps;
    const target: readonly [number, number] = [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t];
    previous = resolveOdaibaParkPosition(target[0], target[1], previous, y);
    y = getOdaibaParkTerrainHeight(previous[0], previous[1], y);
    peak = Math.max(peak, y);
  }
  return { end: previous, y, peak };
}

describe('御台場海濱公園西段：真實雙層 Sky Walk 與觀景大露台（去 AI 化）', () => {
  it('上層 Y=2.2、下層 Y=0，橋面淨寬 ≥3.6m，女神基座完整落在露台上', () => {
    assert.ok(SKY.width >= 3.6, `Sky Walk 只有 ${SKY.width}m 寬`);
    assert.equal(SKYWALK_DECK_Y, 2.2, '上層走面不是 Y=2.2');
    assert.equal(SKYWALK_LOWER_Y, 0, '下層大道不是 Y=0');
    assert.ok(SKYWALK_DECK_Y - SKYWALK_LOWER_Y >= 2, '上下兩層高差不足 2m');
    const terrace = skywalkTerrace();
    const half = ODAIBA_PARK_LIBERTY.plinth.lowerSize / 2;
    assert.ok(ODAIBA_PARK_LIBERTY.x - half >= terrace.minX, '女神基座超出露台西緣');
    assert.ok(ODAIBA_PARK_LIBERTY.x + half <= terrace.maxX, '女神基座超出露台東緣');
    assert.ok(ODAIBA_PARK_LIBERTY.z - half >= terrace.minZ, '女神基座超出露台北緣');
    assert.ok(ODAIBA_PARK_LIBERTY.z + half <= terrace.maxZ, '女神基座超出露台南緣');
    assert.ok(skywalkCorridor().minX <= -54 && skywalkCorridor().maxX >= 66, 'Sky Walk 沒有延伸到可行走邊界之外');
    assert.ok(SKYWALK_RAMP_SLOPE <= 0.28, `無障礙緩坡太陡（${SKYWALK_RAMP_SLOPE.toFixed(2)}）`);
    assert.ok(SKYWALK_STAIR_RISE <= 0.22, '石階單階超過 0.22m');
    assert.deepEqual(odaibaParkSkywalkAudit(), [], '上下雙層幾何稽核未通過');
  });

  it('走面全部註冊在 getTerrainHeight：Sky Walk、露台、石階、緩坡，橋下可穿越', () => {
    const corridor = skywalkCorridor();
    const midX = (corridor.minX + corridor.maxX) / 2;
    assert.equal(getOdaibaParkTerrainHeight(midX, SKY.centerZ), SKYWALK_DECK_Y, 'Sky Walk 橋面沒有註冊走面');
    assert.equal(getOdaibaParkTerrainHeight(-44, 2), SKYWALK_DECK_Y, '觀景大露台沒有註冊走面');
    assert.equal(getOdaibaParkTerrainHeight(midX, SKY.centerZ, 0), 0, '從橋下穿越時仍被橋面卡住');
    assert.equal(getOdaibaParkTerrainHeight(midX, SKY.centerZ, SKYWALK_DECK_Y), SKYWALK_DECK_Y, '站上橋面後高度不連續');
    assert.equal(getOdaibaParkTerrainHeight(-44, 2, 0), 0, '露台下方不能從橋下穿越');
    const ramp = skywalkAccessRamp();
    const rampMid = getOdaibaParkTerrainHeight((ramp.minX + ramp.maxX) / 2, (ramp.minZ + ramp.maxZ) / 2);
    assert.ok(rampMid > SKYWALK_LOWER_Y && rampMid < SKYWALK_DECK_Y, '無障礙緩坡沒有漸層高度');
    const stairs = skywalkAccessStairs();
    for (let index = 0; index < stairs.steps; index += 1) {
      const step = skywalkStairStep(index);
      const height = getOdaibaParkTerrainHeight((step.minX + step.maxX) / 2, (stairs.minZ + stairs.maxZ) / 2);
      assert.ok(Math.abs(height - step.top) < 1e-9, `第 ${index} 階走面高度與階梯幾何不一致`);
    }
    assert.equal(getOdaibaSkywalkHeight(-40, -10), null, '下層木棧道不該被上層橋面覆蓋');
    assert.equal(getOdaibaParkTerrainHeight(-40, -10), ODAIBA_PARK_SURFACE.deck, '下層木棧道高度被改動');
  });

  it('玩家可以走緩坡上露台、走 Sky Walk、再走寬石階回到下層大道', () => {
    const ramp = skywalkAccessRamp();
    const stairs = skywalkAccessStairs();
    const rampMidZ = (ramp.minZ + ramp.maxZ) / 2;
    const up = walk([ramp.maxX + 0.6, rampMidZ], [-42, rampMidZ]);
    assert.ok(Math.abs(up.y - SKYWALK_DECK_Y) < 1e-6, `走不上無障礙緩坡（y=${up.y.toFixed(2)}）`);
    const terrace = walk(up.end, [-42, SKY.centerZ]);
    assert.ok(Math.abs(terrace.y - SKYWALK_DECK_Y) < 1e-6, '走不到露台與長廊的交界');
    const along = walk(terrace.end, [0, SKY.centerZ]);
    assert.ok(Math.abs(along.y - SKYWALK_DECK_Y) < 1e-6, 'Sky Walk 長廊走不過去');
    const stairsMidZ = (stairs.minZ + stairs.maxZ) / 2;
    const back = walk(along.end, [-37, stairsMidZ]);
    assert.ok(Math.abs(back.y - SKYWALK_DECK_Y) < 1e-6, '走不回石階口');
    const down = walk(back.end, [stairs.maxX + 0.4, stairsMidZ]);
    assert.ok(down.y <= SKYWALK_LOWER_Y + 1e-6, `走不下連續寬石階（y=${down.y.toFixed(2)}）`);
    assert.ok(up.peak >= SKYWALK_DECK_Y - 1e-6, '上樓過程沒有真的踩到上層');
  });

  it('下層不能一步跳上橋面，上層邊緣也不會讓玩家直接墜落', () => {
    assert.ok(ODAIBA_PARK_STEP_LIMIT < SKYWALK_DECK_Y - SKYWALK_LOWER_Y, '一步高低差門檻大於兩層高差');
    const under: readonly [number, number] = [0, SKY.centerZ];
    const moved = resolveOdaibaParkPosition(under[0] + 0.3, under[1], [under[0], under[1]], 0);
    assert.ok(Math.hypot(moved[0] - under[0], moved[1] - under[1]) > 0.2, '橋下被隱形空氣牆擋住');
    const edge: readonly [number, number] = [-40, TERRACE.maxZ - 0.1];
    const footY = getOdaibaParkTerrainHeight(edge[0], edge[1], SKYWALK_DECK_Y);
    assert.equal(footY, SKYWALK_DECK_Y, '測試起點不在露台上');
    const blocked = resolveOdaibaParkPosition(-40, TERRACE.maxZ + 0.4, edge, footY);
    assert.deepEqual(blocked, edge, '玩家可以從露台邊緣直接墜落');
  });

  it('沿線商場、事務所與艇庫都退到 Sky Walk 橋面之外，沒有屋頂穿出橋板', () => {
    const corridor = skywalkCorridor();
    const buildings = [
      ['waitingRoom', ODAIBA_PARK_WAITING_ROOM],
      ['office', ODAIBA_PARK_OFFICE],
      ['boardShed', ODAIBA_PARK_BOARD_SHED],
      ['marineHouse', ODAIBA_PARK_MARINE_HOUSE],
      ['aquaCity', ODAIBA_PARK_AQUA_CITY],
      ['decks', ODAIBA_PARK_DECKS],
    ] as const;
    for (const [id, spec] of buildings) {
      const overlapX = spec.x - spec.width / 2 < corridor.maxX && spec.x + spec.width / 2 > corridor.minX;
      const overlapZ = spec.z - spec.depth / 2 < corridor.maxZ && spec.z + spec.depth / 2 > corridor.minZ;
      assert.equal(overlapX && overlapZ, false, `${id} 穿進 Sky Walk 橋面（z ${spec.z - spec.depth / 2}～${spec.z + spec.depth / 2}）`);
    }
  });

  it('橋面、露台、斜坡與石階都有實體支撐，只有乾淨的圓柱橋墩', () => {
    const piers = [...skywalkPiers(), ...skywalkTerracePiers()];
    assert.ok(skywalkPiers().length >= 4, 'Sky Walk 橋下沒有足夠的圓柱橋墩');
    assert.ok(skywalkTerracePiers().length >= 4, '觀景露台下方沒有圓柱橋墩網格');
    for (const pier of piers) {
      assert.ok(Math.abs(pier.baseY - SKYWALK_LOWER_Y) < 1e-9, '橋墩沒有踩在下層地面');
      assert.ok(pier.topY < SKYWALK_DECK_Y, '橋墩穿出橋面');
      assert.ok(pier.topY > SKYWALK_DECK_Y - 0.3, '橋墩沒有頂到橋板下緣');
    }
    const parts = odaibaParkSkywalkParts();
    assert.equal(
      parts.some((group) => group.material.color === C.stoneDark && group.geometry.startsWith('cylinder')),
      false,
      '橋下仍有亂竄的斜撐鋼管',
    );
    const boxes = worldBoxes(parts);
    for (const entry of boxes) assert.ok(entry.box.min.y >= SKYWALK_LOWER_Y - 0.08, `${entry.geometry} 埋到地面以下`);
    const planks = boxes.filter((entry) => (entry.color === SKY.colors.deck || entry.color === '#E7E1D5')
      && Math.abs(entry.box.max.y - SKYWALK_DECK_Y) < 0.02);
    assert.ok(planks.length >= SKY.segments, `Sky Walk 橋板不足（${planks.length} / ${SKY.segments}）`);
    const ramp = skywalkAccessRamp();
    assert.ok(
      boxes.some((entry) => entry.box.max.x >= ramp.maxX - 0.4 && entry.box.min.x <= ramp.minX + 0.4
        && entry.box.max.y > SKYWALK_DECK_Y - 0.2),
      '無障礙緩坡缺少斜面橋板',
    );
    const stairs = skywalkAccessStairs();
    const stairBoxes = boxes.filter((entry) => entry.box.max.x <= stairs.maxX + 0.1 && entry.box.min.x >= stairs.minX - 0.1);
    assert.ok(stairBoxes.length >= stairs.steps, '寬石階階數不足');
  });

  it('露台與長廊兩側是細金屬扶手，立柱全部垂直', () => {
    const runs = skywalkRailingRuns();
    const flat = runs.filter((run) => Math.abs(run.fromY - run.toY) < 1e-9);
    assert.ok(flat.length >= 4, 'Sky Walk 或露台缺少平段扶手');
    assert.ok(runs.filter((run) => Math.abs(run.fromY - run.toY) > 1).length >= 4, '石階與緩坡兩側缺少斜段扶手');
    const terrace = skywalkTerrace();
    const terraceRuns = flat.filter((run) => Math.min(run.from[0], run.to[0]) >= terrace.minX - 1e-6
      && Math.max(run.from[0], run.to[0]) <= terrace.maxX + 1e-6
      && Math.min(run.from[1], run.to[1]) >= terrace.minZ - 1e-6
      && Math.max(run.from[1], run.to[1]) <= terrace.maxZ + 1e-6);
    assert.ok(terraceRuns.length >= 2, '觀景露台缺少安全扶手');
    for (const run of runs) assert.ok(run.height >= 0.9, '扶手太矮，擋不住玩家');
    const posts = odaibaParkSkywalkParts().flatMap((group) => group.poses).filter((pose) => {
      const scale = typeof pose.scale === 'number' ? [pose.scale, pose.scale, pose.scale] : (pose.scale ?? [1, 1, 1]);
      return Math.abs(scale[0] - 0.045) < 1e-9 && Math.abs(scale[2] - 0.045) < 1e-9;
    });
    assert.ok(posts.length >= 20, '扶手垂直立柱不足');
    assert.deepEqual(posts.filter((pose) => pose.rotation && pose.rotation.some((value) => Math.abs(value) > 1e-9)), [], '扶手立柱不是垂直的');
  });

  it('綠林大幅加密：三層樹冠、松樹與灌木，全部避開上層走面與主幹道', () => {
    assert.ok(ODAIBA_PARK_EVERGREENS.length >= 40, '常綠喬木太少，還是光禿草皮');
    assert.ok(ODAIBA_PARK_PINES.length >= 12, '缺少松樹層次');
    assert.ok(ODAIBA_PARK_SHRUBS.length >= 30, '灌木花叢太少');
    const heights = ODAIBA_PARK_EVERGREENS.map(([, , height]) => height);
    assert.ok(Math.max(...heights) / Math.min(...heights) >= 1.2, '樹高沒有自然錯落');
    assert.deepEqual(odaibaParkForestAudit(), [], '綠林座標稽核未通過');
    for (const [x, z] of [...ODAIBA_PARK_EVERGREENS, ...ODAIBA_PARK_PINES]) {
      assert.equal(getOdaibaSkywalkHeight(x, z), null, `樹木（${x}, ${z}）壓在上層走面上`);
    }
    const forest = odaibaParkForestParts();
    const crowns = forest.filter((group) => ['#2F4A33', '#3A5C3D', '#476F48'].includes(group.material.color));
    assert.equal(crowns.length, 3, '常綠樹不是三層樹冠（會變成棒棒糖樹）');
    assert.equal(crowns.reduce((sum, group) => sum + group.poses.length, 0), ODAIBA_PARK_EVERGREENS.length * 3, '每棵常綠樹都要有三層樹冠');
    const colors = new Set(forest.map((group) => group.material.color));
    assert.ok(colors.has('#33513A') && colors.has('#3E6145'), '缺少松樹傘狀樹冠');
    assert.ok(colors.has('#3F6B45') && colors.has('#5C8B55') && colors.has('#C9A94E'), '缺少灌木花叢色票');
    const west = odaibaParkWestParts();
    const westColors = new Set(west.map((group) => group.material.color));
    assert.ok(westColors.has('#B4693A'), '缺少橘棕色木長椅');
    assert.ok(westColors.has(C.granite) && westColors.has(C.graniteLight), '缺少花崗岩塊矮牆');
    assert.ok(westColors.has(C.stone) && westColors.has(C.stoneDark), '缺少深灰石磚路面');
    const tactile = odaibaParkRoadParts().filter((group) => group.material.color === '#E3B23C');
    assert.ok(tactile.reduce((sum, group) => sum + group.poses.length, 0) >= 2, '缺少黃色導盲磚');
    for (const group of tactile) {
      for (const pose of group.poses) {
        const y = poseMatrix(pose)[13];
        assert.ok(y > ODAIBA_PARK_SURFACE.ground && y < SKYWALK_DECK_Y, '導盲磚高度異常');
      }
    }
    assert.ok(GREEN.benchRow.xs.length >= 4 && GREEN.graniteWall.toX - GREEN.graniteWall.fromX >= 8, '下層綠帶設施不足');
    // 西側綠帶只剩面海的那一排長椅（舊版石階旁的反向長椅已整組拆除）。
    assert.deepEqual(odaibaParkBenchAudit(), [], '西側長椅朝向稽核未通過');
    const benches = odaibaParkBenchFacing();
    assert.equal(benches.length, GREEN.benchRow.xs.length, '長椅數量與尺寸表不一致');
    assert.ok(benches.every((bench) => bench.backInland), '有長椅椅背朝海、座面朝步道');
  });

  it('新增／修改的檔案都在 400 行以內，engine／data 維持純 TS', () => {
    for (const path of [
      'src/data/world/odaibaParkLayout.ts',
      'src/data/world/odaibaParkWestLayout.ts',
      'src/data/world/odaibaParkForest.ts',
      'src/features/world/engine/odaibaParkSkywalkPlan.ts',
      'src/features/world/engine/odaibaParkSkywalkParts.ts',
      'src/features/world/engine/odaibaParkForest.ts',
      'src/features/world/engine/odaibaParkForestParts.ts',
      'src/features/world/engine/odaibaParkWestGreenParts.ts',
      'src/features/world/engine/odaibaParkWestParts.ts',
      'src/features/world/engine/odaibaParkSouthParts.ts',
      'src/features/world/engine/odaibaParkTerrain.ts',
      'src/features/world/engine/odaibaParkCollision.ts',
      'src/components/world/odaiba-park/OdaibaParkSigns.tsx',
      'src/tests/world/odaibaParkSkywalk.test.ts',
    ]) {
      assert.ok(lines(path) <= 400, `${path} 超過 400 行（${lines(path)} 行）`);
    }
    for (const path of [
      'src/features/world/engine/odaibaParkSkywalkPlan.ts',
      'src/features/world/engine/odaibaParkSkywalkParts.ts',
      'src/features/world/engine/odaibaParkForest.ts',
      'src/features/world/engine/odaibaParkForestParts.ts',
      'src/features/world/engine/odaibaParkWestGreenParts.ts',
    ]) {
      assert.doesNotMatch(read(path), /from 'three'|from 'react'|@react-three|useFrame|onClick/, `${path} 必須是純 TS`);
    }
  });
});

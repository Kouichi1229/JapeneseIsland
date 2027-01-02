import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import * as THREE from 'three';
import {
  ODAIBA_PARK_BENCH,
  ODAIBA_PARK_COLORS as C,
  ODAIBA_PARK_LIBERTY,
  ODAIBA_PARK_PLANTERS,
  ODAIBA_PARK_PLANTER_SIZE,
  ODAIBA_PARK_SURFACE,
} from '@/data/world/odaibaParkLayout';
import { ODAIBA_PARK_SKYWALK as SKY, ODAIBA_PARK_WEST_GREEN as GREEN } from '@/data/world/odaibaParkWestLayout';
import { poseMatrix, type PartGroup } from '@/features/world/engine/districtParts';
import { odaibaParkWestParts } from '@/features/world/engine/odaibaParkWestParts';
import { odaibaParkSkywalkParts } from '@/features/world/engine/odaibaParkSkywalkParts';
import {
  SKYWALK_DECK_Y,
  SKYWALK_HALF_WIDTH,
  SKYWALK_LANDING_Y,
  SKYWALK_LOWER_Y,
  SKYWALK_RAMP_SLOPE,
  getOdaibaSkywalkHeight,
  odaibaParkSkywalkAudit,
  skywalkAccessRamp,
  skywalkAccessStairs,
  skywalkEnds,
  skywalkPiers,
  skywalkPlatform,
  skywalkRailingRuns,
  skywalkSegments,
  skywalkStairStep,
} from '@/features/world/engine/odaibaParkSkywalkPlan';
import { getOdaibaParkTerrainHeight } from '@/features/world/engine/odaibaParkTerrain';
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

/** 走一段路（每步 7cm），回傳終點與沿途最高高度。 */
function walk(from: readonly [number, number], to: readonly [number, number]) {
  let previous: readonly [number, number] = from;
  let y = getOdaibaParkTerrainHeight(previous[0], previous[1]);
  let peak = y;
  const steps = Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / 0.07);
  for (let index = 1; index <= steps; index += 1) {
    const t = index / steps;
    const target: readonly [number, number] = [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t];
    previous = resolveOdaibaParkPosition(target[0], target[1], previous, y);
    y = getOdaibaParkTerrainHeight(previous[0], previous[1]);
    peak = Math.max(peak, y);
  }
  return { end: previous, y, peak };
}

describe('御台場海濱公園西段：寬闊環繞木棧橋（去 AI 化）', () => {
  it('橋面淨寬 ≥2.8m、上下兩層分明，弧形橋面繞在女神像外側', () => {
    assert.ok(SKY.width >= 2.8, `橋面只有 ${SKY.width}m 寬`);
    assert.ok(SKYWALK_DECK_Y - SKYWALK_LOWER_Y >= 0.9, '上層橋面與下層甲板的高差不足 0.9m');
    assert.ok(SKYWALK_LANDING_Y > SKYWALK_LOWER_Y, '轉角平台沒有抬高');
    assert.ok(SKYWALK_LANDING_Y < SKYWALK_DECK_Y, '轉角平台與橋面完全共面，會 Z-Fighting 閃爍');
    assert.ok(SKYWALK_DECK_Y - SKYWALK_LANDING_Y <= 0.01, '轉角平台與橋面的高低差太大，走起來會絆腳');
    // 弧形內緣必須比女神像石座外角更外側（至少 0.05m 淨距）。
    const half = ODAIBA_PARK_LIBERTY.plinth.lowerSize / 2;
    const inner = SKY.radius - SKYWALK_HALF_WIDTH;
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const cornerX = ODAIBA_PARK_LIBERTY.x + sx * half;
        const cornerZ = ODAIBA_PARK_LIBERTY.z + sz * half;
        const distance = Math.hypot(cornerX - SKY.center[0], cornerZ - SKY.center[1]);
        assert.ok(distance < inner - 0.05, `石座角點（${cornerX}, ${cornerZ}）壓在橋面下（${distance.toFixed(2)}m）`);
      }
    }
    assert.deepEqual(odaibaParkSkywalkAudit(), [], '高架木棧橋幾何稽核未通過');
  });

  it('走面全部註冊在 getTerrainHeight：弧形橋面、觀景平台、轉角平台、斜坡與階梯', () => {
    const ends = skywalkEnds();
    // 轉角平台與弧形橋板都是走面：兩者高度只差 2mm（去 Z-Fighting），一律視為上層橋面。
    for (const [x, z] of [[ends.east.minX, ends.east.minZ], [ends.west.maxX, ends.west.maxZ]] as const) {
      const height = getOdaibaParkTerrainHeight(x, z);
      assert.ok(Math.abs(height - SKYWALK_DECK_Y) <= 0.01, `轉角平台（${x}, ${z}）沒有註冊走面（y=${height}）`);
    }
    const platform = skywalkPlatform();
    const platformMid = [(platform.minX + platform.maxX) / 2, (platform.minZ + platform.maxZ) / 2] as const;
    assert.equal(getOdaibaParkTerrainHeight(platformMid[0], platformMid[1]), SKYWALK_DECK_Y, '觀景木平台沒有註冊走面');
    assert.equal(getOdaibaParkTerrainHeight(SKY.center[0], SKY.center[1] + SKY.radius), SKYWALK_DECK_Y, '女神像後方的弧形橋面沒有註冊走面');
    const ramp = skywalkAccessRamp();
    const rampMid = getOdaibaParkTerrainHeight((ramp.minX + ramp.maxX) / 2, (ramp.minZ + ramp.maxZ) / 2);
    assert.ok(rampMid > SKYWALK_LOWER_Y && rampMid < SKYWALK_DECK_Y, '平緩斜坡沒有漸層高度');
    const stairs = skywalkAccessStairs();
    for (let index = 0; index < stairs.steps; index += 1) {
      const step = skywalkStairStep(index);
      const height = getOdaibaParkTerrainHeight((step.minX + step.maxX) / 2, (stairs.minZ + stairs.maxZ) / 2);
      assert.ok(Math.abs(height - step.top) < 1e-9, `第 ${index} 階走面高度與階梯幾何不一致`);
    }
    assert.equal(getOdaibaSkywalkHeight(-47.2, -1), null, '下層甲板不該被上層橋面覆蓋');
    assert.equal(getOdaibaParkTerrainHeight(-47.2, -1), ODAIBA_PARK_SURFACE.deck, '下層甲板高度被改動');
    assert.ok(SKYWALK_RAMP_SLOPE <= 0.28, `斜坡太陡（${SKYWALK_RAMP_SLOPE.toFixed(2)}）`);
    assert.ok(stairs.rise <= 0.22, '木階梯單階過高');
  });

  it('玩家可以走斜坡上橋、繞過女神像後方、進到觀景平台、再走木階梯回到下層甲板', () => {
    const ramp = skywalkAccessRamp();
    const stairs = skywalkAccessStairs();
    const ends = skywalkEnds();
    const up = walk([ramp.maxX + 0.6, (ramp.minZ + ramp.maxZ) / 2], [ends.east.x, ends.east.z]);
    assert.ok(up.y === SKYWALK_DECK_Y, `走不上高架木棧橋（y=${up.y.toFixed(2)}）`);
    const across = walk(up.end, [ends.west.x, ends.west.z]);
    assert.ok(Math.abs(across.y - SKYWALK_DECK_Y) <= 0.01, '弧形橋面走不過去');
    const platform = walk(across.end, [-40.3, -7.2]);
    assert.ok(Math.abs(platform.y - SKYWALK_DECK_Y) < 1e-6, '走不進觀景木平台');
    const back = walk(platform.end, [stairs.maxX, (stairs.minZ + stairs.maxZ) / 2]);
    assert.ok(back.y <= SKYWALK_DECK_Y + 1e-6, '走不回西端階梯口');
    const down = walk(back.end, [stairs.minX - 0.2, (stairs.minZ + stairs.maxZ) / 2]);
    assert.ok(down.y <= SKYWALK_LOWER_Y + 1e-6, `走不下連續木階梯（y=${down.y.toFixed(2)}）`);
  });

  it('下層甲板無法直接跨上橋面（欄杆與橋板側緣有實體阻擋）', () => {
    const deckPoint: readonly [number, number] = [-47.2, -1];
    const footY = getOdaibaParkTerrainHeight(deckPoint[0], deckPoint[1]);
    assert.equal(footY, ODAIBA_PARK_SURFACE.deck, '測試起點不在下層甲板上');
    const blocked = resolveOdaibaParkPosition(SKY.center[0], SKY.center[1] + SKY.radius, deckPoint, footY);
    assert.deepEqual(blocked, deckPoint, '玩家可以直接穿過欄杆跳上高架橋面');
    assert.ok(ODAIBA_PARK_STEP_LIMIT < SKYWALK_DECK_Y - SKYWALK_LOWER_Y, '一步高低差門檻大於兩層的高差，欄杆形同虛設');
  });

  it('橋面、平台、斜坡與階梯都有實際支撐，且只有乾淨的圓柱橋墩', () => {
    const piers = skywalkPiers();
    assert.ok(piers.length >= 4, '弧形橋面下方沒有足夠的圓柱橋墩');
    for (const pier of piers) {
      assert.ok(Math.abs(pier.baseY - ODAIBA_PARK_SURFACE.deck) < 1e-9, '橋墩沒有踩在下層甲板上');
      assert.ok(pier.topY < SKYWALK_DECK_Y, '橋墩穿出橋面');
      assert.ok(pier.topY > SKYWALK_DECK_Y - 0.2, '橋墩沒有頂到橋板下緣');
    }
    const parts = odaibaParkSkywalkParts();
    // 舊版的鋼管斜撐（交叉亂竄的斜撐木棍）已全部拆除。
    assert.equal(
      parts.some((group) => group.material.color === C.stoneDark && group.geometry.startsWith('cylinder')),
      false,
      '橋下仍有鋼管斜撐',
    );
    const boxes = worldBoxes(parts);
    for (const entry of boxes) assert.ok(entry.box.min.y >= ODAIBA_PARK_SURFACE.ground - 0.02, `${entry.geometry} 沉到地面以下`);
    const planks = boxes.filter((entry) => entry.color === SKY.colors.plankA || entry.color === SKY.colors.plankB)
      .filter((entry) => Math.abs(entry.box.max.y - SKYWALK_DECK_Y) < 0.02);
    assert.ok(planks.length >= SKY.segments, `弧形橋板不足（${planks.length} / ${SKY.segments}）`);
    const ramp = skywalkAccessRamp();
    assert.ok(
      boxes.some((entry) => entry.box.min.x >= ramp.minX - 0.5 && entry.box.max.x <= ramp.maxX + 0.5
        && entry.box.max.y > SKYWALK_DECK_Y - 0.1),
      '斜坡缺少斜面木板',
    );
    const stairs = skywalkAccessStairs();
    const stairBoxes = boxes.filter((entry) => entry.box.max.x <= stairs.maxX + 0.1 && entry.box.min.x >= stairs.minX - 0.1);
    assert.ok(stairBoxes.length >= stairs.steps, '連續木階梯階數不足');
  });

  it('橋面兩側是「橫向木扶手＋垂直立柱」，沒有多餘的斜撐木棍', () => {
    const runs = skywalkRailingRuns();
    const flat = runs.filter((run) => Math.abs(run.fromY - run.toY) < 1e-9);
    assert.ok(flat.length >= SKY.segments, '弧形橋面缺少兩側木欄杆');
    assert.ok(runs.filter((run) => Math.abs(run.fromY - run.toY) > 0.5).length >= 4, '斜坡與階梯兩側缺少扶手');
    const platform = skywalkPlatform();
    const platformRuns = runs.filter((run) => Math.abs(run.fromY - SKYWALK_DECK_Y) < 1e-9
      && Math.min(run.from[0], run.to[0]) >= platform.minX - 1e-6
      && Math.max(run.from[0], run.to[0]) <= platform.maxX + 1e-6
      && Math.min(run.from[1], run.to[1]) >= platform.minZ - 1e-6
      && Math.max(run.from[1], run.to[1]) <= platform.maxZ + 1e-6);
    assert.ok(platformRuns.length >= 3, '觀景木平台缺少安全木欄杆');
    for (const run of runs) assert.ok(run.height >= 0.9, '欄杆太矮，擋不住玩家');
    // 平台通往東端轉角平台的門洞保持淨空：沒有欄杆橫在門洞上。
    const { east } = skywalkEnds();
    const doorway = runs.filter((run) => Math.abs(run.from[0] - platform.maxX) < 1e-6
      && Math.abs(run.to[0] - platform.maxX) < 1e-6
      && Math.max(run.from[1], run.to[1]) > east.minZ + 1e-6);
    assert.deepEqual(doorway, [], '觀景平台的門洞被欄杆封死');
    // 立柱一律垂直：方柱（0.08×高度×0.08）統統沒有旋轉，不會變成斜插的木棍。
    const posts = odaibaParkSkywalkParts().flatMap((group) => group.poses).filter((pose) => {
      const scale = typeof pose.scale === 'number' ? [pose.scale, pose.scale, pose.scale] : (pose.scale ?? [1, 1, 1]);
      return Math.abs(scale[0] - 0.08) < 1e-9 && Math.abs(scale[2] - 0.08) < 1e-9;
    });
    assert.ok(posts.length >= 20, '欄杆垂直立柱不足');
    assert.deepEqual(posts.filter((pose) => pose.rotation && pose.rotation.some((value) => Math.abs(value) > 1e-9)), [], '欄杆立柱不是垂直的');
  });

  it('觀景木平台與東端轉角平台連通，且不壓到石座與花圃', () => {
    const platform = skywalkPlatform();
    const { east } = skywalkEnds();
    assert.ok(platform.maxX >= east.minX, '觀景木平台與東端轉角平台之間有縫');
    assert.ok(Math.min(platform.maxZ, east.maxZ) - Math.max(platform.minZ, east.minZ) >= 0.5, '平台通往轉角平台的通道太窄');
    for (const [planterX, planterZ] of ODAIBA_PARK_PLANTERS) {
      const overlapX = Math.abs(planterX - (platform.minX + platform.maxX) / 2) < (platform.maxX - platform.minX) / 2 + ODAIBA_PARK_PLANTER_SIZE.width / 2;
      const overlapZ = Math.abs(planterZ - (platform.minZ + platform.maxZ) / 2) < (platform.maxZ - platform.minZ) / 2 + ODAIBA_PARK_PLANTER_SIZE.depth / 2;
      assert.equal(overlapX && overlapZ, false, `觀景木平台壓到花台（${planterX}, ${planterZ}）`);
    }
    assert.ok(platform.minX >= ODAIBA_PARK_LIBERTY.x + ODAIBA_PARK_LIBERTY.plinth.lowerSize / 2, '觀景木平台壓到石座');
  });

  it('西段綠樹、長椅、矮牆與導盲磚全部避開加寬後的橋面', () => {
    assert.ok(GREEN.evergreens.length >= 6, '常綠樹太少，還是光禿草皮');
    assert.ok(GREEN.pines.length >= 3, '缺少松樹');
    const heights = GREEN.evergreens.map(([, , height]) => height);
    assert.ok(Math.max(...heights) / Math.min(...heights) >= 1.2, '樹高沒有錯落');
    const parts = odaibaParkWestParts();
    const crowns = parts.filter((group) => ['#2F4A33', '#3A5C3D', '#476F48'].includes(group.material.color));
    assert.equal(crowns.length, 3, '常綠樹不是三層樹冠（會變成棒棒糖樹）');
    assert.equal(crowns.reduce((sum, group) => sum + group.poses.length, 0), GREEN.evergreens.length * 3, '每棵樹都要有三層樹冠');
    const half = ODAIBA_PARK_LIBERTY.plinth.lowerSize / 2;
    for (const [x, z] of [...GREEN.evergreens, ...GREEN.pines]) {
      const gapX = Math.max(0, Math.abs(x - ODAIBA_PARK_LIBERTY.x) - half);
      const gapZ = Math.max(0, Math.abs(z - ODAIBA_PARK_LIBERTY.z) - half);
      assert.ok(Math.hypot(gapX, gapZ) >= 0.6, `樹木（${x}, ${z}）貼在自由女神像石座上`);
      assert.equal(getOdaibaSkywalkHeight(x, z), null, `樹木（${x}, ${z}）壓在高架木棧橋上`);
    }
    // 雙人木長椅與一整排長椅都要在橋面之外（含兩端椅腳）。
    const benches = [[ODAIBA_PARK_BENCH.x, ODAIBA_PARK_BENCH.z] as const,
      ...GREEN.benchRow.xs.map((bx) => [bx, GREEN.benchRow.z] as const)];
    for (const [x, z] of benches) {
      for (const offset of [-GREEN.benchRow.width / 2, 0, GREEN.benchRow.width / 2]) {
        assert.equal(getOdaibaSkywalkHeight(x + offset, z), null, `木長椅（${x}, ${z}）被高架木棧橋壓住`);
      }
    }
    const colors = new Set(parts.map((group) => group.material.color));
    assert.ok(colors.has('#B4693A'), '缺少橘棕色木長椅');
    assert.ok(colors.has(C.granite) && colors.has(C.graniteLight), '缺少花崗岩塊矮牆');
    assert.ok(colors.has(C.stone) && colors.has(C.stoneDark), '缺少深灰石磚路面');
    const tactile = parts.filter((group) => group.material.color === '#E3B23C');
    assert.ok(tactile.length >= 2, '缺少黃色導盲磚');
    for (const group of tactile) {
      for (const pose of group.poses) {
        const y = poseMatrix(pose)[13];
        assert.ok(y > ODAIBA_PARK_SURFACE.ground && y < SKYWALK_DECK_Y, '導盲磚高度異常');
      }
    }
  });

  it('新增／修改的檔案都在 400 行以內，engine／data 維持純 TS', () => {
    for (const path of [
      'src/data/world/odaibaParkLayout.ts',
      'src/data/world/odaibaParkWestLayout.ts',
      'src/data/world/odaibaParkSignage.ts',
      'src/features/world/engine/odaibaParkSkywalkPlan.ts',
      'src/features/world/engine/odaibaParkSkywalkParts.ts',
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
      'src/features/world/engine/odaibaParkWestGreenParts.ts',
    ]) {
      assert.doesNotMatch(read(path), /from 'three'|from 'react'|@react-three|useFrame|onClick/, `${path} 必須是純 TS`);
    }
  });
});

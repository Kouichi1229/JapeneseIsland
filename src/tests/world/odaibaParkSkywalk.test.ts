import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import * as THREE from 'three';
import {
  ODAIBA_PARK_BENCH,
  ODAIBA_PARK_COLORS as C,
  ODAIBA_PARK_DIGITAL_BOARD as BOARD,
  ODAIBA_PARK_LIBERTY,
  ODAIBA_PARK_SIGNS,
  ODAIBA_PARK_SURFACE,
} from '@/data/world/odaibaParkLayout';
import { ODAIBA_PARK_SKYWALK as SKY, ODAIBA_PARK_WEST_GREEN as GREEN } from '@/data/world/odaibaParkWestLayout';
import { poseMatrix, type PartGroup } from '@/features/world/engine/districtParts';
import { odaibaParkWestParts } from '@/features/world/engine/odaibaParkWestParts';
import { odaibaParkSkywalkParts } from '@/features/world/engine/odaibaParkSkywalkParts';
import { odaibaParkDigitalBoardPose, odaibaParkSouthParts } from '@/features/world/engine/odaibaParkSouthParts';
import { SIGN_FACE_GAP } from '@/features/world/engine/odaibaParkKit';
import {
  SKYWALK_DECK_Y,
  SKYWALK_LOWER_Y,
  SKYWALK_RAMP_SLOPE,
  getOdaibaSkywalkHeight,
  odaibaParkSkywalkAudit,
  skywalkAccessRamp,
  skywalkAccessStairs,
  skywalkEnds,
  skywalkPiers,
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
    case 'cone': geometry = new THREE.ConeGeometry(args[0], args[1], args[2]); break;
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
  let blocked = 0;
  const steps = Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / 0.07);
  for (let index = 1; index <= steps; index += 1) {
    const t = index / steps;
    const target: readonly [number, number] = [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t];
    const next = resolveOdaibaParkPosition(target[0], target[1], previous, y);
    if (Math.hypot(next[0] - target[0], next[1] - target[1]) > 0.02) blocked += 1;
    previous = next;
    y = getOdaibaParkTerrainHeight(next[0], next[1]);
    peak = Math.max(peak, y);
  }
  return { end: previous, y, peak, blocked };
}

describe('御台場海濱公園西段：雙層木棧橋、綠蔭與電子看板', () => {
  it('高架木棧橋、觀景平台、斜坡與階梯的走面全部註冊在 getTerrainHeight', () => {
    assert.equal(getOdaibaParkTerrainHeight(skywalkEnds().east.x, skywalkEnds().east.z), SKYWALK_DECK_Y, '東端轉角平台沒有註冊走面');
    assert.equal(getOdaibaParkTerrainHeight(skywalkEnds().west.x, skywalkEnds().west.z), SKYWALK_DECK_Y, '西端轉角平台沒有註冊走面');
    assert.equal(getOdaibaParkTerrainHeight(-40.2, -7.6), SKYWALK_DECK_Y, '觀景木平台沒有註冊走面');
    const backOfStatue = { x: SKY.center[0], z: SKY.center[1] + SKY.radius };
    assert.equal(getOdaibaParkTerrainHeight(backOfStatue.x, backOfStatue.z), SKYWALK_DECK_Y, '女神像後方的弧形橋面沒有註冊走面');
    const ramp = skywalkAccessRamp();
    const rampMid = getOdaibaParkTerrainHeight((ramp.minX + ramp.maxX) / 2, (ramp.minZ + ramp.maxZ) / 2);
    assert.ok(rampMid > SKYWALK_LOWER_Y && rampMid < SKYWALK_DECK_Y, '平緩斜坡沒有漸層高度');
    const stairs = skywalkAccessStairs();
    for (let index = 0; index < stairs.steps; index += 1) {
      const step = skywalkStairStep(index);
      const height = getOdaibaParkTerrainHeight((step.minX + step.maxX) / 2, (stairs.minZ + stairs.maxZ) / 2);
      assert.ok(Math.abs(height - step.top) < 1e-9, `第 ${index} 階走面高度與階梯幾何不一致`);
    }
    assert.equal(getOdaibaSkywalkHeight(-45.6, -2.2), null, '下層甲板不該被上層橋面覆蓋');
    assert.equal(getOdaibaParkTerrainHeight(-45.6, -2.2), ODAIBA_PARK_SURFACE.deck, '下層甲板高度被改動');
  });

  it('斜坡夠平緩、階梯每階 ≤0.22m、上層與下層真的分成兩層', () => {
    assert.ok(SKYWALK_RAMP_SLOPE <= 0.28, `斜坡太陡（${SKYWALK_RAMP_SLOPE.toFixed(2)}）`);
    const stairs = skywalkAccessStairs();
    assert.ok(stairs.rise <= 0.22, '木階梯單階過高');
    assert.ok(SKYWALK_DECK_Y - SKYWALK_LOWER_Y >= 0.9, '上層與下層的高差不足，稱不上雙層木棧道');
    assert.deepEqual(odaibaParkSkywalkAudit(), [], '高架木棧橋幾何稽核未通過');
  });

  it('玩家可以走斜坡上橋、繞過女神像後方、再走木階梯回到下層甲板', () => {
    const ramp = skywalkAccessRamp();
    const stairs = skywalkAccessStairs();
    const z = (ramp.minZ + ramp.maxZ) / 2;
    const up = walk([ramp.maxX + 0.6, z], [skywalkEnds().east.x, skywalkEnds().east.z]);
    assert.ok(up.y === SKYWALK_DECK_Y, `走不上高架木棧橋（y=${up.y.toFixed(2)}）`);
    const across = walk(up.end, [skywalkEnds().west.x, skywalkEnds().west.z]);
    assert.ok(across.y === SKYWALK_DECK_Y, '弧形橋面走不過去');
    const platform = walk(across.end, [-40.3, -8.4]);
    assert.ok(Math.abs(platform.y - SKYWALK_DECK_Y) < 1e-6, '觀景木平台與橋面沒有平齊');
    const back = walk(platform.end, [stairs.maxX, (stairs.minZ + stairs.maxZ) / 2]);
    assert.ok(back.y === SKYWALK_DECK_Y, '走不回西端階梯口');
    const down = walk(back.end, [stairs.minX - 0.2, (stairs.minZ + stairs.maxZ) / 2]);
    assert.ok(down.y <= SKYWALK_LOWER_Y + 1e-6, `走不下連續木階梯（y=${down.y.toFixed(2)}）`);
  });

  it('下層甲板無法直接跨上橋面（欄杆與橋板側緣有實體阻擋）', () => {
    const deckPoint: readonly [number, number] = [SKY.center[0], SKY.center[1] + 1.6];
    const footY = getOdaibaParkTerrainHeight(deckPoint[0], deckPoint[1]);
    assert.equal(footY, ODAIBA_PARK_SURFACE.deck, '測試起點不在下層甲板上');
    const blocked = resolveOdaibaParkPosition(SKY.center[0], SKY.center[1] + SKY.radius, deckPoint, footY);
    assert.deepEqual(blocked, deckPoint, '玩家可以直接穿過欄杆跳上高架橋面');
    assert.ok(ODAIBA_PARK_STEP_LIMIT < SKYWALK_DECK_Y - SKYWALK_LOWER_Y, '一步高低差門檻大於兩層的高差，欄杆形同虛設');
  });

  it('橋面、平台、斜坡與階梯都有實際支撐（圓柱橋墩、桁架與斜面木板）', () => {
    const piers = skywalkPiers();
    assert.ok(piers.length >= 4, '弧形橋面下方沒有足夠的圓柱橋墩');
    for (const pier of piers) {
      assert.ok(Math.abs(pier.baseY - ODAIBA_PARK_SURFACE.deck) < 1e-9, '橋墩沒有踩在下層甲板上');
      assert.ok(pier.topY < SKYWALK_DECK_Y, '橋墩穿出橋面');
      assert.ok(pier.topY > SKYWALK_DECK_Y - 0.2, '橋墩沒有頂到橋板下緣');
    }
    const boxes = worldBoxes(odaibaParkSkywalkParts());
    for (const entry of boxes) {
      assert.ok(entry.box.min.y >= ODAIBA_PARK_SURFACE.ground - 0.02, `${entry.geometry} 沉到地面以下`);
    }
    const planks = boxes.filter((entry) => entry.color === C.plankA || entry.color === C.plankB)
      .filter((entry) => Math.abs(entry.box.max.y - SKYWALK_DECK_Y) < 0.02);
    assert.ok(planks.length >= SKY.segments, `弧形橋板不足（${planks.length} / ${SKY.segments}）`);
    const ramp = skywalkAccessRamp();
    const rampBoxes = boxes.filter((entry) => entry.box.min.x >= ramp.minX - 0.5
      && entry.box.max.x <= ramp.maxX + 0.5
      && entry.box.max.y > SKYWALK_DECK_Y - 0.1);
    assert.ok(rampBoxes.length > 0, '斜坡缺少斜面木板');
    const stairs = skywalkAccessStairs();
    const stairBoxes = boxes.filter((entry) => entry.box.max.x <= stairs.maxX + 0.1 && entry.box.min.x >= stairs.minX - 0.1);
    assert.ok(stairBoxes.length >= stairs.steps, '連續木階梯階數不足');
  });

  it('上層木欄杆沿著橋板兩側、斜坡與階梯兩側、觀景平台三面都有', () => {
    const runs = skywalkRailingRuns();
    const flat = runs.filter((run) => Math.abs(run.fromY - run.toY) < 1e-9);
    assert.ok(flat.length >= SKY.segments, '弧形橋面缺少兩側木欄杆');
    const sloped = runs.filter((run) => Math.abs(run.fromY - run.toY) > 0.5);
    assert.ok(sloped.length >= 4, '斜坡與階梯兩側缺少扶手');
    const platform = SKY.platform;
    const platformRuns = runs.filter((run) => Math.abs(run.fromY - SKYWALK_DECK_Y) < 1e-9
      && Math.min(run.from[0], run.to[0]) >= platform.minX - 1e-6
      && Math.max(run.from[0], run.to[0]) <= platform.maxX + 1e-6
      && Math.min(run.from[1], run.to[1]) >= platform.minZ - 1e-6
      && Math.max(run.from[1], run.to[1]) <= platform.maxZ + 1e-6);
    assert.ok(platformRuns.length >= 2, '觀景木平台缺少安全木欄杆');
    for (const run of runs) {
      assert.ok(run.height >= 0.4, '欄杆太矮，擋不住玩家');
    }
  });

  it('西段綠樹層次茂密：三層樹冠、樹高錯落、全部避開橋面與石座', () => {
    assert.ok(GREEN.evergreens.length >= 6, '常綠樹太少，還是光禿草皮');
    assert.ok(GREEN.pines.length >= 3, '缺少松樹');
    const heights = GREEN.evergreens.map(([, , height]) => height);
    assert.ok(Math.max(...heights) / Math.min(...heights) >= 1.2, '樹高沒有錯落');
    assert.ok(Math.max(...heights) <= 3.8, '樹木太高，壓迫海濱空間');
    const parts = odaibaParkWestParts();
    const crowns = parts.filter((group) => ['#2F4A33', '#3A5C3D', '#476F48'].includes(group.material.color));
    assert.equal(crowns.length, 3, '常綠樹不是三層樹冠（會變成棒棒糖樹）');
    const total = crowns.reduce((sum, group) => sum + group.poses.length, 0);
    assert.equal(total, GREEN.evergreens.length * 3, '每棵樹都要有三層樹冠');
    const half = ODAIBA_PARK_LIBERTY.plinth.lowerSize / 2;
    for (const [x, z] of [...GREEN.evergreens, ...GREEN.pines]) {
      const gapX = Math.max(0, Math.abs(x - ODAIBA_PARK_LIBERTY.x) - half);
      const gapZ = Math.max(0, Math.abs(z - ODAIBA_PARK_LIBERTY.z) - half);
      assert.ok(Math.hypot(gapX, gapZ) >= 0.6, `樹木（${x}, ${z}）貼在自由女神像石座上`);
      assert.equal(getOdaibaSkywalkHeight(x, z), null, `樹木（${x}, ${z}）壓在高架木棧橋上`);
    }
  });

  it('花崗岩塊矮牆與一排橘棕色木長椅整齊排列、彼此不穿模', () => {
    const wall = GREEN.graniteWall;
    const bench = GREEN.benchRow;
    assert.ok(bench.xs.length >= 4, '木長椅不足一排');
    const benchBack = bench.z + bench.depth / 2;
    assert.ok(wall.z - wall.depth / 2 - benchBack >= 0.1, '花崗岩矮牆壓到木長椅背板');
    const half = ODAIBA_PARK_LIBERTY.plinth.lowerSize / 2;
    for (const x of bench.xs) {
      const gapX = Math.max(0, Math.abs(x - ODAIBA_PARK_LIBERTY.x) - half);
      const gapZ = Math.max(0, Math.abs(bench.z - ODAIBA_PARK_LIBERTY.z) - half);
      assert.ok(Math.hypot(gapX, gapZ) >= 0.4, '木長椅壓到女神像石座');
      assert.equal(getOdaibaSkywalkHeight(x, bench.z), null, '木長椅被高架木棧橋壓住');
      const existingGap = Math.hypot(x - ODAIBA_PARK_BENCH.x, bench.z - ODAIBA_PARK_BENCH.z);
      assert.ok(existingGap > 1, '新長椅與既有長椅重疊');
    }
    const parts = odaibaParkWestParts();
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

  it('自由女神像基座前方有木柵欄與花圃，且不壓到長椅、花台與高架橋', () => {
    const parts = odaibaParkWestParts();
    const colors = new Set(parts.map((group) => group.material.color));
    for (const flower of ['#E2554F', '#F0A13E', '#F2D24E']) {
      assert.ok(colors.has(flower), `缺少花圃的 ${flower} 花叢`);
    }
    const bedX = ODAIBA_PARK_LIBERTY.x;
    const bedZ = -8.1;
    const bedMinZ = bedZ - 0.17;
    const bedMaxZ = bedZ + 0.17;
    const plinthMinZ = ODAIBA_PARK_LIBERTY.z - ODAIBA_PARK_LIBERTY.plinth.lowerSize / 2;
    assert.ok(bedMaxZ <= plinthMinZ + 1e-9, '花圃壓進女神像石座');
    for (const corner of [bedX - 1.25, bedX + 1.25]) {
      const radius = Math.hypot(corner - SKY.center[0], bedMinZ - SKY.center[1]);
      assert.ok(radius < SKY.radius - SKY.width / 2, '花圃被高架木棧橋壓住');
      assert.equal(getOdaibaSkywalkHeight(corner, bedMinZ), null, '花圃落在上層橋面的走面上');
    }
    for (const x of GREEN.benchRow.xs) {
      assert.ok(Math.abs(x - bedX) > 2 || Math.hypot(bedZ - GREEN.benchRow.z, 0) > 1, '花圃壓到木長椅');
    }
    // 木柵欄落在花圃前方，且高度低於上層橋面。
    const fence = parts.filter((group) => group.material.color === '#8A4E2B');
    assert.ok(fence.length > 0, '缺少木柵欄立柱');
    for (const group of fence) {
      for (const pose of group.poses) {
        const y = poseMatrix(pose)[13];
        assert.ok(y > ODAIBA_PARK_SURFACE.deck && y < SKYWALK_DECK_Y, '木柵欄高度異常');
      }
    }
  });

  it('入口電子看板不再黑屏：移除中央切半灰柱、雙面歡迎畫面外推 ≥0.02', () => {
    const south = read('src/features/world/engine/odaibaParkSouthParts.ts');
    assert.doesNotMatch(south, /BOARD\.boardHeight \+ 0\.6/, '電子看板中央仍有切半的灰色柱子');
    assert.match(south, /paperColor: '#EAF6FB'/, '螢幕面板仍是純黑色底');
    const signs = read('src/components/world/odaiba-park/OdaibaParkSigns.tsx');
    assert.match(signs, /odaibaParkDigitalBoardPose\(1\)/, '電子看板缺少正面歡迎畫面');
    assert.match(signs, /odaibaParkDigitalBoardPose\(-1\)/, '電子看板缺少背面歡迎畫面（另一側會看到黑屏）');
    assert.ok(ODAIBA_PARK_SIGNS.digitalWelcome.ja.includes('ようこそお台場へ'), '看板缺少「ようこそお台場へ」歡迎詞');
    assert.ok(ODAIBA_PARK_SIGNS.digitalWelcome.ja.includes('お台場海浜公園'));
    assert.ok(SIGN_FACE_GAP >= 0.02);
    const centerY = ODAIBA_PARK_SURFACE.ground + BOARD.postHeight + BOARD.boardHeight / 2;
    for (const side of [1, -1] as const) {
      const pose = odaibaParkDigitalBoardPose(side);
      assert.ok(Math.abs(pose.position[1] - centerY) < 1e-9, '看板文字層沒有對齊螢幕中心');
      const normalX = Math.sin(pose.rotation[1]);
      const normalZ = Math.cos(pose.rotation[1]);
      const offset = (pose.position[0] - BOARD.x) * normalX + (pose.position[2] - BOARD.z) * normalZ;
      assert.ok(offset - BOARD.boardThickness / 2 >= 0.02, `看板文字層只外推 ${(offset - BOARD.boardThickness / 2).toFixed(3)}m`);
    }
    const southParts = odaibaParkSouthParts();
    assert.ok(southParts.some((group) => group.material.color === C.screen), '電子看板缺少深色螢幕框');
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

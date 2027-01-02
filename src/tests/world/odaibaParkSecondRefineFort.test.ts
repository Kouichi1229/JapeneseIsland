/**
 * 御台場第二輪精修單 1/2 的砲台段守門測試（自 `odaibaParkSecondRefine.test.ts` 拆出，
 * 讓兩個測試檔都收在 400 行上限內）：雙面解說牌淨距與正反面文字、
 * 弧形胸牆與陸橋連續石砌護欄、以及本輪變更檔案的規模與分層。
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as THREE from 'three';
import { poseMatrix, type PartGroup } from '@/features/world/engine/districtParts';
import {
  ODAIBA_PARK_BRIDGE,
  ODAIBA_PARK_COLORS as C,
  ODAIBA_PARK_FORT,
  ODAIBA_PARK_SURFACE,
} from '@/data/world/odaibaParkLayout';
import { ODAIBA_PARK_BRIDGE_PARAPET, ODAIBA_PARK_FORT_PARAPET } from '@/data/world/odaibaParkRoads';
import { ODAIBA_PARK_FORT_BOARD } from '@/data/world/odaibaParkFortLayout';
import { odaibaParkFortRelicParts, odaibaParkRelicBoardPose } from '@/features/world/engine/odaibaParkFortRelicParts';
import { odaibaParkRelicSignAudit, odaibaParkRelicSignSpecs } from '@/features/world/engine/odaibaParkFortSigns';
import { odaibaParkFortShellParts } from '@/features/world/engine/odaibaParkFortShellParts';
import { odaibaParkRoadParts } from '@/features/world/engine/odaibaParkRoadParts';
import { odaibaParkParapetAudit } from '@/features/world/engine/odaibaParkRoads';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const lines = (path: string) => read(path).split('\n').length;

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
    case 'dodecahedron': geometry = new THREE.DodecahedronGeometry(args[0], args[1] ?? 0); break;
    case 'circle': geometry = new THREE.CircleGeometry(args[0], args[1]); break;
    case 'torus': geometry = new THREE.TorusGeometry(args[0], args[1], args[2], args[3]); break;
    default: return null;
  }
  geometry.computeBoundingBox();
  geometries.set(key, geometry);
  return geometry;
}

type Entry = { geometry: string; color: string; box: THREE.Box3 };

function worldBoxes(parts: readonly PartGroup[]): Entry[] {
  const entries: Entry[] = [];
  for (const group of parts) {
    const geometry = geometryFor(group.geometry);
    if (!geometry) continue;
    for (const pose of group.poses) {
      const matrix = new THREE.Matrix4().fromArray([...(pose.matrix ?? poseMatrix(pose))]);
      const box = geometry.clone().applyMatrix4(matrix).boundingBox;
      if (box) entries.push({ geometry: group.geometry, color: group.material.color, box });
    }
  }
  return entries;
}

describe('精修單 1/2：砲台半島雙面解說牌與連續石砌護欄', () => {
  it('解說牌離史跡牆體 ≥0.8m，正反兩面都有文字且各外推 ≥0.015', () => {
    assert.deepEqual(odaibaParkRelicSignAudit(), [], '解說牌淨距稽核未通過');
    const specs = odaibaParkRelicSignSpecs();
    assert.equal(specs.length, 4, '四處史跡沒有各配一面解說牌');
    for (const spec of specs) {
      assert.ok(spec.clearance >= ODAIBA_PARK_FORT_BOARD.clearance, `${spec.id} 離牆太近`);
      const radius = Math.hypot(spec.x - ODAIBA_PARK_FORT.center[0], spec.z - ODAIBA_PARK_FORT.center[1]);
      if (spec.anchored === 'ring') {
        const radial = [(spec.x - ODAIBA_PARK_FORT.center[0]) / radius, (spec.z - ODAIBA_PARK_FORT.center[1]) / radius];
        // 法線垂直於環形步道切線（＝徑向），正反兩面才讀得到。
        assert.ok(Math.abs(spec.facing[0] * radial[0] + spec.facing[1] * radial[1] - 1) < 1e-9, `${spec.id} 沒有垂直對準步道`);
      }
      const pose = odaibaParkRelicBoardPose(spec.id);
      assert.ok(pose.faceGap >= 0.015, `${spec.id} 文字面外推不足 0.015`);
      // 正反兩面在牌框的兩側、朝向相反。
      const front = new THREE.Vector3(...pose.front.position);
      const back = new THREE.Vector3(...pose.back.position);
      const normal = new THREE.Vector3(Math.sin(spec.yaw), 0, Math.cos(spec.yaw));
      assert.ok(front.clone().sub(back).dot(normal) > 0.03, `${spec.id} 正反面沒有分開`);
      assert.ok(Math.abs(Math.cos(pose.back.rotation[1] - pose.front.rotation[1]) + 1) < 1e-9, `${spec.id} 背面沒有轉 180°`);
    }
    // 牌框正反兩面各有一片和紙牌面（四面解說牌 → 8 片）。
    const papers = worldBoxes(odaibaParkFortRelicParts()).filter((entry) => entry.color === C.paper);
    assert.equal(papers.length, 8, `解說牌正反面和紙牌面不是 8 片（${papers.length}）`);
  });

  it('砲台胸牆與陸橋護欄改成平順低矮的連續石砌（沒有兩排灰方塊與細木棍）', () => {
    assert.deepEqual(odaibaParkParapetAudit(), [], '胸牆稽核未通過');
    assert.ok(ODAIBA_PARK_FORT_PARAPET.height <= 0.5, '砲台胸牆太高（不像連續矮護欄）');
    // 胸牆環帶內不得再有第二排深灰基座（半徑 8.9～10.2 的環形區域）。
    const darkBlocks = worldBoxes(odaibaParkRoadParts()).filter((entry) => {
      if (entry.color !== ODAIBA_PARK_FORT_PARAPET.colors.stoneDark) return false;
      const center = entry.box.getCenter(new THREE.Vector3());
      const radius = Math.hypot(center.x - ODAIBA_PARK_FORT.center[0], center.z - ODAIBA_PARK_FORT.center[1]);
      return radius > 8.9 && radius < 10.3 && center.y > ODAIBA_PARK_SURFACE.terrace - 0.4;
    });
    assert.equal(darkBlocks.length, 0, '胸牆還留著第二排深灰基座');
    // 陸橋護欄：左右各一整段連續石砌＋順坡傾斜（不再是 24 塊一階一階的灰白方塊）。
    const bridgeRuns = odaibaParkFortShellParts()
      .filter((group) => group.material.color === ODAIBA_PARK_BRIDGE_PARAPET.colors.stone)[0];
    assert.ok(bridgeRuns, '陸橋沒有石砌護欄');
    assert.equal(bridgeRuns.poses.length, 2, '陸橋護欄不是左右各一整段連續石砌');
    const bridgeLength = Math.hypot(
      ODAIBA_PARK_BRIDGE.to[0] - ODAIBA_PARK_BRIDGE.from[0],
      ODAIBA_PARK_BRIDGE.to[1] - ODAIBA_PARK_BRIDGE.from[1],
    );
    for (const pose of bridgeRuns.poses) {
      assert.ok(Math.abs((pose.rotation ?? [0, 0, 0])[2]) > 0.01, '陸橋護欄沒有跟著坡度傾斜');
      const scale = (typeof pose.scale === 'number' ? [pose.scale, pose.scale, pose.scale] : pose.scale ?? [1, 1, 1]);
      assert.ok(scale[1] <= 0.5, '陸橋護欄太高');
      assert.ok(scale[0] >= bridgeLength - 0.02, '陸橋護欄沒有連續走完整座橋');
    }
    // 陸橋區域不得再有細木棍（舊版的 0.07×0.52×0.07 立柱與細橫桿）。
    const sticks = worldBoxes(odaibaParkFortShellParts()).filter((entry) => {
      if (!entry.geometry.startsWith('box')) return false;
      const size = entry.box.getSize(new THREE.Vector3());
      const inBridge = entry.box.max.z > -22 && entry.box.min.z < -8 && entry.box.min.x > 49 && entry.box.max.x < 55;
      return inBridge && size.x <= 0.1 && size.z <= 0.1 && size.y < 0.6;
    });
    assert.equal(sticks.length, 0, '陸橋頭還有生硬的細木棍');
  });
});

describe('精修單 1/2：檔案規模與分層', () => {
  it('所有新增與修改的檔案都 ≤400 行，engine／data 維持純 TS', () => {
    const files = [
      'src/data/world/odaibaParkLayout.ts',
      'src/data/world/odaibaParkCoastLayout.ts',
      'src/data/world/odaibaParkStructures.ts',
      'src/data/world/odaibaParkFortLayout.ts',
      'src/data/world/odaibaParkRoads.ts',
      'src/data/world/odaibaParkWestLayout.ts',
      'src/features/world/engine/odaibaParkBeachSeam.ts',
      'src/features/world/engine/odaibaParkBeachParts.ts',
      'src/features/world/engine/odaibaParkBeachFurniture.ts',
      'src/features/world/engine/odaibaParkSkywalkPlan.ts',
      'src/features/world/engine/odaibaParkSkywalkParts.ts',
      'src/features/world/engine/odaibaParkSkywalkDetailParts.ts',
      'src/features/world/engine/odaibaParkSkywalkEastStair.ts',
      'src/features/world/engine/odaibaParkGangway.ts',
      'src/features/world/engine/odaibaParkPierCanopyParts.ts',
      'src/features/world/engine/odaibaParkWaterBusParts.ts',
      'src/features/world/engine/odaibaParkHarbourParts.ts',
      'src/features/world/engine/odaibaParkFortSigns.ts',
      'src/features/world/engine/odaibaParkFortRelicParts.ts',
      'src/features/world/engine/odaibaParkFortShellParts.ts',
      'src/features/world/engine/odaibaParkRoads.ts',
      'src/features/world/engine/odaibaParkRoadParts.ts',
      'src/features/world/engine/odaibaParkKit.ts',
      'src/features/world/engine/odaibaParkCollision.ts',
      'src/features/world/engine/odaibaParkTerrain.ts',
      'src/components/world/odaiba-park/OdaibaParkSigns.tsx',
    ];
    for (const file of files) assert.ok(lines(file) <= 400, `${file} 超過 400 行（${lines(file)}）`);
    for (const file of files.filter((path) => path.includes('/engine/'))) {
      assert.doesNotMatch(read(file), /from 'three'|from 'react'|@react-three/, `${file} 引入了 three／react`);
    }
    for (const file of files.filter((path) => path.includes('/data/'))) {
      assert.doesNotMatch(read(file), /from 'three'|from 'react'|@react-three/, `${file} 引入了 three／react`);
    }
  });
});

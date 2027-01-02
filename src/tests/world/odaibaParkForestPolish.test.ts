/**
 * 御台場沙盒「全島植被接地、淘汰怪樹、互斥淨距」守門測試。
 *
 * 對應施工單 1/2 的任務四：
 * ① 全島每一棵樹的樹幹底部都深嵌地面（`trunkMinY <= getTerrainHeight - 0.08`），
 *    樹冠最低一層一定咬住樹幹頂端（樹冠不會浮在樹幹上方）；
 * ② 生硬的「上下兩顆扁綠球疊細棍」怪樹已淘汰，改成多層次圓錐針葉樹與五團錯落的
 *    蓬鬆複合樹冠喬木；
 * ③ 樹幹與球形灌木叢、步道邊緣一律保持 ≥1.2m 安全淨距（零穿模）。
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import * as THREE from 'three';
import { ODAIBA_PARK_BEACH, ODAIBA_PARK_SURFACE } from '@/data/world/odaibaParkLayout';
import { ODAIBA_PARK_TRUNK } from '@/data/world/odaibaParkRoads';
import { ODAIBA_PARK_SHRUBS } from '@/data/world/odaibaParkForest';
import { poseMatrix, type PartGroup } from '@/features/world/engine/districtParts';
import {
  SHRUB_RADIUS,
  TREE_CLEARANCE,
  odaibaParkForestAudit,
  odaibaParkTreeBlockedRects,
  odaibaParkTreePlan,
  odaibaParkTreeSpotBlocked,
} from '@/features/world/engine/odaibaParkForest';
import { ODAIBA_TREE_FORM, odaibaParkForestParts } from '@/features/world/engine/odaibaParkForestParts';
import { odaibaParkSignViewBlockers } from '@/features/world/engine/odaibaParkSignView';
import { getOdaibaParkTerrainHeight } from '@/features/world/engine/odaibaParkTerrain';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const lines = (path: string) => read(path).replace(/\n$/, '').split('\n').length;

const TRUNK_COLORS = ['#5A4632', '#4E3B2A'];
const EVERGREEN_CROWNS = ['#2F4A33', '#3A5C3D', '#476F48'];
const COMPOUND_CROWNS = ['#33513A', '#3E6145'];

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

describe('御台場沙盒：全島植被接地與互斥淨距', () => {
  it('每一棵樹的樹幹都深嵌地面，樹冠咬住樹幹頂端', () => {
    const plan = odaibaParkTreePlan();
    assert.ok(plan.length >= 60, `樹木只剩 ${plan.length} 棵，林蔭不見了`);
    const boxes = worldBoxes(odaibaParkForestParts());
    const trunks = boxes.filter((entry) => TRUNK_COLORS.includes(entry.color));
    const crowns = boxes.filter((entry) => [...EVERGREEN_CROWNS, ...COMPOUND_CROWNS].includes(entry.color));
    assert.equal(trunks.length, plan.length, '樹幹數量與落點數量不一致（有樹被漏掉或多出來）');
    for (const tree of plan) {
      const trunk = trunks.find((entry) => {
        const center = entry.box.getCenter(new THREE.Vector3());
        return Math.hypot(center.x - tree.x, center.z - tree.z) < 0.05;
      });
      assert.ok(trunk, `樹木（${tree.x.toFixed(2)}, ${tree.z.toFixed(2)}）找不到樹幹`);
      const groundY = getOdaibaParkTerrainHeight(tree.x, tree.z);
      assert.ok(Math.abs(groundY - tree.baseY) < 1e-9, '樹根高度與地形高度不一致');
      assert.ok(trunk.box.min.y <= groundY - TREE_CLEARANCE.sink + 1e-6,
        `樹幹（${tree.x.toFixed(2)}, ${tree.z.toFixed(2)}）浮空（底部 ${trunk.box.min.y.toFixed(3)} / 地面 ${groundY.toFixed(3)}）`);
      assert.ok(trunk.box.min.y >= groundY - 0.6, '樹幹埋得太深（會整棵陷進地裡）');
      // 樹冠最低一層必須咬住樹幹頂端（用幾何常數直接核對，不受鄰樹干擾）。
      const lowestCrownY = tree.kind === 'evergreen'
        ? tree.baseY + ODAIBA_TREE_FORM.evergreenLowestCrownRatio * tree.height
        : tree.baseY + Math.min(...ODAIBA_TREE_FORM.compoundLobes.map((lobe) => (lobe.dy - lobe.ry) * tree.height));
      assert.ok(lowestCrownY <= trunk.box.max.y + 1e-6,
        `樹冠浮在樹幹上方（樹冠底 ${lowestCrownY.toFixed(3)} / 樹幹頂 ${trunk.box.max.y.toFixed(3)}）`);
      const own = crowns.filter((crown) => {
        const center = crown.box.getCenter(new THREE.Vector3());
        return Math.hypot(center.x - tree.x, center.z - tree.z) < tree.height * 0.45;
      });
      assert.ok(own.length >= 3, `樹木（${tree.x.toFixed(2)}, ${tree.z.toFixed(2)}）沒有樹冠`);
    }
    for (const crown of crowns) {
      assert.ok(crown.box.max.y > ODAIBA_PARK_SURFACE.ground, '樹冠整團埋在土裡');
    }
  });

  it('淘汰雙層扁球怪樹，改成三層圓錐針葉樹與五團錯落的蓬鬆樹冠', () => {
    const plan = odaibaParkTreePlan();
    const evergreens = plan.filter((tree) => tree.kind === 'evergreen');
    const compound = plan.filter((tree) => tree.kind === 'pine');
    const forest = odaibaParkForestParts();
    const evergreenGroups = forest.filter((group) => EVERGREEN_CROWNS.includes(group.material.color));
    assert.equal(evergreenGroups.length, 3, '常綠樹不是三層收尖樹冠');
    assert.equal(
      evergreenGroups.reduce((sum, group) => sum + group.poses.length, 0),
      evergreens.length * 3,
      '每棵常綠樹都要有三層樹冠',
    );
    for (const group of evergreenGroups) {
      assert.ok(group.geometry.startsWith('cone'), '常綠樹冠不是圓錐（會變成棒棒糖）');
    }
    const compoundGroups = forest.filter((group) => COMPOUND_CROWNS.includes(group.material.color));
    assert.equal(compoundGroups.length, ODAIBA_TREE_FORM.compoundLobes.length, '複合樹冠喬木的樹冠團數不對');
    assert.equal(
      compoundGroups.reduce((sum, group) => sum + group.poses.length, 0),
      compound.length * ODAIBA_TREE_FORM.compoundLobes.length,
      '每棵複合樹冠喬木都要有五團錯落的樹冠',
    );
    // 五團樹冠的相對位置：中央最大、四周錯落，不是兩顆扁球疊在正中央。
    const offsets = ODAIBA_TREE_FORM.compoundLobes.map((lobe) => Math.hypot(lobe.dx, lobe.dz));
    assert.ok(Math.max(...offsets) > 0.2, '五團樹冠全部疊在樹幹正中央（還是兩顆扁球）');
    const heights = ODAIBA_TREE_FORM.compoundLobes.map((lobe) => lobe.dy);
    assert.ok(Math.max(...heights) - Math.min(...heights) > 0.2, '樹冠沒有高低層次');
    const radii = ODAIBA_TREE_FORM.compoundLobes.map((lobe) => lobe.rx);
    assert.ok(Math.max(...radii) / Math.min(...radii) > 1.4, '五團樹冠大小太一致（看起來還是扁球）');
  });

  it('樹幹與灌木叢、步道邊緣一律 ≥1.2m 淨距，零穿模', () => {
    assert.deepEqual(odaibaParkForestAudit(), [], '綠林稽核未通過');
    assert.deepEqual(odaibaParkSignViewBlockers(), [], '樹木擋住招牌視野');
    assert.equal(TREE_CLEARANCE.walkway, 1.2);
    assert.equal(TREE_CLEARANCE.shrub, 1.2);
    const plan = odaibaParkTreePlan();
    // ① 樹幹 ↔ 球形灌木叢：中心距 ≥1.2 + 灌木半徑。
    for (const tree of plan) {
      for (const [sx, sz] of ODAIBA_PARK_SHRUBS) {
        const distance = Math.hypot(tree.x - sx, tree.z - sz);
        assert.ok(distance >= TREE_CLEARANCE.shrub + SHRUB_RADIUS - 1e-9,
          `樹木（${tree.x.toFixed(2)}, ${tree.z.toFixed(2)}）長在灌木（${sx}, ${sz}）正中央（${distance.toFixed(2)}m）`);
      }
    }
    // ② 樹幹 ↔ 步道邊緣：一律落在所有步道淨距框之外。
    for (const tree of plan) {
      for (const block of odaibaParkTreeBlockedRects()) {
        const outside = tree.x <= block.minX - block.pad + 1e-9 || tree.x >= block.maxX + block.pad - 1e-9
          || tree.z <= block.minZ - block.pad + 1e-9 || tree.z >= block.maxZ + block.pad - 1e-9;
        assert.ok(outside, `樹木（${tree.x.toFixed(2)}, ${tree.z.toFixed(2)}）壓到步道 ${block.id}`);
      }
    }
    // ③ 樹幹 ↔ 樹幹。
    for (let a = 0; a < plan.length; a += 1) {
      for (let b = a + 1; b < plan.length; b += 1) {
        const distance = Math.hypot(plan[a].x - plan[b].x, plan[a].z - plan[b].z);
        assert.ok(distance >= TREE_CLEARANCE.tree - 1e-9,
          `樹木（${plan[a].x.toFixed(2)}, ${plan[a].z.toFixed(2)}）與（${plan[b].x.toFixed(2)}, ${plan[b].z.toFixed(2)}）穿模`);
      }
    }
    // ④ 樹木不得長在沙灘走道、海面或上層走面上。
    for (const tree of plan) {
      assert.deepEqual(odaibaParkTreeSpotBlocked(tree.x, tree.z), [], `樹木（${tree.x.toFixed(2)}, ${tree.z.toFixed(2)}）落在禁植區`);
      assert.ok(tree.z > ODAIBA_PARK_BEACH.inlandZ - 0.5, '樹木長到沙灘走道上');
    }
    // ⑤ 主幹道（海濱大道）沿線也保持淨空。
    for (const tree of plan) {
      for (const run of ODAIBA_PARK_TRUNK.runs) {
        if (tree.x < run.fromX - 1.2 || tree.x > run.toX + 1.2) continue;
        assert.ok(Math.abs(tree.z - ODAIBA_PARK_TRUNK.z) > ODAIBA_PARK_TRUNK.width / 2 + TREE_CLEARANCE.walkway - 1e-9,
          `樹木（${tree.x.toFixed(2)}, ${tree.z.toFixed(2)}）擋住海濱大道`);
      }
    }
  });

  it('修改的檔案都在 400 行以內，engine／data 維持純 TS', () => {
    for (const path of [
      'src/data/world/odaibaParkForest.ts',
      'src/features/world/engine/odaibaParkForest.ts',
      'src/features/world/engine/odaibaParkForestParts.ts',
      'src/features/world/engine/odaibaParkSignView.ts',
      'src/tests/world/odaibaParkForestPolish.test.ts',
    ]) {
      assert.ok(lines(path) <= 400, `${path} 超過 400 行（${lines(path)} 行）`);
    }
    for (const path of [
      'src/data/world/odaibaParkForest.ts',
      'src/features/world/engine/odaibaParkForest.ts',
      'src/features/world/engine/odaibaParkForestParts.ts',
      'src/features/world/engine/odaibaParkSignView.ts',
    ]) {
      assert.doesNotMatch(read(path), /from 'three'|from 'react'|@react-three|useFrame|onClick/, `${path} 必須是純 TS`);
    }
  });
});

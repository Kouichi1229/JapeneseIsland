/**
 * 御台場第三輪收尾單 1/2：任務一、任務二 的幾何守門測試。
 *
 * ① 兩處錯誤擺設：西側入口反向木長椅已整套刪除、碼頭入口與下橋斜坡交會的兩棵
 *    擋路樹已移除，並新增 ≥2.5m 的植樹排除區（轉角走廊從斜坡底走得到船著場）；
 * ② 全島每一座雙柱導覽牌正反兩面都貼上日英雙語文字，船著場雨棚走道中央不再被
 *    立牌擋住。
 *
 * 「正反雙面是否真的貼了字」由 `odaibaParkSignFaceAudit()`（純數學）把關，這裡再
 * 從幾何層確認牌框真的畫了兩片和紙，並用碰撞解算器實際走一遍動線。
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  ODAIBA_PARK_BEACH_SIGN,
  ODAIBA_PARK_CANOPY,
  ODAIBA_PARK_FORT_SIGN,
  ODAIBA_PARK_SIGN,
  ODAIBA_PARK_COLORS as C,
  ODAIBA_PARK_GANTRY,
  ODAIBA_PARK_PIER,
  ODAIBA_PARK_PIER_SIGN,
} from '@/data/world/odaibaParkLayout';
import { ODAIBA_PARK_WEST_GREEN as GREEN } from '@/data/world/odaibaParkWestLayout';
import {
  odaibaParkBenchAudit,
  odaibaParkBenchFacing,
  odaibaParkCorridorAudit,
  odaibaParkCorridorClearZones,
  odaibaParkCorridorDistance,
  odaibaParkCorridorPath,
  odaibaParkPierSignClearance,
} from '@/features/world/engine/odaibaParkCorridor';
import {
  odaibaParkForestAudit,
  odaibaParkTreeBlockedRects,
  odaibaParkTreePlan,
} from '@/features/world/engine/odaibaParkForest';
import { skywalkAccessRamp } from '@/features/world/engine/odaibaParkSkywalkPlan';
import {
  odaibaParkSignFaceAudit,
  odaibaParkSignFaceChecks,
  odaibaParkSignFaceGap,
} from '@/features/world/engine/odaibaParkSignFaces';
import { SIGN_FACE_GAP } from '@/features/world/engine/odaibaParkKit';
import { odaibaParkWestParts } from '@/features/world/engine/odaibaParkWestParts';
import { odaibaParkHarbourParts } from '@/features/world/engine/odaibaParkHarbourParts';
import { odaibaParkBeachParts } from '@/features/world/engine/odaibaParkBeachParts';
import { odaibaParkFortParts } from '@/features/world/engine/odaibaParkFortParts';
import { isOdaibaParkWater } from '@/features/world/engine/odaibaParkTerrain';
import { read, walkPath, worldBoxes } from './odaibaParkPolishBoxes';
describe('御台場收尾單 1/2：任務一 — 反向長椅與擋路樹', () => {
  it('西側入口的雙人木長椅已刪除，只剩面海的一整排橘棕色木長椅', () => {
    assert.deepEqual(odaibaParkBenchAudit(), [], '長椅朝向稽核未通過');
    const benches = odaibaParkBenchFacing();
    assert.equal(benches.length, GREEN.benchRow.xs.length, '長椅數量與尺寸表不一致');
    assert.ok(benches.every((bench) => bench.backInland), '還有長椅椅背朝海、座面朝步道');
    assert.equal(benches.every((bench) => bench.z === GREEN.benchRow.z), true, '長椅不在海濱大道綠帶那一排');
    // 舊版的單張反向長椅整組拆除：資料層與幾何層都不得再有第二種長椅。
    assert.doesNotMatch(read('src/data/world/odaibaParkLayout.ts'), /ODAIBA_PARK_BENCH/, '資料層還留著反向長椅');
    assert.doesNotMatch(read('src/features/world/engine/odaibaParkWestParts.ts'), /function benchParts/, '幾何層還留著反向長椅');
    const west = worldBoxes(odaibaParkWestParts());
    const backs = west.filter((entry) => entry.color === C.woodLight
      && Math.abs(entry.box.max.y - entry.box.min.y - 0.44) < 1e-6);
    assert.equal(backs.length, 0, '西側還有一張單人木長椅（椅背 0.44m 高）');
  });

  it('碼頭入口與下橋斜坡交會的兩棵擋路針葉樹已移除，並納入 ≥2.5m 植樹排除區', () => {
    assert.deepEqual(odaibaParkCorridorAudit(odaibaParkTreePlan()), [], '轉角走廊仍有障礙物');
    const zones = odaibaParkCorridorClearZones();
    assert.equal(zones.length, 2, '轉角走廊的植樹排除區段數不對');
    const blocked = odaibaParkTreeBlockedRects().map((rect) => rect.id);
    for (const zone of zones) assert.ok(blocked.includes(zone.id), `${zone.id} 沒有納入植樹排除區`);
    // 排除區確實有 2.5m 的淨空半徑。
    const path = odaibaParkCorridorPath();
    assert.equal(path.length, 3, '走廊中心線應為斜坡底端 → 拱門 → 船著場斜坡');
    const ramp = skywalkAccessRamp();
    assert.ok(Math.abs(path[0][0] - ramp.maxX) < 1e-9, '走廊起點不在下橋斜坡底端');
    assert.ok(Math.abs(path[1][0] - ODAIBA_PARK_GANTRY.x) < 1e-9, '走廊中段沒有穿過迎賓拱門');
    assert.ok(distanceToZone(zones[0], path[0]) === 0, '斜坡底端不在淨空區內');
    for (const tree of odaibaParkTreePlan()) {
      const distance = odaibaParkCorridorDistance(tree.x, tree.z);
      assert.ok(distance >= 2.5, `樹木（${tree.x.toFixed(1)}, ${tree.z.toFixed(1)}）擋在轉角走廊（${distance.toFixed(2)}m）`);
    }
  });

  it('從 Sky Walk 下橋斜坡底端一路走得到船著場斜坡，轉角沒有障礙', () => {
    const ramp = skywalkAccessRamp();
    const gantry = ODAIBA_PARK_GANTRY;
    const pierRamp = ODAIBA_PARK_PIER.ramp;
    const walk = walkPath([
      [ramp.maxX, (ramp.minZ + ramp.maxZ) / 2],
      [gantry.x, gantry.z],
      [(pierRamp.minX + pierRamp.maxX) / 2, pierRamp.maxZ],
      [(pierRamp.minX + pierRamp.maxX) / 2, pierRamp.minZ + 0.5],
    ]);
    assert.ok(walk.end[0] > pierRamp.minX && walk.end[0] < pierRamp.maxX, '玩家走不到船著場斜坡');
    assert.ok(walk.end[1] < pierRamp.maxZ - 1, `玩家被擋在轉角（z=${walk.end[1].toFixed(2)}）`);
    assert.ok(walk.maxStep > 0.0, '玩家完全沒有移動');
    assert.equal(isOdaibaParkWater(walk.end[0], walk.end[1]), false, '玩家走進海裡');
  });
});

describe('御台場收尾單 1/2：任務二 — 導覽牌正反雙面與動線淨空', () => {
  it('全島每一座雙柱導覽牌正反兩面都有文字，各外推 ≥0.02', () => {
    assert.deepEqual(odaibaParkSignFaceAudit(), [], '導覽牌正反雙面稽核未通過');
    const checks = odaibaParkSignFaceChecks();
    assert.ok(checks.length >= 8, `雙柱導覽牌只有 ${checks.length} 座（海濱大道／沙灘／防波堤／砲台）`);
    for (const entry of checks) {
      for (const side of ['front', 'back'] as const) {
        const gap = odaibaParkSignFaceGap(entry, side);
        assert.ok(gap >= SIGN_FACE_GAP - 1e-9, `${entry.id} 的${side}面只外推 ${gap.toFixed(3)}m`);
      }
      const delta = Math.abs(Math.cos(entry.face.back.rotation[1] - entry.face.rotation[1]) + 1);
      assert.ok(delta < 1e-9, `${entry.id} 的背面沒有轉 180°`);
    }
  });

  it('每一座雙柱木牌的牌框正反兩面各有一片和紙牌面（沒有空白咖啡背板）', () => {
    const nearSign = (entries: ReturnType<typeof worldBoxes>, sign: { x: number; z: number }) => entries.filter((entry) => {
      const centerX = (entry.box.min.x + entry.box.max.x) / 2;
      const centerZ = (entry.box.min.z + entry.box.max.z) / 2;
      return entry.color === C.paper && Math.hypot(centerX - sign.x, centerZ - sign.z) < 1.2;
    }).length;
    const cases = [
      { id: 'west', papers: nearSign(worldBoxes(odaibaParkWestParts()), ODAIBA_PARK_SIGN) },
      { id: 'pier', papers: nearSign(worldBoxes(odaibaParkHarbourParts()), ODAIBA_PARK_PIER_SIGN) },
      { id: 'beach', papers: nearSign(worldBoxes(odaibaParkBeachParts()), ODAIBA_PARK_BEACH_SIGN) },
      { id: 'fort', papers: nearSign(worldBoxes(odaibaParkFortParts()), ODAIBA_PARK_FORT_SIGN) },
    ];
    assert.equal(cases[0].papers, 2, '西側導覽牌的和紙牌面不是正反各一片');
    assert.equal(cases[1].papers, 2, '船著場導覽牌的和紙牌面不是正反各一片');
    assert.equal(cases[2].papers, 2, '沙灘導覽牌的和紙牌面不是正反各一片');
    assert.equal(cases[3].papers, 2, '台場公園入口牌的和紙牌面不是正反各一片');
  });

  it('船著場導覽牌退到雨棚入口側邊，走道中央 1.2m 暢通', () => {
    assert.deepEqual(odaibaParkCorridorAudit(odaibaParkTreePlan()), [], '導覽牌擋住走道');
    const clearance = odaibaParkPierSignClearance();
    assert.ok(clearance.lateral >= ODAIBA_PARK_CANOPY.width / 2, '導覽牌還在雨棚走道正中央');
    assert.ok(clearance.innerEdge >= 1.2, `導覽牌吃進走道中央（只剩 ${clearance.innerEdge.toFixed(2)}m）`);
    assert.ok(clearance.corridorDistance >= 2.5, '導覽牌擋住轉角走廊');
    // 走道中央線（x = 雨棚中心）從入口走到候船棚尾端全程暢通。
    const walk = walkPath([
      [ODAIBA_PARK_CANOPY.x, ODAIBA_PARK_CANOPY.z - ODAIBA_PARK_CANOPY.length / 2 - 1.2],
      [ODAIBA_PARK_CANOPY.x, ODAIBA_PARK_CANOPY.z + ODAIBA_PARK_CANOPY.length / 2],
    ]);
    assert.ok(Math.abs(walk.end[0] - ODAIBA_PARK_CANOPY.x) < 0.2, '玩家被導覽牌擠出雨棚走道');
    assert.ok(walk.end[1] > ODAIBA_PARK_CANOPY.z + ODAIBA_PARK_CANOPY.length / 2 - 0.4, '雨棚走道走不到底');
    assert.ok(ODAIBA_PARK_PIER_SIGN.z < ODAIBA_PARK_CANOPY.z, '導覽牌沒有留在雨棚入口那一側');
  });
});


/** 這個座標離植樹排除區的距離（0 代表落在區內）。 */
function distanceToZone(zone: { minX: number; maxX: number; minZ: number; maxZ: number }, point: readonly [number, number]): number {
  const dx = Math.max(zone.minX - point[0], 0, point[0] - zone.maxX);
  const dz = Math.max(zone.minZ - point[1], 0, point[1] - zone.maxZ);
  return Math.hypot(dx, dz);
}


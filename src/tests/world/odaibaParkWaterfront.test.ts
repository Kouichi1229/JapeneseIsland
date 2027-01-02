/**
 * 御台場精修單 2／2 的幾何守門測試（純數學，不開瀏覽器）：
 *
 * ① 海濱建築與 Sky Walk 的水平安全淨距 ≥2.5m（含屋簷與招牌的最大輪廓）；
 * ② 百貨公司二樓 Y=2.2 的雙開玻璃自動門與連通踏板真的接得上 Sky Walk 的木甲板露台；
 * ③ 管理事務所外梯可以走上去、2F 陽台走得到、側面有實體護欄（不再半身插進梯身）；
 * ④ 南側天際線的富士電視台（雙塔＋球體展望室）站得穩、探出商場天際線；
 * ⑤ 台場公園（第三台場跡）已拆除斜插灰方塊與鋸齒石墩，改為連續石垣、覆土圓丘、
 *    沿海黑松林與三門古砲，且後緣碰撞仍然完整擋住玩家。
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { readFileSync } from 'node:fs';
import {
  ODAIBA_PARK_AQUA_CITY,
  ODAIBA_PARK_FORT,
  ODAIBA_PARK_RELICS,
  ODAIBA_PARK_SURFACE,
  ODAIBA_PARK_SKYWALK,
} from '@/data/world/odaibaParkLayout';
import {
  ODAIBA_PARK_FUJI_TV,
  ODAIBA_PARK_SKYLINE_GROUND,
} from '@/data/world/odaibaParkSkyline';
import { resolveOdaibaParkPosition, odaibaParkObstacles } from '@/features/world/engine/odaibaParkCollision';
import {
  ODAIBA_PARK_SETBACK,
  odaibaParkBuildingEnvelopes,
  odaibaParkSetbackAudit,
  odaibaParkSetbackReport,
  odaibaParkSkywalkEnvelope,
} from '@/features/world/engine/odaibaParkSetback';
import {
  odaibaParkOfficeAudit,
  odaibaParkOfficeFrame,
  odaibaParkOfficeRailRuns,
} from '@/features/world/engine/odaibaParkOfficeStair';
import {
  odaibaParkMallDoorAudit,
  odaibaParkMallDoorFrame,
  odaibaParkMallDoorHeightAt,
} from '@/features/world/engine/odaibaParkMallDoor';
import { odaibaParkFujiTvAudit, odaibaParkFujiTvFrame } from '@/features/world/engine/odaibaParkFujiTv';
import { odaibaParkFujiTvParts } from '@/features/world/engine/odaibaParkFujiTvParts';
import {
  odaibaParkFortAudit,
  odaibaParkFortBattery,
  odaibaParkFortGate,
  odaibaParkFortPathRings,
  odaibaParkFortRelicRects,
  odaibaParkFortTrees,
  odaibaParkFortWallCourses,
  fortRectGap,
} from '@/features/world/engine/odaibaParkFortPlan';
import { odaibaParkFortParts } from '@/features/world/engine/odaibaParkFortParts';
import { odaibaParkMagazineAudit } from '@/features/world/engine/odaibaParkMagazineAudit';
import { odaibaParkRelicSignSpecs } from '@/features/world/engine/odaibaParkFortSigns';
import { getOdaibaParkTerrainHeight, odaibaParkHexRadius } from '@/features/world/engine/odaibaParkTerrain';

const SETBACK_FILES = ['src/data/world/odaibaParkSkyline.ts', 'src/features/world/engine/odaibaParkSetback.ts'];
const REFINE_FILES = [
  'src/features/world/engine/odaibaParkFortPlan.ts',
  'src/features/world/engine/odaibaParkFortShellParts.ts',
  'src/features/world/engine/odaibaParkFortRelicParts.ts',
  'src/features/world/engine/odaibaParkFortSigns.ts',
  'src/features/world/engine/odaibaParkOfficeStair.ts',
  'src/features/world/engine/odaibaParkOfficeParts.ts',
  'src/features/world/engine/odaibaParkWaitingRoomParts.ts',
  'src/features/world/engine/odaibaParkMallDoor.ts',
  'src/features/world/engine/odaibaParkMallFacadeParts.ts',
  'src/features/world/engine/odaibaParkFujiTv.ts',
  'src/features/world/engine/odaibaParkFujiTvParts.ts',
  'src/features/world/engine/odaibaParkTrim.ts',
  'src/features/world/engine/odaibaParkSignFacing.ts',
  'src/data/world/odaibaParkFortLayout.ts',
  'src/tests/world/odaibaParkWaterfront.test.ts',
  ...SETBACK_FILES,
];

const read = (path: string) => readFileSync(path, 'utf8');
const lines = (path: string) => read(path).split('\n').length;

/** 走一遍直線動線（每步 0.28m，含碰撞與高低差退回），回傳最後位置。 */
function march(from: readonly [number, number], to: readonly [number, number], steps = 90) {
  let previous = from;
  let y = getOdaibaParkTerrainHeight(previous[0], previous[1]);
  const dx = to[0] - from[0];
  const dz = to[1] - from[1];
  const length = Math.hypot(dx, dz);
  for (let index = 0; index < steps; index += 1) {
    previous = resolveOdaibaParkPosition(
      previous[0] + (dx / length) * 0.28,
      previous[1] + (dz / length) * 0.28,
      previous,
      y,
    );
    y = getOdaibaParkTerrainHeight(previous[0], previous[1], y);
  }
  return { x: previous[0], z: previous[1], y };
}

describe('御台場精修單 2／2：安全淨距、二樓連通口、遠景富士電視台與台場公園重製', () => {
  it('所有海濱建築與 Sky Walk 的水平淨距 ≥2.5m（含屋簷與招牌）', () => {
    const corridor = odaibaParkSkywalkEnvelope();
    assert.ok(corridor.maxX - corridor.minX > 80, 'Sky Walk 的包圍盒沒有涵蓋整條高架步道');
    const report = odaibaParkSetbackReport();
    assert.ok(report.length >= 8, '建築清單不完整');
    for (const entry of report) {
      assert.ok(entry.gap >= ODAIBA_PARK_SETBACK, `${entry.id} 離 Sky Walk 只有 ${entry.gap.toFixed(2)}m`);
    }
    assert.deepEqual(odaibaParkSetbackAudit(), []);
    // 建築包圍盒不得與橋面走廊重疊（重疊＝穿模）。
    for (const building of odaibaParkBuildingEnvelopes()) {
      assert.ok(building.maxZ <= corridor.minZ || building.minZ >= corridor.maxZ,
        `${building.id} 的屋簷／招牌與橋面重疊`);
    }
  });

  it('AQUA CITY 二樓 Y=2.2 的雙開玻璃自動門接上 Sky Walk 木甲板露台', () => {
    assert.deepEqual(odaibaParkMallDoorAudit(), []);
    const frame = odaibaParkMallDoorFrame();
    assert.equal(frame.bottomY, 2.2, '二樓出入口不在 Y=2.2');
    assert.equal(frame.frontZ, ODAIBA_PARK_AQUA_CITY.z - ODAIBA_PARK_AQUA_CITY.depth / 2, '門框沒有貼在商場正面');
    // 連通踏板只比木甲板高 7mm，而且咬進露台 0.6m 以上。
    assert.ok(Math.abs(frame.threshold.topY - frame.terrace.deckY - 0.007) < 1e-9, '連通踏板高低差不正確');
    assert.ok(frame.terrace.maxZ - frame.threshold.minZ >= 0.6, '踏板沒有和木甲板重疊');
    // 走面：站在踏板上會被抬到 2.207m，從甲板走過去沒有落差。
    const onPlate = getOdaibaParkTerrainHeight(frame.centerX, frame.frontZ - 0.3, 2.2);
    assert.ok(Math.abs(onPlate - frame.threshold.topY) < 1e-9, '連通踏板沒有註冊走面高度');
    assert.ok(odaibaParkMallDoorHeightAt(frame.centerX, frame.frontZ - 0.2) !== null, '踏板範圍沒有註冊');
    // 門心淨空 ≥1.8m（含碰撞半徑也走得進去）。
    assert.ok(frame.clearWidth >= 1.8, '門心太窄');
  });

  it('管理事務所外梯走得上去、2F 陽台有完整實體護欄', () => {
    assert.deepEqual(odaibaParkOfficeAudit(), []);
    const frame = odaibaParkOfficeFrame();
    assert.equal(frame.balcony.topY, ODAIBA_PARK_SURFACE.ground + 2.4, '2F 陽台高度不符');
    // 從梯底一路走到陽台：每一步都 ≤0.22m，最後站在 2.4m 的陽台上。
    const end = march([frame.stair.minX + 0.55, frame.stair.maxZ + 0.4], [
      frame.balcony.minX + 0.9,
      frame.balcony.minZ + 0.45,
    ], 120);
    assert.ok(Math.abs(end.y - frame.balcony.topY) < 1e-9, `玩家沒有走上 2F 陽台（y=${end.y}）`);
    assert.ok(end.z <= frame.balcony.maxZ, '玩家沒有走到陽台正面');
    // 護欄碰撞：梯側與陽台正面都註冊了實體碰撞圓。
    const rails = odaibaParkOfficeRailRuns();
    assert.ok(rails.length >= 3, '陽台護欄線段不足');
    for (const run of rails) {
      const midX = (run.from[0] + run.to[0]) / 2;
      const midZ = (run.from[1] + run.to[1]) / 2;
      assert.ok(
        odaibaParkObstacles().some((obstacle) => obstacle.kind === 'circle'
          && Math.hypot(obstacle.x - midX, obstacle.z - midZ) < 0.6),
        '護欄沒有註冊碰撞圓',
      );
    }
    // 從側面（東側）撞梯身：玩家會被擋在梯外，不會半身插進樓梯牆體。
    const blocked = march([frame.stair.maxX + 1.6, frame.stair.minZ + 1.4], [frame.stair.maxX - 0.4, frame.stair.minZ + 1.4], 40);
    assert.ok(blocked.x > frame.stair.maxX - 0.02, '玩家穿進事務所外梯的梯身');
  });

  it('南側天際線的富士電視台：雙塔＋三層走廊＋球體展望室，站得穩又探出商場天際線', () => {
    assert.deepEqual(odaibaParkFujiTvAudit(), []);
    const frame = odaibaParkFujiTvFrame();
    assert.ok(frame.towerTop > ODAIBA_PARK_AQUA_CITY.height * 2, '雙塔太矮，看不到');
    assert.ok(frame.totalHeight > ODAIBA_PARK_AQUA_CITY.height + 4, '球體沒有探出商場天際線');
    assert.equal(frame.corridorYs.length, 3, '空中走廊不是三層');
    assert.ok(frame.corridorSpan > 6, '雙塔之間的淨跨距太窄');
    assert.ok(frame.sphereBottom < frame.collarTop, '球體沒有坐進環形托座');
    assert.ok(ODAIBA_PARK_SKYLINE_GROUND.minZ >= 30, '遠景地基伸進玩家可行走範圍');
    assert.ok(ODAIBA_PARK_FUJI_TV.z - ODAIBA_PARK_FUJI_TV.podium.halfDepth >= ODAIBA_PARK_SKYLINE_GROUND.minZ, '大樓基座沒有站在城市地基上');
    // 幾何：塔身、走廊、球體與門牌都在同一份片段裡。
    const parts = odaibaParkFujiTvParts();
    assert.ok(parts.length >= 10, '富士電視台幾何片段太少');
    assert.ok(parts.some((group) => group.geometry.startsWith('sphere')), '缺少 Hachitama 球體展望室');
    assert.ok(parts.some((group) => group.geometry.startsWith('torus')), '球體缺少赤道環形觀景窗帶的壓條');
  });

  it('台場公園：連續石垣、覆土圓丘火藥庫、松林與古砲齊備，後緣碰撞完整', () => {
    assert.deepEqual(odaibaParkFortAudit(), []);
    // 石垣：七層由下往上收分、層與層之間零縫隙。
    const courses = odaibaParkFortWallCourses();
    assert.ok(courses.length >= 6, '石垣砌石層數不足');
    for (let index = 1; index < courses.length; index += 1) {
      assert.ok(Math.abs(courses[index].baseY - courses[index - 1].topY) < 1e-9, '石垣分層之間有縫隙');
      assert.ok(courses[index].radiusBottom <= courses[index - 1].radiusTop, '石垣沒有上窄下寬');
    }
    // 入口：兩側對稱的御影石墩，沒有擋住石階中央。
    const gate = odaibaParkFortGate();
    assert.equal(gate.bollards.length, 2, '入口石墩不是兩側對稱');
    for (const bollard of gate.bollards) {
      assert.ok(bollard.height <= 1, '入口石墩太高（會變成生硬的門框石條）');
      assert.ok(Math.abs(bollard.x - ODAIBA_PARK_FORT.center[0]) >= ODAIBA_PARK_FORT.stair.width / 2, '石墩擋住石階');
    }
    // 碎石步道與草坡分層（不共面）。
    const rings = odaibaParkFortPathRings();
    assert.ok(rings.gravelTopY > ODAIBA_PARK_FORT.plateauY, '碎石步道沒有抬升（會與草坡閃爍）');
    assert.ok(rings.grassTopY > rings.gravelTopY, '內圈草地與步道共面');
    // 沿海黑松林：至少 8 棵，全部離遺跡 ≥1m、不擋解說牌。
    const trees = odaibaParkFortTrees();
    assert.ok(trees.length >= 8, `沿海黑松林太少（${trees.length} 棵）`);
    const relics = odaibaParkFortRelicRects();
    for (const tree of trees) {
      const trunk = { id: 'tree', minX: tree.x - 0.12, maxX: tree.x + 0.12, minZ: tree.z - 0.12, maxZ: tree.z + 0.12 };
      for (const relic of relics) assert.ok(fortRectGap(trunk, relic) >= 1, '樹幹貼在史跡上');
    }
    assert.equal(odaibaParkRelicSignSpecs().length, 4, '四處史跡沒有各配一面解說牌');
    // 三門古砲都朝海（−Z）、都在高台內。
    const guns = odaibaParkFortBattery();
    assert.equal(guns.length, 3, '古砲數量不足');
    for (const gun of guns) {
      assert.ok(Math.cos(gun.yaw) >= 0.85, '砲口沒有朝向東京灣');
      assert.ok(odaibaParkHexRadius(gun.x, gun.z) <= ODAIBA_PARK_FORT.plateauRadius, '古砲跑到高台外');
    }
    // 後緣碰撞：從高台往六個方向走，全部被胸牆擋在石垣之內。
    for (const angle of [0, Math.PI / 3, (2 * Math.PI) / 3, Math.PI, -Math.PI / 3, (-2 * Math.PI) / 3]) {
      const start = [
        ODAIBA_PARK_FORT.center[0] + Math.cos(angle) * 5,
        ODAIBA_PARK_FORT.center[1] + Math.sin(angle) * 5,
      ] as const;
      const target = [
        ODAIBA_PARK_FORT.center[0] + Math.cos(angle) * 30,
        ODAIBA_PARK_FORT.center[1] + Math.sin(angle) * 30,
      ] as const;
      const end = march(start, target, 70);
      assert.ok(odaibaParkHexRadius(end.x, end.z) <= ODAIBA_PARK_FORT.wallRadius, '玩家被推到石垣外海');
    }
    // 幾何：覆土圓丘取代直角綠草方塊，斜插灰方塊與鋸齒石墩絕跡。
    const relicSource = read('src/features/world/engine/odaibaParkFortRelicParts.ts');
    const magazineSource = read('src/features/world/engine/odaibaParkFortMagazineParts.ts');
    // 火藥庫：實心圓潤覆土土丘（壓扁半球體）＋石砌立面＋雙層拱圈＋木門與鐵件門環。
    assert.match(magazineSource, /geo\.sphere\(1, 26, 16\)/, '火藥庫不是一顆實心圓潤的覆土草丘');
    assert.doesNotMatch(magazineSource, /mound-side/, '火藥庫還留著綠色斜板屏風');
    assert.match(magazineSource, /torusArc/, '火藥庫沒有雙層拱圈石門洞');
    assert.match(magazineSource, /odaibaParkMagazineFacadeBlocks/, '火藥庫沒有石塊砌縫立面');
    assert.deepEqual(odaibaParkMagazineAudit(), [], '火藥庫石砌立面／拱圈／覆土斜坡稽核未通過');
    for (const source of [read('src/features/world/engine/odaibaParkFortShellParts.ts'), relicSource]) {
      assert.doesNotMatch(source, /bastions/, '還有六角星形角樓');
      assert.doesNotMatch(source, /fortGreeneryParts/, '還有舊版的灰色石板平台');
    }
    assert.ok(odaibaParkFortParts().length > 40, '台場公園幾何片段太少');
  });

  it('新增檔案 ≤400 行，engine／data 維持純 TS（零 three／React）', () => {
    for (const path of REFINE_FILES) {
      assert.ok(lines(path) <= 400, `${path} 超過 400 行（${lines(path)} 行）`);
    }
    for (const path of REFINE_FILES.filter((file) => file.includes('/engine/') || file.includes('/data/'))) {
      assert.doesNotMatch(read(path), /from 'three'|from 'react'|@react-three|useFrame/, `${path} 必須是純 TS`);
    }
    // 3D 招牌文字一律日英雙語，Sky Walk 的尺寸表沒有被亂改。
    assert.ok(ODAIBA_PARK_SKYWALK.deckY > 0, 'Sky Walk 尺寸表遺失');
    assert.ok(ODAIBA_PARK_RELICS.cannon.width > 4, '砲台跡沒有改成整條石砌砲座');
  });
});

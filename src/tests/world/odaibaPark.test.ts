/**
 * 御台場海濱公園＆台場公園實境沙盒的純數學守門測試。
 *
 * 只驗證 `features/world/engine/odaibaPark*` 與 `data/world/odaibaParkLayout`：
 * 走面高度註冊、碰撞不落海、史跡不穿模、屋頂與招牌不懸空，以及
 * 「純造景、無 NPC、雙語零殘留、單檔 ≤400 行、engine 不碰 three／React」等紅線。
 * 面積擴大、五大分區與招牌外推的專屬檢查在 `odaibaParkExpansion.test.ts`。
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  ODAIBA_PARK_BEACH,
  ODAIBA_PARK_BOARD_SHED,
  ODAIBA_PARK_BRIDGE,
  ODAIBA_PARK_EXIT,
  ODAIBA_PARK_FORT,
  ODAIBA_PARK_MARINE_HOUSE,
  ODAIBA_PARK_OFFICE,
  ODAIBA_PARK_PIER,
  ODAIBA_PARK_RELICS,
  ODAIBA_PARK_SIGNS,
  ODAIBA_PARK_SPAWN,
  ODAIBA_PARK_SURFACE,
  ODAIBA_PARK_UI,
  ODAIBA_PARK_WAITING_ROOM,
} from '@/data/world/odaibaParkLayout';
import {
  getOdaibaParkTerrainHeight,
  getTerrainHeight,
  isOdaibaParkWater,
  odaibaParkBridgeHeight,
  odaibaParkDistrictAt,
  odaibaParkFortHeight,
  odaibaParkHexRadius,
  odaibaParkShoreZ,
} from '@/features/world/engine/odaibaParkTerrain';
import {
  odaibaParkObstacles,
  odaibaParkSpawnPoint,
  resolveOdaibaParkPosition,
} from '@/features/world/engine/odaibaParkCollision';

const ROOT = process.cwd();
const read = (relative: string) => readFileSync(join(ROOT, relative), 'utf8');
const lines = (relative: string) => read(relative).split('\n').length;

const ENGINE_FILES = [
  'src/features/world/engine/odaibaParkTerrain.ts',
  'src/features/world/engine/odaibaParkCollision.ts',
  'src/features/world/engine/odaibaParkKit.ts',
  'src/features/world/engine/odaibaParkWestParts.ts',
  'src/features/world/engine/odaibaParkHarbourParts.ts',
  'src/features/world/engine/odaibaParkBeachParts.ts',
  'src/features/world/engine/odaibaParkSouthParts.ts',
  'src/features/world/engine/odaibaParkFortParts.ts',
  'src/features/world/engine/odaibaParkRoads.ts',
  'src/features/world/engine/odaibaParkRoadParts.ts',
  'src/features/world/engine/odaibaParkSkywalkPlan.ts',
  'src/features/world/engine/odaibaParkSkywalkParts.ts',
  'src/features/world/engine/odaibaParkForest.ts',
  'src/features/world/engine/odaibaParkForestParts.ts',
  'src/features/world/engine/odaibaParkMarquee.ts',
  'src/features/world/engine/odaibaParkSetback.ts',
  'src/features/world/engine/odaibaParkOfficeStair.ts',
  'src/features/world/engine/odaibaParkOfficeParts.ts',
  'src/features/world/engine/odaibaParkWaitingRoomParts.ts',
  'src/features/world/engine/odaibaParkMallDoor.ts',
  'src/features/world/engine/odaibaParkMallFacadeParts.ts',
  'src/features/world/engine/odaibaParkFujiTv.ts',
  'src/features/world/engine/odaibaParkFujiTvParts.ts',
  'src/features/world/engine/odaibaParkTrim.ts',
  'src/features/world/engine/odaibaParkSignFacing.ts',
  'src/features/world/engine/odaibaParkFortPlan.ts',
  'src/features/world/engine/odaibaParkFortShellParts.ts',
  'src/features/world/engine/odaibaParkFortRelicParts.ts',
  'src/features/world/engine/odaibaParkFortSigns.ts',
  'src/data/world/odaibaParkLayout.ts',
  'src/data/world/odaibaParkFortLayout.ts',
  'src/data/world/odaibaParkSkyline.ts',
];

const SANDBOX_FILES = [
  'src/components/world/OdaibaParkSandbox.tsx',
  'src/components/world/odaiba-park/OdaibaParkScene.tsx',
  'src/components/world/odaiba-park/OdaibaParkGround.tsx',
  'src/components/world/odaiba-park/OdaibaParkSigns.tsx',
];

/** 走一遍玩家實際會走的動線：木棧道 → 碼頭 → 沙灘 → 南側商場大道 → 海堤 → 陸橋 → 石階 → 高台。 */
const ROUTE: readonly (readonly [number, number])[] = [
  [ODAIBA_PARK_SPAWN[0], ODAIBA_PARK_SPAWN[1]],
  [-45, 0.9],
  [-45, -9],
  [-20, -9],
  [-20, -6],
  [-28, -2],
  [-28, 0.6],
  [-38, 0.6],
  [-48, 0.6],
  [-38, 0.6],
  [-28, 0.6],
  [-28, -2],
  [-20, -6],
  [-20, -9],
  [-20, -14],
  [-20, -24],
  [-20, -9],
  [-14, -6],
  [-9, 1],
  [-9, 3.4],
  [3.4, 0],
  [8, -2],
  [16, -1],
  [26, 0],
  [37, 7],
  [14, 14],
  [30, 15],
  [44, 15],
  [48.4, 8],
  [52, 0],
  [52, -8],
  [ODAIBA_PARK_BRIDGE.from[0], ODAIBA_PARK_BRIDGE.from[1]],
  [ODAIBA_PARK_BRIDGE.to[0], ODAIBA_PARK_BRIDGE.to[1]],
  [52, -21.5],
  [52, -22.5],
  [52, -26],
];

function sampleRoute(stepMeters = 0.12) {
  const samples: { x: number; z: number; y: number; water: boolean }[] = [];
  let footY = getOdaibaParkTerrainHeight(ROUTE[0][0], ROUTE[0][1]);
  for (let index = 0; index < ROUTE.length - 1; index += 1) {
    const [x0, z0] = ROUTE[index];
    const [x1, z1] = ROUTE[index + 1];
    const length = Math.hypot(x1 - x0, z1 - z0);
    const count = Math.max(1, Math.ceil(length / stepMeters));
    for (let step = 0; step <= count; step += 1) {
      const t = step / count;
      const x = x0 + (x1 - x0) * t;
      const z = z0 + (z1 - z0) * t;
      footY = getOdaibaParkTerrainHeight(x, z, footY);
      samples.push({ x, z, y: footY, water: isOdaibaParkWater(x, z) });
    }
  }
  return samples;
}

describe('東京都・台場：御台場海濱公園＆台場公園實境沙盒', () => {
  it('五大分區的走面高度都註冊在 getTerrainHeight 裡', () => {
    assert.equal(getTerrainHeight, getOdaibaParkTerrainHeight, 'getTerrainHeight 沒有指向沙盒地形查詢');
    const deck = ODAIBA_PARK_SURFACE.deck;
    const pier = ODAIBA_PARK_SURFACE.pier;
    const beach = ODAIBA_PARK_SURFACE.beach;
    const plateau = ODAIBA_PARK_SURFACE.plateau;
    assert.equal(getTerrainHeight(ODAIBA_PARK_SPAWN[0], ODAIBA_PARK_SPAWN[1]), deck, '木棧道走面高度錯誤');
    assert.equal(getTerrainHeight((ODAIBA_PARK_PIER.minX + ODAIBA_PARK_PIER.maxX) / 2, -20), pier, '碼頭走面高度錯誤');
    const rampMid = getTerrainHeight((ODAIBA_PARK_PIER.minX + ODAIBA_PARK_PIER.maxX) / 2, (ODAIBA_PARK_PIER.ramp.minZ + ODAIBA_PARK_PIER.ramp.maxZ) / 2);
    assert.ok(rampMid > ODAIBA_PARK_SURFACE.ground && rampMid < pier, '碼頭斜坡沒有漸層');
    const beachX = (ODAIBA_PARK_BEACH.minX + ODAIBA_PARK_BEACH.maxX) / 2;
    assert.equal(getTerrainHeight(beachX, odaibaParkShoreZ(beachX)), beach, '沙灘水際線高度錯誤');
    assert.equal(getTerrainHeight(ODAIBA_PARK_FORT.center[0] + 8.4, ODAIBA_PARK_FORT.center[1]), ODAIBA_PARK_SURFACE.terrace, '石垣平台高度錯誤');
    assert.equal(getTerrainHeight(ODAIBA_PARK_FORT.center[0], ODAIBA_PARK_FORT.center[1]), plateau, '土壘高台高度錯誤');
    const bridgeMid = odaibaParkBridgeHeight(
      (ODAIBA_PARK_BRIDGE.from[0] + ODAIBA_PARK_BRIDGE.to[0]) / 2,
      (ODAIBA_PARK_BRIDGE.from[1] + ODAIBA_PARK_BRIDGE.to[1]) / 2,
    );
    assert.ok(bridgeMid !== null && bridgeMid > ODAIBA_PARK_SURFACE.ground && bridgeMid < ODAIBA_PARK_SURFACE.terrace, '陸橋沒有漸層爬升');
    // 連續石階：每一階都接得上，沒有 0.22 以上的落差。
    const heights: number[] = [];
    for (let along = 7.85; along <= 9.5; along += 0.04) heights.push(getTerrainHeight(ODAIBA_PARK_FORT.center[0], ODAIBA_PARK_FORT.center[1] + along));
    for (let index = 1; index < heights.length; index += 1) {
      assert.ok(Math.abs(heights[index] - heights[index - 1]) <= 0.22, `石階第 ${index} 階高低差過大`);
    }
    assert.ok(Math.max(...heights) > plateau - 0.2 && Math.min(...heights) < ODAIBA_PARK_SURFACE.terrace + 0.1, '石階沒有銜接平台與高台');
  });

  it('整條動線可以走完：全程踩在陸地或棧道上、不會掉進海裡也不會瞬間落差', () => {
    const samples = sampleRoute();
    for (const sample of samples) {
      assert.equal(sample.water, false, `動線經過海面（${sample.x.toFixed(2)}, ${sample.z.toFixed(2)}）`);
    }
    for (let index = 1; index < samples.length; index += 1) {
      const drop = Math.abs(samples[index].y - samples[index - 1].y);
      assert.ok(drop <= 0.25, `動線在（${samples[index].x.toFixed(2)}, ${samples[index].z.toFixed(2)}）出現 ${drop.toFixed(2)}m 落差`);
    }
    const districts = new Set(samples.map((sample) => odaibaParkDistrictAt(sample.x, sample.z)));
    assert.deepEqual([...districts].sort(), ['beach', 'fort', 'pier', 'south', 'west'], '動線沒有經過五大分區');
  });

  it('碰撞解算不會把玩家留在海裡、障礙物或場外', () => {
    const obstacles = odaibaParkObstacles();
    assert.ok(obstacles.length > 40, '障礙物數量異常（護欄與建築沒有註冊）');
    const headings = Array.from({ length: 16 }, (_, index) => (index / 16) * Math.PI * 2);
    for (const heading of headings) {
      let previous: readonly [number, number] = [ODAIBA_PARK_SPAWN[0], ODAIBA_PARK_SPAWN[1]];
      let footY = getTerrainHeight(previous[0], previous[1]);
      for (let step = 0; step < 420; step += 1) {
        const next = resolveOdaibaParkPosition(
          previous[0] + Math.cos(heading) * 0.45,
          previous[1] + Math.sin(heading) * 0.45,
          previous,
          footY,
        );
        assert.equal(isOdaibaParkWater(next[0], next[1]), false, `碰撞解算把玩家推進海裡（${next[0].toFixed(2)}, ${next[1].toFixed(2)}）`);
        previous = next;
        footY = getTerrainHeight(next[0], next[1], footY);
      }
    }
  });

  it('出生點在木棧道上、出口光圈不會一進場就觸發', () => {
    const spawn = odaibaParkSpawnPoint();
    assert.ok(Math.abs(spawn[0] - ODAIBA_PARK_SPAWN[0]) < 0.6, '出生點被推移過遠');
    assert.equal(getTerrainHeight(spawn[0], spawn[1]), ODAIBA_PARK_SURFACE.deck, '出生點不在木棧道甲板上');
    assert.equal(isOdaibaParkWater(ODAIBA_PARK_EXIT.x, ODAIBA_PARK_EXIT.z), false, '出口光圈落在海面上');
    const distance = Math.hypot(spawn[0] - ODAIBA_PARK_EXIT.x, spawn[1] - ODAIBA_PARK_EXIT.z);
    assert.ok(distance > ODAIBA_PARK_EXIT.triggerRadius + 1, '出生點離出口光圈太近，一進場就會被傳回主島');
  });

  it('台場公園四大史跡全部落在土壘高台內、彼此保持 ≥0.4m 淨距', () => {
    const relics = Object.entries(ODAIBA_PARK_RELICS).map(([id, relic]) => ({ id, ...relic }));
    assert.deepEqual(relics.map((relic) => relic.id).sort(), ['cannon', 'jinya', 'kamado', 'magazine'], '史跡數量或識別碼不符');
    for (const relic of relics) {
      const corners = [
        [relic.x - relic.width / 2, relic.z - relic.depth / 2],
        [relic.x + relic.width / 2, relic.z - relic.depth / 2],
        [relic.x - relic.width / 2, relic.z + relic.depth / 2],
        [relic.x + relic.width / 2, relic.z + relic.depth / 2],
      ];
      for (const [x, z] of corners) {
        assert.ok(odaibaParkHexRadius(x, z) <= ODAIBA_PARK_FORT.plateauRadius, `${relic.id} 超出土壘高台`);
      }
      assert.equal(odaibaParkFortHeight(relic.x, relic.z), ODAIBA_PARK_SURFACE.plateau, `${relic.id} 沒有站在高台平面上`);
    }
    for (let a = 0; a < relics.length; a += 1) {
      for (let b = a + 1; b < relics.length; b += 1) {
        const first = relics[a];
        const second = relics[b];
        const gapX = Math.max(0, Math.abs(first.x - second.x) - (first.width + second.width) / 2);
        const gapZ = Math.max(0, Math.abs(first.z - second.z) - (first.depth + second.depth) / 2);
        assert.ok(Math.hypot(gapX, gapZ) >= 0.4, `${first.id} 與 ${second.id} 的史跡互相穿模`);
      }
    }
  });

  it('石垣、土壘與沙灘的幾何尺寸彼此銜接，沒有懸空的走面', () => {
    assert.ok(ODAIBA_PARK_FORT.plateauRadius < ODAIBA_PARK_FORT.terraceRadius, '土壘半徑必須小於石垣頂面');
    assert.ok(ODAIBA_PARK_FORT.terraceRadius < ODAIBA_PARK_FORT.wallRadius, '石垣必須上窄下寬');
    assert.ok(ODAIBA_PARK_SURFACE.plateau - ODAIBA_PARK_SURFACE.terrace >= 0.9, '土壘高台太矮，俯瞰不了海灣');
    assert.ok(ODAIBA_PARK_FORT.wallRadius >= 9.5, '石垣半島不夠大，撐不起「大型台場公園」');
    assert.ok(ODAIBA_PARK_FORT.stair.steps >= 6 && ODAIBA_PARK_FORT.stair.width >= 2, '連續石階太窄或階數不足');
    // 金色沙灘必須從自由女神像正前方一路延伸到東北側防波堤，海灣中央最寬。
    assert.ok(ODAIBA_PARK_BEACH.minX <= -46, '沙灘沒有向西延伸到自由女神像正前方');
    assert.ok(ODAIBA_PARK_BEACH.maxX >= 44, '沙灘沒有連通到東北側防波堤');
    const widest = ODAIBA_PARK_BEACH.inlandZ - odaibaParkShoreZ((ODAIBA_PARK_BEACH.minX + ODAIBA_PARK_BEACH.maxX) / 2);
    assert.ok(widest > 6, `沙灘中央只有 ${widest.toFixed(2)}m 寬`);
    const surfaces = Object.values(ODAIBA_PARK_SURFACE)
      .filter((value) => value !== ODAIBA_PARK_SURFACE.water)
      .sort((a, b) => a - b);
    for (let index = 1; index < surfaces.length; index += 1) {
      assert.ok(surfaces[index] - surfaces[index - 1] >= 0.015, `地坪高度 ${surfaces[index - 1]} 與 ${surfaces[index]} 層差不足`);
    }
  });

  it('斜屋頂高度不低於牆身 0.45 倍，屋頂下緣咬住牆頂（零縫隙）', () => {
    const buildings = [
      { id: '候船室', width: ODAIBA_PARK_WAITING_ROOM.width, wall: ODAIBA_PARK_WAITING_ROOM.wallHeight, roof: ODAIBA_PARK_WAITING_ROOM.roofHeight },
      { id: '艇庫', width: ODAIBA_PARK_BOARD_SHED.width, wall: ODAIBA_PARK_BOARD_SHED.wallHeight, roof: ODAIBA_PARK_BOARD_SHED.roofHeight },
      { id: 'Marine House', width: ODAIBA_PARK_MARINE_HOUSE.width, wall: ODAIBA_PARK_MARINE_HOUSE.wallHeight, roof: ODAIBA_PARK_MARINE_HOUSE.roofHeight },
    ];
    for (const building of buildings) {
      assert.ok(building.roof >= building.wall * 0.45, `${building.id} 屋頂太扁`);
      assert.ok(building.wall + building.roof >= building.width * 0.7, `${building.id} 總高不足（會被壓成方塊）`);
    }
    assert.ok(ODAIBA_PARK_OFFICE.storeys === 2 && ODAIBA_PARK_OFFICE.floorHeight > 2, '管理事務所不是雙層量體');
    for (const path of [
      'src/features/world/engine/odaibaParkWaitingRoomParts.ts',
      'src/features/world/engine/odaibaParkOfficeParts.ts',
    ]) {
      const parts = read(path);
      assert.match(parts, /baseY: (wallTop|frame\.wallTopY)/, `屋頂沒有咬住牆頂（${path}）`);
    }
    const kit = read('src/features/world/engine/odaibaParkKit.ts');
    assert.match(kit, /const bottom = baseY - 0\.06/, '屋頂與牆頂之間留有縫隙');
    assert.match(kit, /GABLE_PRISM/, '山牆屋頂沒有實心本體（會透空）');
  });

  it('雙柱木牌：柱頂止於牌框下緣，文字不會被柱子擋住', () => {
    const kit = read('src/features/world/engine/odaibaParkKit.ts');
    assert.match(kit, /const boardBottomY = baseY \+ postHeight/, '牌框沒有架在柱頂上');
    assert.match(kit, /boardCenterY = boardBottomY \+ boardHeight \/ 2/, '牌框中心沒有依柱高推算');
    const signs = read('src/components/world/odaiba-park/OdaibaParkSigns.tsx');
    assert.match(signs, /FACADE_SIGN_TEXT_SAFE_WIDTH/, '牌面文字沒有讀 engine 的安全內邊距常數（會溢出牌框）');
    assert.match(signs, /facadeSignTextEmWidth/, '牌面文字沒有依逐字字寬自動縮字（全形日文會被切掉）');
  });

  it('沙盒內沒有任何固定 NPC 或對話劇情腳本（純造景）', () => {
    for (const file of SANDBOX_FILES) {
      const code = read(file)
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/^\s*\/\/.*$/gm, '');
      assert.doesNotMatch(code, /\bnpc\b|Npc|dialog|Dialogue|conversation|touristNpc/i, `${file} 仍留有 NPC 或對話腳本`);
      assert.doesNotMatch(code, /from '.*(npc|dialog)/i, `${file} 仍匯入 NPC 或對話模組`);
    }
    const scene = read('src/components/world/odaiba-park/OdaibaParkScene.tsx');
    assert.match(scene, /ExitPortal/, '沙盒缺少返回台場主島的出口光圈');
    const page = read('src/app/page.tsx');
    assert.match(page, /enterOdaibaPark/, '主島沒有進入沙盒的入口');
    assert.match(page, /exitOdaibaPark/, '沙盒沒有返回主島的出口');
  });

  it('3D 牌面一律日英雙語、英文版零中文殘留，HUD 文案繁中與英文同步', () => {
    const cjk = /[\u3400-\u9fff\u3040-\u30ff]/;
    for (const [key, entry] of Object.entries(ODAIBA_PARK_SIGNS)) {
      assert.equal(typeof entry.ja, 'string', `${key} 缺少日文牌面`);
      // 電子看板跑馬燈本身就是「日文＋英文」單一字串，不另外拆中文欄位。
      if (!('en' in entry)) continue;
      assert.equal(typeof entry.en, 'string', `${key} 缺少英文牌面`);
      assert.doesNotMatch(entry.en, cjk, `${key} 的英文牌面殘留中日文`);
    }
    for (const [key, entry] of Object.entries(ODAIBA_PARK_UI)) {
      if (typeof entry !== 'object' || !('en' in entry)) continue;
      assert.doesNotMatch(entry.en, cjk, `UI 文案 ${key} 的英文版殘留中文`);
      assert.ok(entry.zh.length > 0, `UI 文案 ${key} 缺少中文版`);
    }
    for (const district of Object.values(ODAIBA_PARK_UI.districts)) {
      assert.doesNotMatch(district.en, cjk, '分區提示的英文版殘留中文');
    }
    assert.equal(Object.keys(ODAIBA_PARK_UI.districts).length, 5, 'HUD 分區提示沒有同步五個分區');
  });

  it('單檔 ≤400 行，engine／data 維持純 TS（不引入 three 或 react）', () => {
    for (const file of [...ENGINE_FILES, ...SANDBOX_FILES]) {
      assert.ok(lines(file) <= 400, `${file} 超過 400 行（${lines(file)} 行）`);
    }
    for (const file of ENGINE_FILES) {
      const code = read(file);
      assert.doesNotMatch(code, /from 'three'|from 'react'|@react-three/, `${file} 引入了 three／react`);
    }
    assert.match(read('src/data/world/odaibaParkLayout.ts'), /ODAIBA_PARK_SURFACE/, '沙盒尺寸表沒有集中管理');
  });
});

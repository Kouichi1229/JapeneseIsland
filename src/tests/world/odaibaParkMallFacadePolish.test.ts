/**
 * 御台場第二輪精修單（2/2）幾何守門測試：兩棟百貨商場的 2F 出入口與立面招牌防遮擋。
 *
 * ⑤ AQUA CITY：二樓只剩門楣雨庇正上方「一塊」整合主招牌（舊版露台中央的藍色燈箱牌
 *    與上下疊牌全部移除），露台南側護欄精準在自動門前讓開缺口，傘桌改成正常比例並移到兩側；
 * ⑥ DECKS：招牌整塊外推到外牆木格柵最前方（`Z` 嚴格大於所有木料外緣），招牌區間內的
 *    直立與斜向木棍全部讓開，外牆補上深藍玻璃櫥窗與暖色壁燈；
 * ⑦ 全場 3D 牌面純日文＋英文、文字左右內邊距 ≥14%，所有變更檔案 ≤400 行且 engine 零 three／React。
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  ODAIBA_PARK_AQUA_CITY,
  ODAIBA_PARK_COLORS as C,
  ODAIBA_PARK_MALL_DOOR,
  ODAIBA_PARK_MALL_TERRACE,
  ODAIBA_PARK_SIGNS,
  ODAIBA_PARK_SURFACE,
} from '@/data/world/odaibaParkLayout';
import { odaibaParkSouthParts } from '@/features/world/engine/odaibaParkSouthParts';
import { odaibaParkMallFacadeParts } from '@/features/world/engine/odaibaParkMallFacadeParts';
import { odaibaParkMallTerraceParts, odaibaParkMallTerraceRuns } from '@/features/world/engine/odaibaParkMallTerraceParts';
import {
  odaibaParkMallDoorAudit,
  odaibaParkMallDoorFrame,
  odaibaParkMallTerraceGap,
} from '@/features/world/engine/odaibaParkMallDoor';
import {
  FACADE_SIGN_TEXT_PADDING,
  facadeSignBoardBox,
  facadeSignTextFit,
  facadeSignViewBox,
  odaibaParkDecksGrilleFrontZ,
  odaibaParkFacadeSignPose,
  odaibaParkFacadeSigns,
} from '@/features/world/engine/odaibaParkFacadeSigns';
import { lines, near, read, size, worldBoxes } from './odaibaParkPolishBoxes';

describe('御台場精修單 2／2：兩棟百貨商場 2F 出入口與立面招牌防遮擋', () => {
  it('AQUA CITY 二樓只剩門楣正上方「一塊」整合主招牌，露台中央留出進出動線', () => {
    assert.deepEqual(odaibaParkMallDoorAudit(), [], '二樓自動門與主招牌稽核未通過');
    const frame = odaibaParkMallDoorFrame();
    const sign = odaibaParkFacadeSignPose('aquaCity');
    assert.equal(odaibaParkFacadeSigns().filter((entry) => entry.id === 'aquaCity').length, 1, 'AQUA CITY 疊了不只一塊牌');
    assert.ok(near(sign.position[0], frame.centerX), '主招牌沒有對準門心');
    assert.ok(facadeSignBoardBox(sign).minY >= frame.canopy.topY, '主招牌沒有掛在門楣雨庇正上方');
    assert.ok(sign.width > frame.maxX - frame.minX, '主招牌沒有比門框寬（左右沒有內邊距）');
    // 露台中央（自動門正前方）不得有任何招牌、傘或桌椅。
    const corridor = 3.6;
    const terrace = worldBoxes(odaibaParkMallTerraceParts());
    const blockers = terrace.filter((entry) => {
      const box = entry.box;
      return box.min.y >= ODAIBA_PARK_MALL_TERRACE.deckY + 0.03
        && box.max.x > frame.centerX - corridor / 2 && box.min.x < frame.centerX + corridor / 2
        && box.max.z > ODAIBA_PARK_MALL_TERRACE.minZ && box.min.z < ODAIBA_PARK_MALL_TERRACE.maxZ;
    });
    assert.deepEqual(blockers.map((entry) => entry.color), [], 'AQUA CITY 二樓露台中央還有東西擋住自動門');
    // 咖啡座移到左右兩側，傘與桌都是正常比例。
    const spots = ODAIBA_PARK_MALL_TERRACE.spots;
    assert.equal(spots.length, 2, '露台咖啡座不是兩組');
    for (const [x] of spots) {
      assert.ok(Math.abs(x - frame.centerX) > corridor / 2, '咖啡座還擺在露台正中央');
    }
    const cafe = ODAIBA_PARK_MALL_TERRACE.cafe;
    assert.ok(cafe.parasolRadius <= 0.9, '遮陽傘還是巨型香菇傘');
    assert.ok(cafe.tableRadius <= 0.5 && cafe.tableTopY >= 0.7 && cafe.tableTopY <= 0.78, '咖啡桌比例失衡');
    assert.ok(cafe.backY - cafe.seatY >= 0.18, '椅子沒有靠背');
    // 舊版的獨立藍色燈箱牌已從場景與元件移除。
    const scene = read('src/components/world/odaiba-park/OdaibaParkScene.tsx');
    assert.doesNotMatch(scene, /OdaibaParkMallDoorSign/, '場景還掛著二樓門口的獨立燈箱牌');
    assert.doesNotMatch(read('src/components/world/odaiba-park/OdaibaParkSigns.tsx'), /export function OdaibaParkMallDoorSign/,
      '還留著二樓門口的獨立燈箱牌元件');
  });

  it('DECKS 招牌整塊外推到木格柵最前方，招牌區間內沒有任何木棍穿過', () => {
    const sign = odaibaParkFacadeSignPose('decks');
    const grilleFront = odaibaParkDecksGrilleFrontZ();
    assert.ok(sign.faceZ < grilleFront - 0.02, 'DECKS 招牌沒有推到木格柵之前');
    assert.ok(facadeSignBoardBox(sign).maxZ < grilleFront, 'DECKS 招牌還嵌在木格柵裡');
    // 實際片段：DECKS 的木格柵／立柱／木板帶全部在招牌之後，而且招牌區間沒有木棍。
    const boxes = [...worldBoxes(odaibaParkSouthParts()), ...worldBoxes(odaibaParkMallFacadeParts())];
    const grilleWood = boxes.filter((entry) => (entry.color === C.woodDark || entry.color === C.wood)
      && entry.box.min.y >= ODAIBA_PARK_SURFACE.ground - 0.1
      && entry.box.max.z > sign.faceZ - 0.01
      && entry.box.max.z < sign.mountZ + 0.4
      && entry.box.min.y < sign.position[1] + sign.height / 2
      && entry.box.max.y > sign.position[1] - sign.height / 2
      && entry.box.max.x > sign.position[0] - sign.width / 2 - 0.2
      && entry.box.min.x < sign.position[0] + sign.width / 2 + 0.2);
    // 牌面（faceZ）之前不得有任何木料；匾額背面之後的固定支架不算穿模。
    const crossing = grilleWood.filter((entry) => entry.box.min.z < sign.faceZ);
    assert.deepEqual(crossing.map((entry) => `${entry.color}@${entry.geometry}`), [], 'DECKS 招牌區間還有木棍穿過');
    // 木格柵在招牌上下分段讓開：招牌高度帶內不得有直立木料。
    const risers = boxes.filter((entry) => entry.color === C.woodDark
      && near(size(entry.box).x, 0.14, 0.01)
      && entry.box.max.y > sign.position[1] - sign.height / 2 + 0.02
      && entry.box.min.y < sign.position[1] + sign.height / 2 - 0.02
      && entry.box.min.x > sign.position[0] - sign.width / 2 - 0.1
      && entry.box.max.x < sign.position[0] + sign.width / 2 + 0.1);
    assert.deepEqual(risers.map((entry) => entry.color), [], 'DECKS 招牌後面還有直立木格柵穿過');
    // 外牆精緻化：深藍玻璃櫥窗與暖色壁燈。
    const showcase = boxes.filter((entry) => entry.color === '#2B5876');
    assert.ok(showcase.length >= 3, `DECKS 的深藍玻璃櫥窗只有 ${showcase.length} 片`);
    const lamps = boxes.filter((entry) => entry.color === C.lamp
      && entry.box.min.x > 27 && entry.box.max.x < 41 && entry.box.min.z > 13 && entry.box.max.z < 16);
    assert.ok(lamps.length >= 4, `DECKS 的暖色壁燈只有 ${lamps.length} 盞`);
  });

  it('AQUA CITY 二樓露台南側護欄精準在自動門前讓開缺口（其餘外緣仍完整閉合）', () => {
    const runs = odaibaParkMallTerraceRuns();
    const gap = odaibaParkMallTerraceGap();
    // 南側是兩段（門口缺口左右各一段），加上東西兩側共四段。
    assert.equal(runs.length, 4, '二樓木甲板露台護欄沒有在自動門前分段');
    for (const run of runs) {
      assert.equal(run.fromY, run.toY, '露台護欄不該有坡度');
      assert.equal(run.height, ODAIBA_PARK_MALL_TERRACE.railHeight, '露台護欄高度不一致');
      for (const point of [run.from, run.to]) {
        assert.ok(
          Math.abs(point[0] - ODAIBA_PARK_MALL_TERRACE.minX) < 1e-9
          || Math.abs(point[0] - ODAIBA_PARK_MALL_TERRACE.maxX) < 1e-9
          || Math.abs(point[1] - ODAIBA_PARK_MALL_TERRACE.maxZ) < 1e-9
          || Math.abs(point[0] - gap.minX) < 1e-9 || Math.abs(point[0] - gap.maxX) < 1e-9,
          `露台護欄端點（${point[0]}, ${point[1]}）沒有落在露台外緣或自動門缺口`,
        );
      }
    }
    const south = runs.filter((run) => Math.abs(run.from[1] - ODAIBA_PARK_MALL_TERRACE.maxZ) < 1e-9);
    const covered = south.reduce((sum, run) => sum + Math.abs(run.to[0] - run.from[0]), 0);
    const expected = ODAIBA_PARK_MALL_TERRACE.maxX - ODAIBA_PARK_MALL_TERRACE.minX - (gap.maxX - gap.minX);
    assert.ok(Math.abs(covered - expected) < 1e-9, '南側護欄沒有精準在自動門前讓開缺口');
    // 缺口比門框更寬：玩家（半徑 0.32）可以筆直走進二樓連絡口。
    assert.ok(gap.maxX - gap.minX >= ODAIBA_PARK_MALL_DOOR.width + 0.3, '自動門前護欄缺口太窄');
    // 北端（接 Sky Walk 那側）仍然完全留空當出入口。
    assert.equal(runs.some((run) => Math.abs(run.from[1] - ODAIBA_PARK_MALL_TERRACE.minZ) < 1e-9
      && Math.abs(run.to[1] - ODAIBA_PARK_MALL_TERRACE.minZ) < 1e-9), false, '露台北端被封住');
  });

  it('全場立面匾額都保持日文＋英文、文字左右內邊距 ≥14%（不會切字）', () => {
    const signs = odaibaParkFacadeSigns();
    assert.equal(signs.length, 6, '立面匾額數量不符');
    for (const sign of signs) {
      assert.ok(near(Math.abs(sign.yaw), Math.PI), `${sign.id} 的牌面沒有正對步道`);
      const view = facadeSignViewBox(sign);
      assert.ok(view.maxZ > view.minZ, `${sign.id} 的視野盒方向錯誤`);
    }
    for (const label of [ODAIBA_PARK_SIGNS.waitingRoom, ODAIBA_PARK_SIGNS.office, ODAIBA_PARK_SIGNS.boardShed,
      ODAIBA_PARK_SIGNS.marineHouse, ODAIBA_PARK_SIGNS.aquaCity, ODAIBA_PARK_SIGNS.decks]) {
      for (const [key, size] of [['ja', 0.34], ['en', 0.17]] as const) {
        const { paddingRatio, fit } = facadeSignTextFit({ characters: [...String(label[key])].length, size });
        assert.ok(paddingRatio >= FACADE_SIGN_TEXT_PADDING - 1e-9, `${label.en} 的左右內邊距只有 ${(paddingRatio * 100).toFixed(1)}%`);
        assert.ok(fit > 0.5, `${label.en} 的字級被壓得太小`);
      }
      assert.equal('zh' in label, true, '牌面資料缺少中文對照欄位（HUD 用）');
    }
    // 元件與 engine 的自動縮字算式必須是同一組（安全內邊距常數、逐字字寬、字型量測保底）。
    const component = read('src/components/world/odaiba-park/OdaibaParkSigns.tsx');
    assert.match(component, /FACADE_SIGN_TEXT_SAFE_WIDTH/, '牌面文字沒有讀 engine 的安全內邊距常數');
    assert.match(component, /facadeSignTextEmWidth/, '牌面文字沒有依逐字字寬自動縮字');
    assert.match(component, /facadeSignTextEmWidth\(line\.text\) \* height \* line\.size/, '元件與 engine 的字寬比不一致');
    assert.match(component, /measureText/, '元件沒有用字型實際寬度做最後收邊（全形字可能壓線）');
    assert.doesNotMatch(component, /label\.zh|entry\.zh/, '3D 牌面仍在畫中文');
  });

  it('新增與修改的檔案 ≤400 行，engine／data 維持純 TS（零 three／React）', () => {
    for (const path of [
      'src/features/world/engine/odaibaParkFacadeSigns.ts',
      'src/features/world/engine/odaibaParkBoardShedPlan.ts',
      'src/features/world/engine/odaibaParkBoardShedParts.ts',
      'src/features/world/engine/odaibaParkBeachParts.ts',
      'src/features/world/engine/odaibaParkOfficeParts.ts',
      'src/features/world/engine/odaibaParkOfficeStair.ts',
      'src/features/world/engine/odaibaParkMallDoor.ts',
      'src/features/world/engine/odaibaParkMallFacadeParts.ts',
      'src/features/world/engine/odaibaParkMallTerraceParts.ts',
      'src/features/world/engine/odaibaParkSouthParts.ts',
      'src/features/world/engine/odaibaParkCollision.ts',
      'src/features/world/engine/odaibaParkForest.ts',
      'src/data/world/odaibaParkLayout.ts',
      'src/data/world/odaibaParkStructures.ts',
      'src/components/world/odaiba-park/OdaibaParkSigns.tsx',
      'src/components/world/odaiba-park/OdaibaParkScene.tsx',
    ]) {
      assert.ok(lines(path) <= 400, `${path} 超過 400 行（${lines(path)} 行）`);
    }
    for (const path of [
      'src/features/world/engine/odaibaParkFacadeSigns.ts',
      'src/features/world/engine/odaibaParkBoardShedPlan.ts',
      'src/features/world/engine/odaibaParkBoardShedParts.ts',
    ]) {
      const code = read(path);
      assert.doesNotMatch(code, /from 'three'|from '@react-three|from 'react'/, `${path} 引入了 three／React`);
    }
    // 純造景：沙盒內不得出現固定 NPC 或對話劇情。
    for (const path of [
      'src/features/world/engine/odaibaParkFacadeSigns.ts',
      'src/features/world/engine/odaibaParkBoardShedPlan.ts',
      'src/features/world/engine/odaibaParkBoardShedParts.ts',
    ]) {
      assert.doesNotMatch(read(path), /\bnpc\b|dialog|Dialogue/i, `${path} 出現 NPC 或對話腳本`);
    }
    assert.ok(ODAIBA_PARK_AQUA_CITY.height > 6, 'AQUA CITY 量體被改壞');
    assert.ok(ODAIBA_PARK_MALL_DOOR.canopy.width > ODAIBA_PARK_MALL_DOOR.width, '門楣雨庇沒有比門框寬');
  });
});

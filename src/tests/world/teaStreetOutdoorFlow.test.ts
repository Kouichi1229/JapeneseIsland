import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  MACHIYA_ROW,
  TEA_STREET,
  TEA_STREET_LAMPS,
  TEA_STREET_OBSTACLES,
  TEA_STREET_SHOP_STATIONS,
  TEA_STREET_STATIONS,
  teaStreetStationAtZ,
} from '@/features/world/engine/teaStreetLayout';
import {
  TEA_STREET_DOOR_HIT,
  TEA_STREET_NOREN,
  TEA_STREET_SHOP_FRONTS,
  TEA_STREET_SIGNBOARD,
  TEA_STREET_WASHI_SIGN_Z,
  teaStreetShopFrontOf,
} from '@/features/world/engine/teaStreetShopFronts';
import {
  TEA_STREET_GUIDE_ARROW,
  guideArrowAnchor,
  guideArrowOffset,
  guideArrowStation,
} from '@/features/world/engine/teaStreetGuideArrow';
import {
  TEA_STREET_BOARD,
  TEA_STREET_BOARD_APPROACH,
  TEA_STREET_BOARD_FOCUS,
  TEA_STREET_FRIEND,
  boardFocusBlend,
  boardFocusCamera,
  boardFocusDistance,
  boardFocusEase,
  boardFocusEntered,
  boardFocusLeft,
} from '@/features/world/engine/teaStreetBoardFocus';

const ROOT = join(__dirname, '../../..');

describe('茶街室外清理與街面標示', () => {
  it('街上只剩路燈與佈告板的碰撞圓，店面擺設全部收進室內', () => {
    assert.equal(TEA_STREET_OBSTACLES.length, TEA_STREET_LAMPS.length + 1);
    assert.deepEqual(
      TEA_STREET_OBSTACLES.filter((item) => !TEA_STREET_LAMPS.some((lamp) => lamp.x === item.x && lamp.z === item.z)),
      [{ x: -1.55, z: -18, radius: 0.5 }],
    );
    for (const obstacle of TEA_STREET_OBSTACLES) {
      assert.ok(obstacle.x < 0, '店面一側（x > 0）不得再有戶外擺設');
    }
  });

  it('四間店面只留街面標示，店員模組檔案已移除', () => {
    assert.deepEqual(TEA_STREET_SHOP_STATIONS.map((station) => station.id), ['wagashi', 'tea-house', 'inn', 'meeting']);
    assert.equal(existsSync(join(ROOT, 'src/components/world/tea-street/TeaStreetShopActors.tsx')), false);
    const stations = readFileSync(join(ROOT, 'src/components/world/tea-street/TeaStreetStations.tsx'), 'utf8');
    for (const removed of ['WagashiShop', 'TeaHouse', 'MeetingArea', 'ShopNpc', 'Inn(']) {
      assert.equal(stations.includes(removed), false, `街上不得再出現 ${removed}`);
    }
  });

  it('四塊匾額字樣與站點 z 一一對齊', () => {
    assert.deepEqual(TEA_STREET_SHOP_FRONTS.map((front) => front.signJa), ['和菓子処', '茶屋', '町家旅館', '老舖商談処']);
    for (const front of TEA_STREET_SHOP_FRONTS) {
      const station = TEA_STREET_STATIONS.find((entry) => entry.id === front.id);
      assert.ok(station);
      assert.equal(front.z, station.z);
      assert.equal(teaStreetStationAtZ(front.z), front.id);
      assert.ok(front.signEn.length > 0);
    }
    assert.equal(teaStreetShopFrontOf('board'), null, '佈告欄沒有町家店面');
  });

  it('匾額緊貼一樓屋簷木構，不懸空也不斜插', () => {
    const top = TEA_STREET_SIGNBOARD.y + TEA_STREET_SIGNBOARD.height / 2;
    const bottom = TEA_STREET_SIGNBOARD.y - TEA_STREET_SIGNBOARD.height / 2;
    assert.ok(top <= MACHIYA_ROW.smallEaveY + 1e-9, '匾額上緣不得高過一樓屋簷');
    assert.ok(MACHIYA_ROW.smallEaveY - top < 0.08, '匾額要貼住屋簷，不能吊在半空中');
    assert.ok(TEA_STREET_SIGNBOARD.railY <= MACHIYA_ROW.smallEaveY, '吊掛橫樑要鎖在屋簷下方');
    assert.ok(TEA_STREET_SIGNBOARD.x < MACHIYA_ROW.facadeX, '匾額掛在立面之外（街道側）');
    assert.ok(TEA_STREET_SIGNBOARD.width <= MACHIYA_ROW.unitWidth - 0.6, '匾額不得超出單一町家面寬');
    assert.ok(bottom > 1.6, '匾額要在一樓門楣上方');
  });

  it('直式燈箱招牌錯開橫式匾額，兩種招牌不會互相穿插', () => {
    for (const z of TEA_STREET_WASHI_SIGN_Z) {
      for (const front of TEA_STREET_SHOP_FRONTS) {
        assert.ok(
          Math.abs(z - front.z) > TEA_STREET_SIGNBOARD.width / 2 + 0.4,
          `燈箱 ${z} 和 ${front.id} 的匾額重疊`,
        );
      }
    }
  });

  it('暖簾掛在匾額下方，拉門熱區整片蓋住店面開口', () => {
    const norenTop = TEA_STREET_NOREN.y + TEA_STREET_NOREN.height / 2;
    const signBottom = TEA_STREET_SIGNBOARD.y - TEA_STREET_SIGNBOARD.height / 2;
    assert.ok(norenTop <= signBottom + 1e-9, '暖簾不得疊在匾額上');
    assert.ok(TEA_STREET_NOREN.x < MACHIYA_ROW.facadeX);
    assert.equal(TEA_STREET_NOREN.offsets.length, 3);
    const hitTop = TEA_STREET_DOOR_HIT.y + TEA_STREET_DOOR_HIT.height / 2;
    const hitBottom = TEA_STREET_DOOR_HIT.y - TEA_STREET_DOOR_HIT.height / 2;
    assert.ok(hitBottom <= 0.7 && hitTop >= norenTop, '熱區要從門板下緣一路蓋到暖簾');
    assert.ok(TEA_STREET_DOOR_HIT.width >= TEA_STREET_NOREN.offsets.length * TEA_STREET_NOREN.width);
  });
});

describe('懸浮金色 ▼ 指引箭頭', () => {
  it('只掛在當前目標店舖，佈告欄與已完成站點不掛', () => {
    assert.equal(guideArrowStation('wagashi'), 'wagashi');
    assert.equal(guideArrowStation('meeting'), 'meeting');
    assert.equal(guideArrowStation('board'), null);
    assert.equal(guideArrowStation(null), null);
  });

  it('箭頭在門前光圈正上方緩慢上下浮動', () => {
    const [x, y, z] = guideArrowAnchor('wagashi');
    const station = TEA_STREET_STATIONS.find((entry) => entry.id === 'wagashi');
    assert.deepEqual([x, z], station?.marker);
    assert.ok(y > 1.2 && y < 2.4, '箭頭要浮在光圈上方、玩家視線高度');
    let lowest = Infinity;
    let highest = -Infinity;
    for (let t = 0; t < TEA_STREET_GUIDE_ARROW.bobSeconds; t += 0.02) {
      const offset = guideArrowOffset(t);
      assert.ok(offset >= -1e-9 && offset <= TEA_STREET_GUIDE_ARROW.bobAmplitude + 1e-9);
      lowest = Math.min(lowest, offset);
      highest = Math.max(highest, offset);
    }
    assert.equal(lowest, 0);
    assert.ok(Math.abs(highest - TEA_STREET_GUIDE_ARROW.bobAmplitude) < 1e-9);
    assert.ok(Math.abs(guideArrowOffset(0) - guideArrowOffset(TEA_STREET_GUIDE_ARROW.bobSeconds)) < 1e-9, '浮動要無縫循環');
  });
});

describe('河岸佈告欄純戶外互動', () => {
  it('對焦機位站在街道上，看向佈告欄與河景', () => {
    const { position, target } = boardFocusCamera();
    assert.ok(Math.abs(position[0]) <= TEA_STREET.walkMaxX + 0.3, '機位在街道走廊內');
    assert.ok(position[1] > 1.6 && position[1] < 4, '機位略高於玩家');
    assert.ok(position[2] > TEA_STREET_BOARD.z, '機位在佈告欄的街道側');
    const distance = Math.hypot(target[0] - TEA_STREET_BOARD.x, target[2] - TEA_STREET_BOARD.z);
    assert.ok(distance < 1.2, '視線落點就在佈告欄上');
    assert.ok(target[1] > 1 && target[1] < 2, '視線落在佈告欄中段');
  });

  it('走近才對焦、離開外圈才收鏡', () => {
    assert.ok(TEA_STREET_BOARD_FOCUS.leaveRadius > TEA_STREET_BOARD_FOCUS.enterRadius);
    assert.equal(boardFocusEntered(TEA_STREET_BOARD.x, TEA_STREET_BOARD.z), true);
    assert.equal(boardFocusLeft(TEA_STREET_BOARD.x, TEA_STREET_BOARD.z), false);
    assert.equal(boardFocusEntered(1.5, -14), false);
    assert.equal(boardFocusLeft(1.5, -14), true);
    assert.ok(boardFocusDistance(0, -18) > 0);
    for (const [x, z] of [TEA_STREET_BOARD_APPROACH, [TEA_STREET_FRIEND.x, TEA_STREET_FRIEND.z]]) {
      assert.ok(boardFocusEntered(x, z), `對焦點 ${x},${z} 必須落在感應圈內`);
    }
  });

  it('對焦權重收斂到 0／1，插值曲線兩端平滑', () => {
    let blend = 0;
    for (let step = 0; step < 200; step += 1) blend = boardFocusBlend(blend, true, 1 / 60);
    assert.equal(blend, 1);
    for (let step = 0; step < 200; step += 1) blend = boardFocusBlend(blend, false, 1 / 60);
    assert.equal(blend, 0);
    assert.equal(boardFocusEase(0), 0);
    assert.equal(boardFocusEase(1), 1);
    assert.ok(Math.abs(boardFocusEase(0.5) - 0.5) < 1e-9);
  });

  it('朋友站在佈告欄旁，面向街道且不與佈告欄柱子穿模', () => {
    const distance = Math.hypot(TEA_STREET_FRIEND.x - TEA_STREET_BOARD.x, TEA_STREET_FRIEND.z - TEA_STREET_BOARD.z);
    assert.ok(distance > 0.9 && distance < 2.4, '朋友要站在佈告欄旁邊，不能站進柱子裡');
    assert.ok(TEA_STREET_FRIEND.x > TEA_STREET.walkMinX && TEA_STREET_FRIEND.x < TEA_STREET.walkMaxX);
    assert.ok(Math.abs(TEA_STREET_FRIEND.facing) < Math.PI / 2, '朋友面向街道（+X／+Z）');
    assert.ok(TEA_STREET_FRIEND.shadowRadius > 0.2);
  });
});

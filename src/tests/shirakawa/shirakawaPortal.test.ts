import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { islands } from '@/data/islands';
import { SHIRAKAWA_INTERIOR_EXIT, SHIRAKAWA_ISLAND_PORTAL } from '@/data/shirakawa/portal';
import {
  SHIRAKAWA_INTERIOR_SEATS,
  SHIRAKAWA_IRORI,
  SHIRAKAWA_ROOM,
} from '@/features/shirakawa/engine/shirakawaInterior';
import {
  shirakawaInteriorExitArrowOffset,
  shirakawaInteriorExitDistance,
  shirakawaInteriorExitReached,
} from '@/features/shirakawa/engine/shirakawaInteriorExit';
import {
  shirakawaPortalArrowOffset,
  shirakawaPortalDistance,
  shirakawaPortalReached,
  shirakawaPortalSignPoint,
} from '@/features/shirakawa/engine/shirakawaPortal';
import { pointInRect } from '@/features/shirakawa/engine/shirakawaGeometry';

const ROOT = join(__dirname, '../../..');

describe('假設與條件島「合掌村實境體驗」冠木門入口', () => {
  const island = islands.find((entry) => entry.id === 'condition-island');
  const radius = island?.radius ?? 10.5;
  const spawn = { x: 0, z: radius * 0.62 };

  it('冠木門立在登島大圓形雪地廣場正前方，一登島就在眼前', () => {
    assert.equal(SHIRAKAWA_ISLAND_PORTAL.x, 0, '入口必須立在廣場中軸線上');
    assert.ok(SHIRAKAWA_ISLAND_PORTAL.z > 0, '入口要在島心與登島落點之間');
    assert.ok(SHIRAKAWA_ISLAND_PORTAL.z < spawn.z, '入口要在登島落點前方');
    const distance = Math.hypot(spawn.x - SHIRAKAWA_ISLAND_PORTAL.x, spawn.z - SHIRAKAWA_ISLAND_PORTAL.z);
    assert.ok(distance > SHIRAKAWA_ISLAND_PORTAL.triggerRadius + 0.5, '登島落點離光圈太近，一落地就會被傳送');
    assert.ok(distance < 4.2, '入口離登島落點太遠，登島看不到');
  });

  it('走進光圈才算傳送，冠木門與光圈都不擋住三個打卡點', () => {
    assert.equal(shirakawaPortalReached(SHIRAKAWA_ISLAND_PORTAL.x, SHIRAKAWA_ISLAND_PORTAL.z), true);
    assert.equal(shirakawaPortalReached(SHIRAKAWA_ISLAND_PORTAL.x + SHIRAKAWA_ISLAND_PORTAL.triggerRadius + 0.1, SHIRAKAWA_ISLAND_PORTAL.z), false);
    assert.ok(shirakawaPortalDistance(SHIRAKAWA_ISLAND_PORTAL.x, SHIRAKAWA_ISLAND_PORTAL.z) === 0);

    assert.ok(island, '找不到假設與條件島');
    for (const spot of island.spots) {
      const distance = Math.hypot(spot.offset[0] - SHIRAKAWA_ISLAND_PORTAL.x, spot.offset[1] - SHIRAKAWA_ISLAND_PORTAL.z);
      assert.ok(distance > 1.6, `${spot.id} 與冠木門重疊（${distance.toFixed(2)}m）`);
    }
  });

  it('門柱、橫樑、覆雪帽、橫匾與燈籠由下而上不互相穿插', () => {
    const P = SHIRAKAWA_ISLAND_PORTAL;
    const lintelBottom = P.lintelY - P.lintelHeight / 2;
    const plaqueTop = P.plaqueY + P.plaqueHeight / 2;
    const plaqueBottom = P.plaqueY - P.plaqueHeight / 2;
    const lanternTop = P.lanternY + P.lanternHeight / 2;
    assert.ok(P.postHeight > P.lintelY, '門柱要撐到橫樑上方');
    assert.ok(P.snowCapY > P.lintelY + P.lintelHeight / 2, '覆雪帽要壓在橫樑上');
    assert.ok(P.lintelWidth > P.plaqueWidth, '橫匾要比橫樑窄');
    assert.ok(plaqueTop <= lintelBottom + 1e-9, '橫匾插進橫樑');
    assert.ok(lanternTop <= plaqueBottom + 1e-9, '燈籠壓到橫匾');
    assert.ok(P.lanternZ > P.plaqueDepth / 2 + P.lanternDepth / 2, '燈籠要掛在橫樑正面');
    assert.ok(P.postGap * 2 > P.triggerRadius * 2, '門洞要寬到讓玩家走進去');
  });

  it('地面是雙環暖金光圈，走進光圈或點箭頭都能傳送', () => {
    const P = SHIRAKAWA_ISLAND_PORTAL;
    assert.equal(P.rings.length, 2);
    assert.ok(P.rings[1].inner > P.rings[0].outer, '雙環光圈不能重疊');
    assert.ok(P.rings[1].outer <= P.triggerRadius + 0.2, '外環要落在傳送範圍內');
    assert.ok(P.haloRadius >= P.triggerRadius, '底光要蓋住整個傳送範圍');
    assert.equal(shirakawaPortalArrowOffset(0), 0);
    assert.ok(Math.abs(shirakawaPortalArrowOffset(P.bobSeconds / 2) - P.bobAmplitude) < 1e-9);
    assert.ok(Math.abs(shirakawaPortalArrowOffset(P.bobSeconds)) < 1e-9);
    assert.ok(P.arrowBaseY > 0.8 && P.arrowBaseY < P.postHeight, '金色箭頭要浮在門洞中央');
  });

  it('冠木門立在光圈後方 signOffset 處', () => {
    const [signX, signZ] = shirakawaPortalSignPoint();
    const offset = Math.hypot(signX - SHIRAKAWA_ISLAND_PORTAL.x, signZ - SHIRAKAWA_ISLAND_PORTAL.z);
    assert.ok(Math.abs(offset - SHIRAKAWA_ISLAND_PORTAL.signOffset) < 1e-9);
  });

  it('入口不再有刺眼白球與重複的懸浮文字膠囊', () => {
    const source = readFileSync(join(ROOT, 'src/components/world/scenes/shirakawaPortal.tsx'), 'utf8');
    assert.equal(source.includes('GlowOrb'), false, '入口仍掛著發光球體');
    assert.equal(source.includes('portal-label'), false, '入口仍有重複的懸浮文字膠囊');
    assert.equal(source.includes('shirakawa-portal-board'), false, '入口仍留著舊的直式木牌');
    assert.match(source, /copy\.entryTitle/, '橫匾文字要吃語系文案');
    assert.match(source, /plaque/, '橫匾必須是 3D 貼圖牌面');
  });
});

describe('和田家室內出口光圈雙保險', () => {
  it('出口光圈在房間內、不壓到圍爐裏與坐墊', () => {
    const { x, z } = SHIRAKAWA_INTERIOR_EXIT;
    assert.ok(Math.abs(x) < SHIRAKAWA_ROOM.width / 2 - SHIRAKAWA_INTERIOR_EXIT.ringOuter);
    assert.ok(Math.abs(z) < SHIRAKAWA_ROOM.depth / 2 - SHIRAKAWA_INTERIOR_EXIT.ringOuter);
    const iroriSize = SHIRAKAWA_IRORI.size + 0.36;
    assert.equal(pointInRect(x, z, { x: SHIRAKAWA_IRORI.x, z: SHIRAKAWA_IRORI.z, width: iroriSize, depth: iroriSize }, SHIRAKAWA_INTERIOR_EXIT.ringOuter), false);
    SHIRAKAWA_INTERIOR_SEATS.forEach((seat, index) => {
      assert.equal(
        pointInRect(x, z, { x: seat.x, z: seat.z, width: 0.78, depth: 0.78 }, SHIRAKAWA_INTERIOR_EXIT.ringOuter),
        false,
        `出口光圈壓到第 ${index + 1} 張坐墊`,
      );
    });
  });

  it('踩進出口光圈或點擊箭頭都能走出和田家', () => {
    assert.equal(shirakawaInteriorExitReached(SHIRAKAWA_INTERIOR_EXIT.x, SHIRAKAWA_INTERIOR_EXIT.z), true);
    assert.equal(shirakawaInteriorExitReached(SHIRAKAWA_INTERIOR_EXIT.x + 1.2, SHIRAKAWA_INTERIOR_EXIT.z), false);
    assert.ok(shirakawaInteriorExitDistance(SHIRAKAWA_INTERIOR_EXIT.x, SHIRAKAWA_INTERIOR_EXIT.z) === 0);
    assert.equal(shirakawaInteriorExitArrowOffset(0), 0);
    assert.ok(Math.abs(shirakawaInteriorExitArrowOffset(SHIRAKAWA_INTERIOR_EXIT.bobSeconds / 2) - SHIRAKAWA_INTERIOR_EXIT.bobAmplitude) < 1e-9);
  });

  it('出口光圈遠離女將站位，兩者不會重疊', () => {
    const hostess = { x: 2.2, z: 1.2 };
    const distance = Math.hypot(hostess.x - SHIRAKAWA_INTERIOR_EXIT.x, hostess.z - SHIRAKAWA_INTERIOR_EXIT.z);
    assert.ok(distance > 1.2, `女將離出口太近（${distance.toFixed(2)}m）`);
  });
});

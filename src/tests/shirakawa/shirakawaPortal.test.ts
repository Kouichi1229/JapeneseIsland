import assert from 'node:assert/strict';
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

describe('假設與條件島「合掌村へ」傳送光圈', () => {
  it('走進光圈才算傳送，站牌與光圈都不擋住三個打卡點', () => {
    assert.equal(shirakawaPortalReached(SHIRAKAWA_ISLAND_PORTAL.x, SHIRAKAWA_ISLAND_PORTAL.z), true);
    assert.equal(shirakawaPortalReached(SHIRAKAWA_ISLAND_PORTAL.x + SHIRAKAWA_ISLAND_PORTAL.triggerRadius + 0.1, SHIRAKAWA_ISLAND_PORTAL.z), false);
    assert.ok(shirakawaPortalDistance(SHIRAKAWA_ISLAND_PORTAL.x, SHIRAKAWA_ISLAND_PORTAL.z) === 0);

    const island = islands.find((entry) => entry.id === 'condition-island');
    assert.ok(island, '找不到假設與條件島');
    const radius = island.radius ?? 10.5;
    // 登島落點在光圈外，玩家一落地不會立刻被傳送走。
    const spawn = { x: 0, z: radius * 0.62 };
    assert.ok(
      Math.hypot(spawn.x - SHIRAKAWA_ISLAND_PORTAL.x, spawn.z - SHIRAKAWA_ISLAND_PORTAL.z)
        > SHIRAKAWA_ISLAND_PORTAL.triggerRadius + 0.5,
      '登島落點離光圈太近',
    );
    // 三座合掌屋、展望台與吊橋打卡點都不被站牌擋住。
    for (const spot of island.spots) {
      const distance = Math.hypot(spot.offset[0] - SHIRAKAWA_ISLAND_PORTAL.x, spot.offset[1] - SHIRAKAWA_ISLAND_PORTAL.z);
      assert.ok(distance > 1.6, `${spot.id} 與站牌重疊（${distance.toFixed(2)}m）`);
    }
  });

  it('站牌立在光圈後方，箭頭上下平滑浮動', () => {
    const [signX, signZ] = shirakawaPortalSignPoint();
    const offset = Math.hypot(signX - SHIRAKAWA_ISLAND_PORTAL.x, signZ - SHIRAKAWA_ISLAND_PORTAL.z);
    assert.ok(Math.abs(offset - SHIRAKAWA_ISLAND_PORTAL.signOffset) < 1e-9);
    assert.equal(shirakawaPortalArrowOffset(0), 0);
    assert.ok(Math.abs(shirakawaPortalArrowOffset(SHIRAKAWA_ISLAND_PORTAL.bobSeconds / 2) - SHIRAKAWA_ISLAND_PORTAL.bobAmplitude) < 1e-9);
    assert.ok(Math.abs(shirakawaPortalArrowOffset(SHIRAKAWA_ISLAND_PORTAL.bobSeconds)) < 1e-9);
  });

  it('站牌貼齊地面：底座與牌面高度都在資料層固定', () => {
    assert.ok(SHIRAKAWA_ISLAND_PORTAL.postHeight > SHIRAKAWA_ISLAND_PORTAL.boardCenterY);
    assert.ok(SHIRAKAWA_ISLAND_PORTAL.headerY > SHIRAKAWA_ISLAND_PORTAL.boardCenterY);
    assert.ok(SHIRAKAWA_ISLAND_PORTAL.headerWidth > SHIRAKAWA_ISLAND_PORTAL.boardWidth);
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

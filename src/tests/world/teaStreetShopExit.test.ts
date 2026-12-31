import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  SHOP_INTERIOR_IDS,
  getShopInterior,
  resolveShopInteriorPosition,
} from '@/features/world/engine/teaStreetShopInteriors';
import {
  SHOP_EXIT_PEEK,
  SHOP_EXIT_PORTAL,
  shopExitArrowOffset,
  shopExitCamera,
  shopExitDistance,
  shopExitPeekWeight,
  shopExitPoint,
  shopExitReached,
} from '@/features/world/engine/teaStreetShopExit';

describe('金澤茶街・店內門口出口光圈', () => {
  it('四間店都有出口光圈，位置在走道靠門口一端的正中央', () => {
    for (const id of SHOP_INTERIOR_IDS) {
      const shop = getShopInterior(id);
      const [x, z] = shopExitPoint(id);
      assert.ok(x >= shop.walk.minX && x <= shop.walk.maxX, `${id} 光圈 x 在走道內`);
      assert.ok(z >= shop.walk.minZ && z <= shop.walk.maxZ, `${id} 光圈 z 在走道內`);
      assert.ok(x < (shop.walk.minX + shop.walk.maxX) / 2, `${id} 光圈靠門口一側`);
      assert.ok(Math.abs(z - shop.doorZ) < 0.4, `${id} 光圈在門口正前方`);
    }
  });

  it('光圈不壓在座位上，玩家也不會一進店就被送出門', () => {
    for (const id of SHOP_INTERIOR_IDS) {
      const shop = getShopInterior(id);
      const [x, z] = shopExitPoint(id);
      for (const seat of shop.seats) {
        assert.ok(
          Math.hypot(seat.x - x, seat.z - z) > seat.radius + SHOP_EXIT_PORTAL.ringOuter,
          `${id} 光圈壓到座位`,
        );
      }
      assert.ok(
        shopExitDistance(id, shop.spawn[0], shop.spawn[1]) > SHOP_EXIT_PORTAL.triggerRadius,
        `${id} 進店落點不可以直接觸發出口`,
      );
      assert.equal(shopExitReached(id, shop.spawn[0], shop.spawn[1]), false);
      assert.equal(shopExitReached(id, shop.walk.maxX, shop.walk.maxZ), false, '櫃檯前不會誤觸');
    }
  });

  it('踩進光圈才算走出店面，光圈中心一定觸發', () => {
    for (const id of SHOP_INTERIOR_IDS) {
      const [x, z] = shopExitPoint(id);
      assert.equal(shopExitReached(id, x, z), true);
      assert.equal(shopExitReached(id, x + SHOP_EXIT_PORTAL.triggerRadius * 0.9, z), true);
      assert.equal(shopExitReached(id, x + SHOP_EXIT_PORTAL.triggerRadius + 0.05, z), false);
      // 光圈本身就在走道內：玩家走得到，不必穿牆。
      const [clampedX, clampedZ] = resolveShopInteriorPosition(id, x, z);
      assert.ok(Math.hypot(clampedX - x, clampedZ - z) < 1e-9, `${id} 光圈位置必須是可走到的`);
    }
  });

  it('進店落點不會把鏡頭轉向門口，走過去才轉', () => {
    for (const id of SHOP_INTERIOR_IDS) {
      const shop = getShopInterior(id);
      const spawnDistance = shopExitDistance(id, shop.spawn[0], shop.spawn[1]);
      assert.ok(shopExitPeekWeight(spawnDistance) < 0.15, `${id} 進店落點不該已經轉向門口`);
      assert.ok(spawnDistance > SHOP_EXIT_PORTAL.triggerRadius, `${id} 落點不可以直接踩進光圈`);
    }
  });

  it('走近門口鏡頭才轉向門洞，離開就收回', () => {
    assert.equal(shopExitPeekWeight(SHOP_EXIT_PEEK.enterRadius + 0.5), 0);
    assert.equal(shopExitPeekWeight(SHOP_EXIT_PEEK.fullRadius), 1);
    assert.equal(shopExitPeekWeight(0), 1);
    let previous = -1;
    for (let distance = SHOP_EXIT_PEEK.enterRadius; distance >= 0; distance -= 0.05) {
      const weight = shopExitPeekWeight(distance);
      assert.ok(weight >= previous - 1e-9, '越靠近門口權重越大');
      assert.ok(weight >= 0 && weight <= 1);
      previous = weight;
    }
  });

  it('門口機位站在店內、看向門洞，光圈與箭頭都在畫面裡', () => {
    for (const id of SHOP_INTERIOR_IDS) {
      const shop = getShopInterior(id);
      const { position, target } = shopExitCamera(id);
      assert.ok(position[0] > shop.minX && position[0] < shop.maxX, `${id} 機位在房間內`);
      assert.ok(position[2] > shop.minZ && position[2] < shop.maxZ, `${id} 機位在房間內`);
      assert.ok(position[1] > 1.5 && position[1] < shop.ceilingY, `${id} 機位高於玩家、低於天花板`);
      assert.ok(target[0] < position[0], `${id} 鏡頭朝門口看`);
      const [exitX, exitZ] = shopExitPoint(id);
      assert.ok(Math.abs(target[2] - exitZ) < 1.2, `${id} 視線落點就在光圈附近`);
      assert.ok(exitX > target[0], `${id} 光圈落在鏡頭前方`);
    }
  });

  it('懸浮金色 ▼ 在光圈上方上下浮動，週期無縫循環', () => {
    let lowest = Infinity;
    let highest = -Infinity;
    for (let t = 0; t < SHOP_EXIT_PORTAL.bobSeconds; t += 0.02) {
      const offset = shopExitArrowOffset(t);
      assert.ok(offset >= -1e-9 && offset <= SHOP_EXIT_PORTAL.bobAmplitude + 1e-9);
      lowest = Math.min(lowest, offset);
      highest = Math.max(highest, offset);
    }
    assert.equal(lowest, 0);
    assert.ok(Math.abs(highest - SHOP_EXIT_PORTAL.bobAmplitude) < 1e-9);
    assert.ok(
      Math.abs(shopExitArrowOffset(0) - shopExitArrowOffset(SHOP_EXIT_PORTAL.bobSeconds)) < 1e-9,
      '浮動要無縫循環',
    );
    assert.ok(SHOP_EXIT_PORTAL.arrowBaseY > 1 && SHOP_EXIT_PORTAL.arrowBaseY < 2, '箭頭浮在玩家視線高度');
  });
});

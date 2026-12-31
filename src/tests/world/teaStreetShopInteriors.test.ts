import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { TEA_STREET_STATIONS } from '@/features/world/engine/teaStreetLayout';
import {
  SHOP_CAMERA,
  SHOP_INTERIOR_IDS,
  SHOP_ROOM,
  getShopInterior,
  npcInsideRoom,
  parseShopInteriorView,
  resolveShopInteriorPosition,
  roomInsideMachiya,
  shopCameraClearances,
  shopCameraSafe,
  shopEntryPose,
  shopInteriorCameraSetup,
  shopInteriorViewId,
} from '@/features/world/engine/teaStreetShopInteriors';

describe('金澤茶街五站店面室內', () => {
  it('五站店面與街上站點一一對應', () => {
    assert.equal(SHOP_INTERIOR_IDS.length, 5);
    assert.deepEqual(SHOP_INTERIOR_IDS, TEA_STREET_STATIONS.map((station) => station.id));
    assert.equal(getShopInterior('wagashi').floor, 'stone');
    assert.equal(getShopInterior('tea-house').floor, 'tatami');
    assert.equal(getShopInterior('board').floor, 'stone');
  });

  it('每間店都長在町家量體內，店員站在櫃檯與背牆之間', () => {
    for (const id of SHOP_INTERIOR_IDS) {
      const shop = getShopInterior(id);
      assert.ok(roomInsideMachiya(id), `${id} 房間必須在町家立面之後`);
      assert.ok(shop.minX >= SHOP_ROOM.minX && shop.maxX <= SHOP_ROOM.maxX, `${id} 房間左右牆不得超出室內淨尺寸`);
      assert.ok(npcInsideRoom(id), `${id} 店員必須站在店內`);
      assert.equal(shop.npc.facing, -Math.PI / 2, `${id} 店員面向門口`);
      assert.ok(shop.counter.x > shop.walk.maxX, `${id} 櫃檯要在玩家走道之外`);
      assert.ok(shop.lamps.length > 0 && shop.seats.length > 0, `${id} 要有燈光與座位`);
    }
  });

  it('四位和服店員顏色互不相同，公告欄的朋友穿日常便服', () => {
    const kimono = SHOP_INTERIOR_IDS
      .map((id) => getShopInterior(id))
      .filter((shop) => shop.npc.outfit.style === 'kimono');
    const casual = SHOP_INTERIOR_IDS
      .map((id) => getShopInterior(id))
      .filter((shop) => shop.npc.outfit.style === 'casual');
    assert.equal(kimono.length, 4);
    assert.equal(casual.length, 1);
    assert.equal(casual[0].id, 'board');
    const garments = new Set(kimono.map((shop) => shop.npc.outfit.garment));
    assert.equal(garments.size, 4, '和服主色要四色分明');
    for (const shop of kimono) {
      assert.notEqual(shop.npc.outfit.garment, shop.npc.outfit.obi, `${shop.id} 腰帶顏色要和和服本體不同`);
    }
  });

  it('座位與障礙物都落在房間裡，玩家不會撞進櫃檯', () => {
    for (const id of SHOP_INTERIOR_IDS) {
      const shop = getShopInterior(id);
      for (const seat of shop.seats) {
        assert.ok(seat.x > shop.minX && seat.x < shop.maxX, `${id} 座位 x 在牆內`);
        assert.ok(seat.z > shop.minZ && seat.z < shop.maxZ, `${id} 座位 z 在牆內`);
      }
      for (const obstacle of shop.obstacles) {
        assert.ok(obstacle.x > shop.minX && obstacle.x < shop.maxX);
        assert.ok(obstacle.z > shop.minZ && obstacle.z < shop.maxZ);
      }
      for (const lamp of shop.lamps) {
        assert.ok(lamp.x > shop.minX && lamp.x < shop.maxX);
        assert.ok(lamp.z > shop.minZ && lamp.z < shop.maxZ);
      }
    }
  });

  it('走動時會被夾回店內走道，離開房間的點一律收回', () => {
    const shop = getShopInterior('wagashi');
    const [insideX, insideZ] = resolveShopInteriorPosition('wagashi', 4.0, shop.minZ + 0.6);
    assert.ok(insideX >= shop.walk.minX && insideX <= shop.walk.maxX);
    assert.ok(insideZ >= shop.walk.minZ && insideZ <= shop.walk.maxZ);
    const [farX, farZ] = resolveShopInteriorPosition('wagashi', 40, -400);
    assert.ok(farX <= shop.walk.maxX && farZ >= shop.walk.minZ, '超出房間的點要收回走道');
    for (const id of SHOP_INTERIOR_IDS) {
      const room = getShopInterior(id);
      const [ox, oz] = resolveShopInteriorPosition(id, room.minX - 3, room.minZ - 3);
      assert.ok(ox >= room.walk.minX && oz >= room.walk.minZ, `${id} 不能走出店外`);
      const [px, pz] = resolveShopInteriorPosition(id, room.maxX + 3, room.maxZ + 3);
      assert.ok(px <= room.walk.maxX && pz <= room.walk.maxZ, `${id} 不能穿到背牆`);
    }
  });

  it('進店動畫從街上門口走到店內落點，落點一定在走道內', () => {
    for (const id of SHOP_INTERIOR_IDS) {
      const shop = getShopInterior(id);
      const start = shopEntryPose(id, 0);
      const end = shopEntryPose(id, 1);
      assert.deepEqual([start.x, start.z], [shop.streetDoor[0], shop.streetDoor[1]]);
      assert.deepEqual([end.x, end.z], [shop.spawn[0], shop.spawn[1]]);
      assert.ok(end.x >= shop.walk.minX && end.x <= shop.walk.maxX, `${id} 落點在走道內`);
      assert.ok(end.z >= shop.walk.minZ && end.z <= shop.walk.maxZ);
      const mid = shopEntryPose(id, 0.5);
      assert.ok(mid.x > start.x && mid.x < end.x, `${id} 進門是往店裡走`);
      assert.equal(start.yaw, Math.PI / 2);
    }
  });

  it('室內固定機位站在房間中央偏後上方，看向櫃檯與店員', () => {
    for (const id of SHOP_INTERIOR_IDS) {
      const shop = getShopInterior(id);
      const setup = shopInteriorCameraSetup(id);
      const [cx, cy, cz] = setup.position;
      assert.ok(cx > shop.minX && cx < shop.maxX, `${id} 機位在房間內`);
      assert.ok(cz > shop.minZ && cz < shop.maxZ);
      assert.ok(cy > 1.5 && cy < shop.ceilingY, `${id} 機位要高於玩家、低於天花板`);
      assert.ok(setup.target[0] > cx, `${id} 鏡頭朝店裡看`);
      assert.ok(setup.target[1] < cy, `${id} 鏡頭略微俯視`);
    }
  });

  it('待機機位與四面牆、天花板保持安全淨距，關掉對話框也不會卡進牆體', () => {
    for (const id of SHOP_INTERIOR_IDS) {
      const shop = getShopInterior(id);
      const gaps = shopCameraClearances(id);
      for (const [edge, gap] of Object.entries(gaps)) {
        assert.ok(gap >= SHOP_CAMERA.clearance, `${id} 機位離 ${edge} 只有 ${gap.toFixed(2)}m`);
      }
      assert.ok(shopCameraSafe(id), `${id} 機位必須是安全斜俯角全景機位`);
      const [cx, cy] = shop.camera.position;
      assert.ok(cy > 2.2, `${id} 機位在玩家頭頂之上，店內擺設不會被角色擋住`);
      assert.ok(cx < shop.walk.maxX, `${id} 機位在走道後方`);
      const [tx, ty, tz] = shop.camera.target;
      assert.ok(tx > shop.counter.x, `${id} 視線落點在櫃檯之後，櫃檯與店員都在畫面裡`);
      assert.ok(Math.abs(tz - shop.npc.z) < 1.2, `${id} 視線對準店員`);
      assert.ok(ty < 1.6, `${id} 視線落在店員上半身`);
    }
  });

  it('截圖機位 shop1～shop5 與店面 id 互相對應', () => {
    for (const id of SHOP_INTERIOR_IDS) {
      const view = shopInteriorViewId(id);
      assert.match(view, /^shop[1-5]$/);
      assert.equal(parseShopInteriorView(view), id);
    }
    assert.equal(parseShopInteriorView('street'), null);
    assert.equal(parseShopInteriorView(null), null);
  });
});

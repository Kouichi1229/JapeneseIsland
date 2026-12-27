import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  KOKUSAI_AWNING,
  KOKUSAI_AWNING_OUTER_X,
  KOKUSAI_SHOP_FRONT_X,
  KOKUSAI_SODE_KANBAN,
  KOKUSAI_SHOPS,
  kokusaiSodeKanbanX,
} from '@/data/okinawa/kokusaiDori';
import { OKINAWA_SIGNS } from '@/data/okinawa/signRegistry';
import { SENAGA_CLUSTER_PALMS } from '@/data/okinawa/senagaTerrace';
import { SENAGA_PROPS } from '@/data/okinawa/worldProps';
import {
  SENAGA_PLAZA_BANNER,
  SENAGA_PLAZA_STAGE,
} from '@/data/okinawa/senagaPlazaDecor';
import {
  findOkinawaSignsClippedByAwnings,
  kokusaiAwningBoxes,
  okinawaSignBox,
  sodeKanbanArmSpecs,
} from '@/features/okinawa/engine/okinawaSignageAudit';

const verticalShops = KOKUSAI_SHOPS.filter((shop) => shop.signStyle === 'vertical');

/** 每間店面遮陽棚的世界軸包圍盒（與 3D 帆布共用同一組常數）。 */
const awningByShop = new Map(kokusaiAwningBoxes().map((box) => [box.shopId, box]));

describe('国際通り直式招牌改用突出式袖看板', () => {
  it('紅芋タルト與かりゆし等直式店招仍在，且都掛成 blade 袖看板', () => {
    assert.ok(verticalShops.length >= 2, '至少要保留紅芋タルト、かりゆし兩塊直式店招');
    const labels = verticalShops.map((shop) => shop.signJa);
    assert.ok(labels.includes('紅芋タルト'), '缺少紅芋タルト直式招牌');
    assert.ok(labels.includes('かりゆし'), '缺少かりゆし直式招牌');
    for (const shop of verticalShops) {
      const sign = OKINAWA_SIGNS.find((entry) => entry.id === `kokusai-shop-sign-${shop.id}`);
      assert.ok(sign, `${shop.signJa} 缺少招牌資料`);
      assert.equal(sign.mount, 'blade', `${shop.signJa} 必須改成外懸式袖看板`);
      assert.deepEqual(sign.posts, [], '袖看板改由水平支架鎖牆，不再立地面立柱');
    }
  });

  it('每間店只有一塊店招，沒有殘留的舊直式牌子重疊', () => {
    for (const shop of KOKUSAI_SHOPS) {
      const own = OKINAWA_SIGNS.filter((sign) => sign.id === `kokusai-shop-sign-${shop.id}`);
      assert.equal(own.length, 1, `${shop.signJa} 重複出現 ${own.length} 塊店招`);
    }
    const signIds = OKINAWA_SIGNS.map((sign) => sign.id);
    assert.equal(new Set(signIds).size, signIds.length, '招牌 ID 必須唯一');
  });

  it('袖看板整塊落在白色遮雨棚上緣之上，與帆布包圍盒完全不相交', () => {
    for (const shop of verticalShops) {
      const sign = OKINAWA_SIGNS.find((entry) => entry.id === `kokusai-shop-sign-${shop.id}`);
      const awning = awningByShop.get(shop.id);
      assert.ok(sign && awning, `${shop.signJa} 缺少招牌或遮雨棚資料`);
      const box = okinawaSignBox(sign);
      assert.ok(
        box.minY > awning.maxY,
        `${shop.signJa} 招牌下緣 ${box.minY.toFixed(2)} 必須高於遮雨棚上緣 ${awning.maxY.toFixed(2)}`,
      );
      // 牌面外推到遮雨棚外緣之外：牌面中心比帆布最外側更靠近馬路。
      assert.ok(
        Math.abs(sign.x) < Math.abs(KOKUSAI_AWNING_OUTER_X),
        `${shop.signJa} 招牌必須外推到遮雨棚外緣之外`,
      );
      assert.ok(
        Math.abs(kokusaiSodeKanbanX(shop.side)) > KOKUSAI_SHOP_FRONT_X - KOKUSAI_AWNING.inset - KOKUSAI_AWNING.depth,
        `${shop.signJa} 招牌離牆距離必須大於帆布深度`,
      );
    }
  });

  it('全島招牌與國際通り遮雨棚的包圍盒零交集（沒有招牌被帆布切斷）', () => {
    const clipped = findOkinawaSignsClippedByAwnings();
    assert.deepEqual(clipped, [], `仍有招牌被遮雨棚遮擋：${JSON.stringify(clipped)}`);
  });

  it('兩根短水平金屬支架都鎖在遮雨棚上緣之上、牌面高度之內', () => {
    const arms = sodeKanbanArmSpecs();
    assert.equal(arms.length, verticalShops.length * KOKUSAI_SODE_KANBAN.armYs.length);
    for (const shop of verticalShops) {
      const awning = awningByShop.get(shop.id);
      assert.ok(awning);
      const sign = OKINAWA_SIGNS.find((entry) => entry.id === `kokusai-shop-sign-${shop.id}`);
      assert.ok(sign);
      const box = okinawaSignBox(sign);
      const ownArms = arms.filter((arm) => arm.id.includes(shop.id));
      assert.equal(ownArms.length, 2, `${shop.signJa} 必須有兩根支架`);
      for (const arm of ownArms) {
        assert.ok(arm.y > awning.maxY, `${shop.signJa} 支架 ${arm.y} 會穿過遮雨棚`);
        assert.ok(arm.y > box.minY && arm.y < box.maxY, `${shop.signJa} 支架必須鎖在牌面上`);
        assert.ok(Math.abs(arm.length - (KOKUSAI_SHOP_FRONT_X - Math.abs(kokusaiSodeKanbanX(shop.side)))) < 1e-6);
      }
    }
  });
});

describe('瀬長島藍白橫幅改立平原入口，不再壓在舞台上', () => {
  it('橫幅兩端鎖在獨立木柱上，且高於遊客頭頂', () => {
    assert.equal(SENAGA_PLAZA_BANNER.z, SENAGA_PLAZA_BANNER.postZ);
    assert.ok(SENAGA_PLAZA_BANNER.y >= 1.8, '橫幅必須高於遊客頭頂');
    const [left, right] = SENAGA_PLAZA_BANNER.postXs;
    assert.ok(SENAGA_PLAZA_BANNER.x > left && SENAGA_PLAZA_BANNER.x < right, '橫幅必須落在兩根木柱之間');
    assert.ok(SENAGA_PLAZA_BANNER.width < right - left + 0.2);
    assert.ok(SENAGA_PLAZA_BANNER.y + SENAGA_PLAZA_BANNER.height / 2 < SENAGA_PLAZA_BANNER.postHeight);
  });

  it('橫幅不橫穿舞台：牌面與舞台保持安全距離，不會遮住街頭藝人', () => {
    const distance = Math.hypot(
      SENAGA_PLAZA_BANNER.x - SENAGA_PLAZA_STAGE.x,
      SENAGA_PLAZA_BANNER.z - SENAGA_PLAZA_STAGE.z,
    );
    assert.ok(distance > 4, `橫幅離舞台只有 ${distance.toFixed(2)}m，會擋住歌手`);
    assert.notEqual(SENAGA_PLAZA_BANNER.z, SENAGA_PLAZA_STAGE.postZ);
    assert.ok(
      Math.abs(SENAGA_PLAZA_BANNER.x - SENAGA_PLAZA_STAGE.x) > SENAGA_PLAZA_STAGE.width,
      '橫幅不可落在舞台正上方',
    );
  });

  it('橫幅不再被棕櫚樹葉貫穿：與所有瀬長島棕櫚保持安全距離', () => {
    const palms = [...SENAGA_PROPS.palms, ...SENAGA_CLUSTER_PALMS];
    for (const palm of palms) {
      const distance = Math.hypot(SENAGA_PLAZA_BANNER.x - palm.x, SENAGA_PLAZA_BANNER.z - palm.z);
      assert.ok(distance > 2.2, `橫幅離棕櫚 (${palm.x}, ${palm.z}) 只有 ${distance.toFixed(2)}m，會被葉片掃到`);
    }
  });
});

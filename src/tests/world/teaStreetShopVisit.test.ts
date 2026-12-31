import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  INITIAL_SHOP_VISIT,
  SHOP_VISIT_TIMING,
  beginShopEnter,
  beginShopExit,
  shopVisitDialogueBlocked,
  shopVisitInteriorId,
  shopVisitProgress,
  shopVisitSettled,
  shopVisitVeil,
  stepShopVisit,
  type ShopVisitState,
} from '@/features/world/engine/teaStreetShopVisit';

const tick = (state: ShopVisitState, seconds: number, step = 1 / 60): ShopVisitState => {
  let next = state;
  for (let elapsed = 0; elapsed < seconds; elapsed += step) next = stepShopVisit(next, step);
  return next;
};

describe('茶街進店狀態機', () => {
  it('只有前四間町家有室內流程，河岸佈告欄永遠留在街上', () => {
    // 型別層面已把 board 排除在 ShopInteriorId 之外；這裡守著狀態機不會替它開黑幕。
    const street = beginShopEnter(INITIAL_SHOP_VISIT, 'wagashi');
    assert.equal(street.stage, 'entering');
    assert.equal(shopVisitInteriorId(INITIAL_SHOP_VISIT), null);
  });
  it('起點在街上，進店後依序是進門動畫→店內', () => {
    assert.equal(INITIAL_SHOP_VISIT.stage, 'street');
    const entering = beginShopEnter(INITIAL_SHOP_VISIT, 'wagashi');
    assert.equal(entering.stage, 'entering');
    assert.equal(entering.station, 'wagashi');
    assert.equal(shopVisitInteriorId(entering), 'wagashi', '進門動畫期間就要掛室內場景');
    const half = tick(entering, SHOP_VISIT_TIMING.enterSeconds / 2);
    assert.equal(half.stage, 'entering');
    const inside = tick(entering, SHOP_VISIT_TIMING.enterSeconds + 0.1);
    assert.equal(inside.stage, 'inside');
    assert.equal(inside.station, 'wagashi');
  });

  it('進門動畫期間重複點店面不會打斷，店內也不能再進店', () => {
    const entering = beginShopEnter(INITIAL_SHOP_VISIT, 'inn');
    assert.deepEqual(beginShopEnter(entering, 'meeting'), entering);
    const inside: ShopVisitState = { stage: 'inside', station: 'inn', elapsed: 1 };
    assert.deepEqual(beginShopEnter(inside, 'meeting'), inside);
  });

  it('進門最後一刻才壓黑幕，換場後淡出', () => {
    const start: ShopVisitState = { stage: 'entering', station: 'wagashi', elapsed: 0 };
    assert.equal(shopVisitVeil(start), 0, '剛進門時還看得到街景');
    const late: ShopVisitState = { stage: 'entering', station: 'wagashi', elapsed: SHOP_VISIT_TIMING.enterSeconds - 0.01 };
    assert.ok(shopVisitVeil(late) > SHOP_VISIT_TIMING.veilPeak * 0.9, '穿牆那一瞬要接近全黑');
    const inside: ShopVisitState = { stage: 'inside', station: 'wagashi', elapsed: 0 };
    assert.ok(shopVisitVeil(inside) > 0, '進店第一幀還蓋著黑幕');
    assert.equal(shopVisitVeil({ stage: 'inside', station: 'wagashi', elapsed: SHOP_VISIT_TIMING.veilFadeSeconds }), 0);
    assert.equal(shopVisitVeil(INITIAL_SHOP_VISIT), 0);
  });

  it('出店：黑幕先壓滿，動畫跑完回到街上並清掉站點', () => {
    const inside: ShopVisitState = { stage: 'inside', station: 'meeting', elapsed: 1 };
    const exiting = beginShopExit(inside);
    assert.equal(exiting.stage, 'exiting');
    assert.equal(shopVisitVeil(exiting), 0, '出店第一幀還看得到店內');
    assert.ok(shopVisitVeil({ ...exiting, elapsed: 0.12 }) > 0.3, '穿過立面之前黑幕已經壓上');
    assert.equal(shopVisitInteriorId(exiting), 'meeting', '出店動畫期間室內還在');
    const street = tick(exiting, SHOP_VISIT_TIMING.exitSeconds + 0.1);
    assert.equal(street.stage, 'street');
    assert.equal(street.station, null);
    assert.equal(shopVisitInteriorId(street), null);
    assert.deepEqual(beginShopExit(street), street, '街上不能出店');
  });

  it('動畫進度：進門 0→1、出店 1→0', () => {
    assert.equal(shopVisitProgress({ stage: 'street', station: null, elapsed: 0 }), 0);
    assert.equal(shopVisitProgress({ stage: 'entering', station: 'inn', elapsed: 0 }), 0);
    assert.equal(shopVisitProgress({ stage: 'entering', station: 'inn', elapsed: SHOP_VISIT_TIMING.enterSeconds / 2 }), 0.5);
    assert.equal(shopVisitProgress({ stage: 'inside', station: 'inn', elapsed: 0 }), 1);
    assert.equal(shopVisitProgress({ stage: 'exiting', station: 'inn', elapsed: SHOP_VISIT_TIMING.exitSeconds / 2 }), 0.5);
  });

  it('逐幀推進會收斂：跑完後狀態不再變動，可以停掉 rAF', () => {
    const inside = tick(beginShopEnter(INITIAL_SHOP_VISIT, 'tea-house'), SHOP_VISIT_TIMING.enterSeconds + SHOP_VISIT_TIMING.veilFadeSeconds + 0.2);
    assert.equal(inside.stage, 'inside');
    assert.equal(shopVisitSettled(inside), true);
    assert.equal(stepShopVisit(inside, 0.016), inside, '收斂後回傳同一個物件，不會每幀重繪');
    assert.equal(shopVisitSettled({ stage: 'entering', station: 'inn', elapsed: 0.2 }), false);
  });

  it('對話鎖：進出店動畫期間不能開對話', () => {
    assert.equal(shopVisitDialogueBlocked({ stage: 'entering', station: 'inn', elapsed: 0.1 }), true);
    assert.equal(shopVisitDialogueBlocked({ stage: 'exiting', station: 'inn', elapsed: 0.1 }), true);
    assert.equal(shopVisitDialogueBlocked({ stage: 'inside', station: 'inn', elapsed: 1 }), false);
    assert.equal(shopVisitDialogueBlocked(INITIAL_SHOP_VISIT), false);
  });
});

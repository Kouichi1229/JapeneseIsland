import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  OKINAWA_INN_ACT_ORDER,
  OKINAWA_INN_ENTRANCE,
  OKINAWA_INN_STAY_ACTS,
  okinawaInnAct,
} from '@/data/okinawa/shuriInnStay';
import {
  OKINAWA_INN_INITIAL_STATE,
  advanceOkinawaInn,
  canAdvanceOkinawaInn,
  enterOkinawaInn,
  isNearOkinawaInnDoor,
  leaveOkinawaInn,
  okinawaInnExitStandPoint,
  replyOkinawaInn,
} from '@/features/okinawa/engine/okinawaInnStay';
import {
  isOkinawaSceneBlocked,
  isPointInOkinawaSceneMap,
} from '@/features/okinawa/engine/okinawaSceneMaps';

const HAN_RUN = /[\u3400-\u9fff]+/g;
const KANA = /[\u3040-\u30ff]/;

const enValues = (value: unknown): string[] => {
  if (typeof value === 'string') return [];
  if (Array.isArray(value)) return value.flatMap(enValues);
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, child]) => (
      typeof child === 'string' && (key === 'en' || key.endsWith('En')) ? [child] : enValues(child)
    ));
  }
  return [];
};

describe('首里古民家住宿劇情三幕對話稿', () => {
  it('三幕順序固定，每句都有日文原文與中英翻譯', () => {
    assert.deepEqual(OKINAWA_INN_STAY_ACTS.map((act) => act.id), [...OKINAWA_INN_ACT_ORDER]);
    assert.equal(OKINAWA_INN_STAY_ACTS.length, 3);
    for (const act of OKINAWA_INN_STAY_ACTS) {
      assert.ok(act.lines.length >= 2, `${act.id} 至少要有兩句台詞`);
      for (const line of act.lines) {
        assert.ok(line.ja.length > 0 && line.zh.length > 0 && line.en.length > 0, `${act.id} 台詞缺少語言`);
        assert.match(line.ja, KANA, `${act.id} 的日文台詞必須保留假名`);
      }
      assert.ok(act.title.ja.length > 0 && act.title.en.length > 0);
    }
  });

  it('第一幕有兩個回應選項，每個選項都附老闆娘的回應', () => {
    const welcome = okinawaInnAct('welcome');
    assert.equal(welcome.replies?.length, 2);
    assert.deepEqual(welcome.replies?.map((reply) => reply.id), ['tatami', 'tonight']);
    for (const reply of welcome.replies ?? []) {
      assert.ok(reply.label.ja.length > 0 && reply.label.zh.length > 0 && reply.label.en.length > 0);
      assert.match(reply.reply.ja, KANA);
      assert.ok(reply.reply.en.length > 0);
    }
  });

  it('第二幕送餐含學習卡，第三幕含元氣恢復與紀念書籤', () => {
    const dinner = okinawaInnAct('dinner');
    assert.ok(dinner.learning, '第二幕必須附學習卡');
    assert.ok(dinner.learning.terms.length >= 2);
    const terms = dinner.learning.terms.map((term) => term.term);
    assert.deepEqual(terms, ['めんそーれ', 'チャンプルー', '海ぶどう']);
    assert.match(dinner.learning.body.zh, /歡迎光臨/);
    assert.match(dinner.learning.body.zh, /拌炒/);

    const farewell = okinawaInnAct('farewell');
    assert.ok(farewell.reward, '第三幕必須給紀念獎勵');
    assert.match(farewell.reward.recovered.zh, /元氣/);
    assert.match(farewell.reward.nameZh, /書籤/);
    assert.match(farewell.reward.nameEn, /Sanshin/);
    assert.match(farewell.reward.note.zh, /不會寫入存檔/);
  });

  it('所有英文欄位都沒有中文殘留（日文假名除外）', () => {
    const offenders: string[] = [];
    for (const value of enValues(OKINAWA_INN_STAY_ACTS)) {
      if (KANA.test(value)) continue;
      const han = value.match(HAN_RUN);
      if (han) offenders.push(`${han.join('／')} ← ${value}`);
    }
    assert.deepEqual(offenders, []);
  });
});

describe('住宿劇情狀態機', () => {
  it('門口進入第一幕，未選回應前不能推進', () => {
    assert.equal(OKINAWA_INN_INITIAL_STATE.inside, false);
    const inside = enterOkinawaInn(OKINAWA_INN_INITIAL_STATE);
    assert.equal(inside.inside, true);
    assert.equal(inside.actId, 'welcome');
    assert.equal(inside.replyId, null);
    assert.equal(canAdvanceOkinawaInn(inside), false);
    assert.equal(advanceOkinawaInn(inside).actId, 'welcome');
  });

  it('二選一回應後可推進到送餐與道別，第三幕結束只標記完成、人還留在屋內', () => {
    const replied = replyOkinawaInn(enterOkinawaInn(OKINAWA_INN_INITIAL_STATE), 'tonight');
    assert.equal(replied.replyId, 'tonight');
    assert.equal(canAdvanceOkinawaInn(replied), true);

    const dinner = advanceOkinawaInn(replied);
    assert.equal(dinner.actId, 'dinner');
    assert.equal(dinner.replyId, 'tonight');

    const farewell = advanceOkinawaInn(dinner);
    assert.equal(farewell.actId, 'farewell');
    assert.equal(farewell.completed, false);

    const finished = advanceOkinawaInn(farewell);
    assert.equal(finished.actId, 'farewell');
    assert.equal(finished.completed, true);
    assert.equal(finished.inside, true);

    const outside = leaveOkinawaInn(finished);
    assert.equal(outside.inside, false);
    assert.equal(outside.actId, 'welcome');
    assert.equal(outside.replyId, null);
    assert.equal(outside.completed, true);
  });

  it('未知的回應選項不會污染狀態', () => {
    const inside = enterOkinawaInn(OKINAWA_INN_INITIAL_STATE);
    const unchanged = replyOkinawaInn(inside, 'unknown' as never);
    assert.equal(unchanged, inside);
  });

  it('拉門感應半徑正確，走出民宿的落點在可走且無碰撞的門前空地', () => {
    assert.equal(isNearOkinawaInnDoor(OKINAWA_INN_ENTRANCE.doorX, OKINAWA_INN_ENTRANCE.doorZ), true);
    assert.equal(isNearOkinawaInnDoor(OKINAWA_INN_ENTRANCE.doorX + 8, OKINAWA_INN_ENTRANCE.doorZ + 8), false);

    const stand = okinawaInnExitStandPoint();
    assert.equal(isPointInOkinawaSceneMap('shuri-oldtown', stand.x, stand.z), true, '落點必須在首里地圖內');
    assert.equal(isOkinawaSceneBlocked('shuri-oldtown', stand.x, stand.z), false, '落點不可卡進古民家牆面');
    assert.equal(stand.yaw, Math.PI);
  });
});

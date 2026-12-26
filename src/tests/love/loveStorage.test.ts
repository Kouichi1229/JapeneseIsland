import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  LOVE_STORAGE_KEY,
  createDefaultLoveState,
  loveTodayKey,
  normalizeLoveState,
  readLoveState,
  writeLoveState,
  type LoveStorageLike,
} from '@/features/love/persistence/loveStorage';
import {
  loveAffectionLevel,
  loveTalksRemaining,
  withLoveAffection,
  withLoveGift,
  withLoveNewDay,
  withLoveTalkConsumed,
} from '@/features/love/selectors/loveProgress';
import {
  attachLoveState,
  splitLoveState,
} from '@/features/love/persistence/loveSaveAdapter';
import { LOVE_NPC_IDS, LOVE_DAILY_TALKS } from '@/features/love/types';
import { decodeSaveCode, encodeSaveCode } from '@/features/progress/persistence/progressMigration';
import type { UserProgress } from '@/types';
import { drawLoveFortuneForDate, loveLuckyColorForDate } from '@/data/love/omikuji';
import { buildLoveGiftList, isLoveGiftPreferred, loveGiftAffection } from '@/data/love/gifts';

class MemoryStorage implements LoveStorageLike {
  readonly map = new Map<string, string>();
  failReads = false;
  failWrites = false;

  getItem(key: string): string | null {
    if (this.failReads) throw new Error('read blocked');
    return this.map.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    if (this.failWrites) throw new Error('quota exceeded');
    this.map.set(key, value);
  }

  removeItem(key: string): void {
    this.map.delete(key);
  }
}

const TODAY = '2026-05-20';

describe('戀愛心動島存檔正規化', () => {
  it('建立 6 位 NPC 的預設狀態與 0 好感度 Lv.1', () => {
    const state = createDefaultLoveState(TODAY);
    assert.equal(LOVE_NPC_IDS.length, 6);
    assert.equal(state.version, 1);
    assert.equal(state.date, TODAY);
    for (const id of LOVE_NPC_IDS) {
      assert.equal(state.npcs[id].affection, 0);
      assert.equal(state.npcs[id].level, 1);
      assert.deepEqual(state.npcs[id].giftedSouvenirIds, []);
      assert.equal(state.npcs[id].talksUsedToday, 0);
    }
    assert.deepEqual(state.collectedBottleIds, []);
    assert.equal(state.omikuji, null);
  });

  it('好感度夾在 0～500，親密度換算五階 Lv.1～Lv.5', () => {
    assert.equal(loveAffectionLevel(0), 1);
    assert.equal(loveAffectionLevel(99), 1);
    assert.equal(loveAffectionLevel(100), 2);
    assert.equal(loveAffectionLevel(199), 2);
    assert.equal(loveAffectionLevel(200), 3);
    assert.equal(loveAffectionLevel(299), 3);
    assert.equal(loveAffectionLevel(300), 4);
    assert.equal(loveAffectionLevel(399), 4);
    assert.equal(loveAffectionLevel(400), 5);
    assert.equal(loveAffectionLevel(500), 5);

    let state = createDefaultLoveState(TODAY);
    state = withLoveAffection(state, 'haru', 630);
    assert.equal(state.npcs.haru.affection, 500);
    assert.equal(state.npcs.haru.level, 5);
    state = withLoveAffection(state, 'haru', -900);
    assert.equal(state.npcs.haru.affection, 0);
    assert.equal(state.npcs.haru.level, 1);
  });

  it('壞資料與未知 NPC／漂流瓶／籤詩都被安全丟棄', () => {
    const normalized = normalizeLoveState({
      version: 99,
      date: 'not-a-date',
      npcs: {
        haru: { affection: '488', giftedSouvenirIds: ['souvenir:x', 'souvenir:x', 5], talksUsedToday: 99 },
        ghost: { affection: 50 },
      },
      collectedBottleIds: ['bottle-1', 'bottle-404', 'bottle-1'],
      omikuji: { date: TODAY, fortuneId: 'not-a-fortune' },
    }, TODAY);
    assert.equal(normalized.version, 1);
    assert.equal(normalized.date, TODAY);
    assert.equal(normalized.npcs.haru.affection, 488);
    assert.equal(normalized.npcs.haru.level, 5);
    assert.deepEqual(normalized.npcs.haru.giftedSouvenirIds, ['souvenir:x']);
    assert.equal(normalized.npcs.haru.talksUsedToday, LOVE_DAILY_TALKS);
    assert.deepEqual(normalized.collectedBottleIds, ['bottle-1']);
    assert.equal(normalized.omikuji, null);
    assert.equal('ghost' in normalized.npcs, false);
  });

  it('每日 3 次對話：第 4 次不再扣除，跨日會歸零', () => {
    let state = createDefaultLoveState(TODAY);
    for (let index = 0; index < LOVE_DAILY_TALKS; index += 1) {
      state = withLoveTalkConsumed(state, 'momo');
      assert.equal(loveTalksRemaining(state.npcs.momo), LOVE_DAILY_TALKS - index - 1);
    }
    const exhausted = withLoveTalkConsumed(state, 'momo');
    assert.equal(exhausted, state);
    assert.equal(loveTalksRemaining(state.npcs.momo), 0);

    const nextDay = withLoveNewDay(state, '2026-05-21');
    assert.equal(loveTalksRemaining(nextDay.npcs.momo), LOVE_DAILY_TALKS);
    assert.equal(nextDay.date, '2026-05-21');
  });

  it('同一件特產只能送同一位 NPC 一次', () => {
    let state = createDefaultLoveState(TODAY);
    state = withLoveGift(state, 'shion', 'souvenir:kitsune-senbei');
    assert.deepEqual(state.npcs.shion.giftedSouvenirIds, ['souvenir:kitsune-senbei']);
    const duplicate = withLoveGift(state, 'shion', 'souvenir:kitsune-senbei');
    assert.equal(duplicate, state);
  });
});

describe('戀愛心動島 localStorage 讀寫', () => {
  it('沒有存檔時回傳預設值，寫入後可讀回', () => {
    const storage = new MemoryStorage();
    const original = readLoveState(storage, TODAY);
    assert.equal(original.date, TODAY);
    const next = withLoveAffection(original, 'ren', 142);
    assert.equal(writeLoveState(next, storage, TODAY), true);
    const raw = storage.map.get(LOVE_STORAGE_KEY);
    assert.ok(raw);
    const loaded = readLoveState(storage, TODAY);
    assert.equal(loaded.npcs.ren.affection, 142);
    assert.equal(loaded.npcs.ren.level, 2);
  });

  it('讀寫失敗與壞 JSON 都回退安全值', () => {
    const storage = new MemoryStorage();
    storage.map.set(LOVE_STORAGE_KEY, '{not json');
    assert.deepEqual(readLoveState(storage, TODAY), createDefaultLoveState(TODAY));
    storage.failReads = true;
    assert.deepEqual(readLoveState(storage, TODAY), createDefaultLoveState(TODAY));
    storage.failWrites = true;
    assert.equal(writeLoveState(createDefaultLoveState(TODAY), storage, TODAY), false);
  });

  it('舊存檔沒有 love 欄位時仍能匯入，且不影響其他欄位', () => {
    const { rest, love } = splitLoveState({ coins: 120, completedQuizIds: ['q1'] });
    assert.equal(love, null);
    assert.deepEqual(rest, { coins: 120, completedQuizIds: ['q1'] });

    const withLove = splitLoveState({
      coins: 120,
      love: { date: TODAY, npcs: { haru: { affection: 360 } }, collectedBottleIds: ['bottle-1'] },
    });
    assert.deepEqual(withLove.rest, { coins: 120 });
    assert.ok(withLove.love);
    assert.equal(withLove.love?.npcs.haru.affection, 360);
    assert.equal(withLove.love?.npcs.haru.level, 4);
    assert.deepEqual(withLove.love?.collectedBottleIds, ['bottle-1']);
  });

  it('JLI1- 存檔碼可攜帶 love 狀態並完整還原', () => {
    const payload = attachLoveState({ coins: 7 } as unknown as UserProgress);
    const code = encodeSaveCode(payload as UserProgress);
    assert.ok(code.startsWith('JLI1-'));
    const decoded = splitLoveState(decodeSaveCode(code));
    assert.equal(decoded.rest.coins, 7);
    assert.ok(decoded.love);
    assert.equal(Object.keys(decoded.love?.npcs ?? {}).length, 6);
    assert.equal(decoded.love?.version, 1);
  });

  it('匯出時會附上 love 欄位（沒有瀏覽器 storage 時為預設值）', () => {
    const payload = attachLoveState({ coins: 3 });
    assert.equal(payload.coins, 3);
    assert.equal(payload.love.version, 1);
    assert.equal(Object.keys(payload.love.npcs).length, 6);
  });
});

describe('戀愛御神籤與伴手禮偏好', () => {
  it('同一天抽到的籤詩與幸運色固定不變', () => {
    assert.equal(drawLoveFortuneForDate(TODAY).id, drawLoveFortuneForDate(TODAY).id);
    assert.equal(loveLuckyColorForDate(TODAY).id, loveLuckyColorForDate(TODAY).id);
    assert.notEqual(drawLoveFortuneForDate(TODAY).id, undefined);
  });

  it('只列出已解鎖的特產，並依 NPC 偏好判斷加成', () => {
    const gifts = buildLoveGiftList(
      ['souvenir:imo-koi', 'souvenir:uji-gyokuro', 'souvenir:shamoji', 'souvenir:not-owned'],
      ['blue_seal_icecream'],
    );
    assert.equal(gifts.length, 4);
    assert.equal(gifts.some((gift) => gift.id === 'souvenir:not-owned'), false);
    const byId = new Map(gifts.map((gift) => [gift.id, gift]));
    const imoKoi = byId.get('souvenir:imo-koi')!;
    const uji = byId.get('souvenir:uji-gyokuro')!;
    const shamoji = byId.get('souvenir:shamoji')!;
    const icecream = byId.get('blue_seal_icecream')!;
    assert.equal(isLoveGiftPreferred('momo', imoKoi), true);
    assert.equal(loveGiftAffection('momo', imoKoi), 10);
    assert.equal(isLoveGiftPreferred('momo', shamoji), false);
    assert.equal(loveGiftAffection('momo', shamoji), 2);
    assert.equal(isLoveGiftPreferred('kotoha', uji), true);
    assert.equal(isLoveGiftPreferred('reina', icecream), true);
    assert.equal(isLoveGiftPreferred('haru', imoKoi), false);
  });
});

describe('日期鍵', () => {
  it('以本地時區輸出 YYYY-MM-DD', () => {
    assert.equal(loveTodayKey(new Date(2026, 0, 2, 23, 59)), '2026-01-02');
  });
});

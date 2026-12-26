import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  LOVE_CGS,
  LOVE_CG_CHARACTERS,
  LOVE_CG_LEVEL_LABEL,
  LOVE_CG_GALLERY_ORDER,
  LOVE_CG_HEART_LEVELS,
  LOVE_CG_TOTAL,
  loveCgForEvent,
  loveCgId,
} from '@/data/love/loveCgs';
import { loveHeartEventsFor } from '@/data/love/heartEvents';
import {
  LOVE_CG_STORAGE_KEY,
  getUnlockedLoveCgs,
  isLoveCgUnlocked,
  normalizeLoveCgSaveState,
  normalizeUnlockedCgIds,
  readLoveCgSaveState,
  unlockLoveCg,
  type LoveCgStorageLike,
} from '@/features/love/persistence/loveCgStorage';
import {
  attachLoveCgState,
  splitLoveCgState,
  writeLoveCgState,
} from '@/features/love/persistence/loveCgSaveAdapter';
import { createDefaultLoveState } from '@/features/love/persistence/loveStorage';
import { withLoveAffection } from '@/features/love/selectors/loveProgress';
import { withLoveHeartEventViewed } from '@/features/love/selectors/loveHeartEvents';
import { LOVE_NPC_IDS } from '@/features/love/types';

class MemoryStorage implements LoveCgStorageLike {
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

const TODAY = '2026-12-25';

describe('心動相簿 CG 資料表', () => {
  it('6 位主角 × 4 階共 24 張，編號與圖檔路徑固定', () => {
    assert.equal(LOVE_CG_TOTAL, 24);
    assert.equal(LOVE_CGS.length, 24);
    assert.deepEqual([...LOVE_CG_GALLERY_ORDER], ['haru', 'momo', 'ren', 'kotoha', 'reina', 'shion']);
    for (const characterId of LOVE_NPC_IDS) {
      const cgs = LOVE_CGS.filter((cg) => cg.characterId === characterId);
      assert.deepEqual(cgs.map((cg) => cg.heartLevel), [...LOVE_CG_HEART_LEVELS]);
      assert.deepEqual(cgs.map((cg) => cg.numberLabel), ['#01', '#02', '#03', '#04']);
      assert.equal(cgs[0].id, loveCgId(characterId, 2));
      for (const cg of cgs) {
        assert.equal(cg.imageUrl, `/images/love/cg/${characterId}_heart${cg.heartLevel}.jpg`);
        assert.equal(cg.isAvailable, true, `${cg.id} 應已開放`);
        assert.equal(cg.unlockHint, `♥ Lv.${cg.heartLevel} ${LOVE_CG_LEVEL_LABEL[cg.heartLevel]}事件解鎖`);
      }
    }
  });

  it('CG 標題沿用同名心動劇場劇本，Lv.2～Lv.5 皆為實際可賞圖', () => {
    for (const characterId of LOVE_NPC_IDS) {
      const events = loveHeartEventsFor(characterId);
      for (const cg of LOVE_CGS.filter((item) => item.characterId === characterId)) {
        const event = events.find((item) => item.level === cg.heartLevel);
        assert.ok(event, `${characterId} Lv.${cg.heartLevel} 應有劇場`);
        assert.equal(cg.titleZh, event?.titleZh);
        assert.equal(cg.eventId, event?.id);
        const playable = loveCgForEvent(characterId, cg.heartLevel);
        assert.equal(playable?.id, cg.id, `${cg.id} 應能在心動劇場高潮演出`);
        assert.equal(playable?.imageUrl, cg.imageUrl);
      }
      assert.equal(loveCgForEvent(characterId, 1), null);
      assert.equal(loveCgForEvent(characterId, 6), null);
    }
  });

  it('24 張 CG 的 isAvailable 全為 true，且路徑規則一致', () => {
    assert.equal(LOVE_CGS.filter((cg) => cg.isAvailable).length, 24);
    assert.equal(new Set(LOVE_CGS.map((cg) => cg.imageUrl)).size, 24);
    for (const cg of LOVE_CGS) {
      assert.match(cg.imageUrl, /^\/images\/love\/cg\/[a-z]+_heart[2-5]\.jpg$/);
    }
  });

  it('頭像路徑與立繪 fallback、主題色皆具備', () => {
    assert.equal(LOVE_CG_CHARACTERS.length, 6);
    for (const character of LOVE_CG_CHARACTERS) {
      assert.equal(character.iconUrl, `/images/love/icons/${character.characterId}_chibi.png`);
      assert.equal(character.fallbackPortraitUrl, `/images/love/${character.characterId}_normal.png`);
      assert.match(character.themeColor, /^#[0-9a-f]{6}$/i);
      assert.match(character.softColor, /^#[0-9a-f]{6}$/i);
      assert.ok(character.name.length > 0);
    }
  });
});

describe('CG 解鎖持久化', () => {
  it('解鎖後可查詢並寫進獨立 key', () => {
    const storage = new MemoryStorage();
    assert.equal(getUnlockedLoveCgs(storage, null).length, 0);
    assert.equal(unlockLoveCg('haru_heart2', storage, null), true);
    assert.equal(unlockLoveCg('haru_heart2', storage, null), false);
    assert.equal(isLoveCgUnlocked('haru_heart2', storage, null), true);
    assert.equal(isLoveCgUnlocked('haru_heart3', storage, null), false);
    assert.deepEqual(readLoveCgSaveState(storage, null), { version: 1, unlockedCgIds: ['haru_heart2'] });
    assert.ok(storage.getItem(LOVE_CG_STORAGE_KEY)?.includes('haru_heart2'));
  });

  it('非法 CG ID、重複與壞 JSON 都會回到安全值', () => {
    const storage = new MemoryStorage();
    assert.equal(unlockLoveCg('not-a-cg', storage, null), false);
    assert.deepEqual(normalizeUnlockedCgIds(['haru_heart2', 'haru_heart2', 42, 'momo_heart9']), ['haru_heart2']);
    assert.deepEqual(normalizeLoveCgSaveState('oops'), { version: 1, unlockedCgIds: [] });
    storage.setItem(LOVE_CG_STORAGE_KEY, '{ broken json');
    assert.deepEqual(getUnlockedLoveCgs(storage, null), []);
  });

  it('讀寫失敗（無痕模式 / quota）不拋出例外', () => {
    const storage = new MemoryStorage();
    storage.failWrites = true;
    assert.doesNotThrow(() => unlockLoveCg('momo_heart2', storage, null));
    storage.failReads = true;
    assert.deepEqual(getUnlockedLoveCgs(storage, null), []);
  });
});

describe('舊存檔一次性遷移與 CG 解鎖嚴格條件', () => {
  it('第一次讀取（尚未建立 key）時，好感度達標的角色補上對應 Lv.2～Lv.5 CG 並寫回', () => {
    const storage = new MemoryStorage();
    let love = createDefaultLoveState(TODAY);
    love = withLoveAffection(love, 'haru', 485);
    love = withLoveAffection(love, 'momo', 245);

    const unlocked = getUnlockedLoveCgs(storage, love);
    assert.deepEqual(unlocked, [
      'haru_heart2', 'haru_heart3', 'haru_heart4', 'haru_heart5',
      'momo_heart2', 'momo_heart3',
    ]);
    assert.equal(isLoveCgUnlocked('haru_heart5', storage, love), true);
    assert.equal(isLoveCgUnlocked('momo_heart4', storage, love), false);
    // 讀取時已同步寫入獨立 key，下次不必再靠戀愛存檔推導。
    assert.deepEqual(getUnlockedLoveCgs(storage, null), unlocked);
  });

  it('已看過事件但沒走最心動選項時不會被誤判解鎖', () => {
    const storage = new MemoryStorage();
    let love = createDefaultLoveState(TODAY);
    love = withLoveHeartEventViewed(love, 'momo', 'momo-heart-lv2');
    love = withLoveHeartEventViewed(love, 'ren', 'ren-heart-lv4');
    love = withLoveAffection(love, 'momo', 120);

    // 看過事件只代表劇場演完，不代表選過最心動選項：相簿必須維持未解鎖。
    assert.deepEqual(getUnlockedLoveCgs(storage, love), ['momo_heart2']);
    assert.equal(isLoveCgUnlocked('ren_heart4', storage, love), false);
  });

  it('首次遷移後就改以實際解鎖紀錄為準，之後升等不會補發 CG', () => {
    const storage = new MemoryStorage();
    const start = withLoveAffection(createDefaultLoveState(TODAY), 'haru', 120);
    // 第一次讀取建立只有 haru_heart2 的存檔。
    assert.deepEqual(getUnlockedLoveCgs(storage, start), ['haru_heart2']);

    const leveledUp = withLoveAffection(start, 'haru', 485);
    assert.deepEqual(getUnlockedLoveCgs(storage, leveledUp), ['haru_heart2']);
    assert.equal(isLoveCgUnlocked('haru_heart5', storage, leveledUp), false);

    // 真的選到最心動選項時才會解鎖。
    assert.equal(unlockLoveCg('haru_heart5', storage, leveledUp), true);
    assert.equal(isLoveCgUnlocked('haru_heart5', storage, leveledUp), true);
  });

  it('壞掉或已存在的 CG key 不會被好感度覆蓋', () => {
    const storage = new MemoryStorage();
    storage.setItem(LOVE_CG_STORAGE_KEY, JSON.stringify({ version: 1, unlockedCgIds: [] }));
    const love = withLoveAffection(createDefaultLoveState(TODAY), 'shion', 500);
    assert.deepEqual(getUnlockedLoveCgs(storage, love), []);
  });

  it('未達 Lv.2 的角色不會被誤解鎖', () => {
    const storage = new MemoryStorage();
    const love = withLoveAffection(createDefaultLoveState(TODAY), 'ren', 10);
    assert.deepEqual(getUnlockedLoveCgs(storage, love), []);
    assert.equal(isLoveCgUnlocked('ren_heart2', storage, love), false);
  });
});

describe('loveCgSaveAdapter（JLI1- 存檔碼）', () => {
  it('匯出時附上 loveCgs 欄位，匯入拆回且其餘欄位不變', () => {
    const storage = new MemoryStorage();
    unlockLoveCg('kotoha_heart2', storage, null);

    const attached = attachLoveCgState({ coins: 3 }, storage, null);
    assert.equal(attached.coins, 3);
    assert.deepEqual(attached.loveCgs, { version: 1, unlockedCgIds: ['kotoha_heart2'] });

    const split = splitLoveCgState(attached);
    assert.equal(split.present, true);
    assert.deepEqual(split.cgs, { version: 1, unlockedCgIds: ['kotoha_heart2'] });
    assert.equal(split.rest.coins, 3);
    assert.equal('loveCgs' in split.rest, false);
  });

  it('舊存檔碼缺少欄位時 present 為 false', () => {
    const split = splitLoveCgState({ coins: 1 });
    assert.equal(split.present, false);
    assert.equal(split.cgs, null);
    assert.equal(splitLoveCgState(null).present, false);
  });

  it('壞資料回安全值、寫入 null 代表清除', () => {
    const split = splitLoveCgState({ loveCgs: { unlockedCgIds: ['nope', 'shion_heart2'] } });
    assert.equal(split.present, true);
    assert.deepEqual(split.cgs, { version: 1, unlockedCgIds: ['shion_heart2'] });

    const storage = new MemoryStorage();
    assert.equal(writeLoveCgState({ version: 1, unlockedCgIds: ['reina_heart2'] }, storage), true);
    assert.deepEqual(getUnlockedLoveCgs(storage, null), ['reina_heart2']);
    assert.equal(writeLoveCgState(null, storage), true);
    assert.equal(storage.getItem(LOVE_CG_STORAGE_KEY), null);
  });
});

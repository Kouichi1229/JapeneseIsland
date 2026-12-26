import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { LOVE_HEART_EVENTS } from '@/data/love/heartEvents';
import { LOVE_CG_BY_ID, loveCgId } from '@/data/love/loveCgs';
import {
  canRechallengeLoveCg,
  loveCgRechallengeIds,
  loveChoiceUnlocksCg,
  loveHeartEventBestOption,
} from '@/features/love/selectors/loveCgGate';
import {
  LOVE_CG_STORAGE_KEY,
  getUnlockedLoveCgs,
  isLoveCgUnlocked,
  unlockLoveCg,
  type LoveCgStorageLike,
} from '@/features/love/persistence/loveCgStorage';
import { createDefaultLoveState } from '@/features/love/persistence/loveStorage';
import { withLoveAffection } from '@/features/love/selectors/loveProgress';
import { withLoveHeartEventViewed } from '@/features/love/selectors/loveHeartEvents';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const TODAY = '2026-12-26';

class MemoryStorage implements LoveCgStorageLike {
  readonly map = new Map<string, string>();
  getItem(key: string): string | null { return this.map.get(key) ?? null; }
  setItem(key: string, value: string): void { this.map.set(key, value); }
  removeItem(key: string): void { this.map.delete(key); }
}

/** 模擬「新玩家首次登島」：CG hook 以 Lv.1 讀一次，建立空白解鎖紀錄。 */
function freshPlayerState() {
  const storage = new MemoryStorage();
  getUnlockedLoveCgs(storage, createDefaultLoveState(TODAY));
  assert.equal(storage.getItem(LOVE_CG_STORAGE_KEY), JSON.stringify({ version: 1, unlockedCgIds: [] }));
  return storage;
}

describe('心動劇場最心動選項：只有最高好感加成才觸發 CG', () => {
  it('每場事件都有一條 delta 15、臉紅心動回應的最心動選項', () => {
    for (const event of LOVE_HEART_EVENTS) {
      const best = loveHeartEventBestOption(event);
      assert.equal(best.delta, 15, `${event.id} 的最心動選項不是大加分路線`);
      assert.equal(best.emotion, 'blush', `${event.id} 的最心動選項應為臉紅心動回應`);
      const highest = Math.max(...event.options.map((option) => option.delta));
      assert.equal(best.delta, highest);
      assert.equal(event.options.filter((option) => option.delta === best.delta).length, 1);
    }
  });

  it('普通禮貌選項與扣分選項都不會觸發 CG', () => {
    for (const event of LOVE_HEART_EVENTS) {
      const best = loveHeartEventBestOption(event);
      for (const option of event.options) {
        assert.equal(
          loveChoiceUnlocksCg(event, option.id),
          option.id === best.id,
          `${event.id} / ${option.id} 的 CG 觸發判定錯誤`,
        );
      }
      assert.equal(loveChoiceUnlocksCg(event, null), false);
      assert.equal(loveChoiceUnlocksCg(event, `${event.id}-not-an-option`), false);
    }
  });

  it('選普通或扣分選項時：看得見事件但不會解鎖 CG，且相簿能重新挑戰', () => {
    const storage = freshPlayerState();
    let love = withLoveAffection(createDefaultLoveState(TODAY), 'haru', 120);
    const event = LOVE_HEART_EVENTS.find((item) => item.id === 'haru-heart-lv2');
    assert.ok(event);
    const normal = event.options.find((option) => option.delta === 5);
    assert.ok(normal && !loveChoiceUnlocksCg(event, normal.id));

    // 劇場演完 → 記錄已觀看；但沒有走最心動選項，所以不解鎖。
    love = withLoveHeartEventViewed(love, 'haru', event.id);
    assert.deepEqual(getUnlockedLoveCgs(storage, love), []);
    assert.equal(isLoveCgUnlocked(loveCgId('haru', 2), storage, love), false);
    assert.equal(canRechallengeLoveCg(love, 'haru', 2), true);
    assert.deepEqual(loveCgRechallengeIds(love, []), ['haru_heart2']);
  });

  it('選最心動選項才會解鎖對應 CG', () => {
    const storage = freshPlayerState();
    const love = withLoveAffection(createDefaultLoveState(TODAY), 'haru', 120);
    const event = LOVE_HEART_EVENTS.find((item) => item.id === 'haru-heart-lv2');
    assert.ok(event);
    const best = loveHeartEventBestOption(event);
    assert.equal(loveChoiceUnlocksCg(event, best.id), true);
    assert.equal(unlockLoveCg(loveCgId('haru', 2), storage, love), true);
    assert.equal(isLoveCgUnlocked('haru_heart2', storage, love), true);
    // 解鎖後不再列入重新挑戰清單。
    assert.deepEqual(loveCgRechallengeIds(love, ['haru_heart2']), []);
  });

  it('尚未達成事件等級、也沒看過事件時不能重新挑戰', () => {
    const love = createDefaultLoveState(TODAY);
    assert.equal(canRechallengeLoveCg(love, 'ren', 4), false);
    assert.deepEqual(loveCgRechallengeIds(love, []), []);
    assert.equal(canRechallengeLoveCg(null, 'haru', 2), false);
  });
});

describe('CG 演出層與相簿接線', () => {
  const cutscene = read('src/components/world/love/HeartEventCutscene.tsx');
  const dialog = read('src/components/world/love/LoveCutsceneDialog.tsx');
  const css = read('src/styles/love.css');
  const card = read('src/components/world/love/LoveCgCard.tsx');
  const gallery = read('src/components/world/love/LoveCgGalleryModal.tsx');

  it('CG 只在最心動選項或相簿重溫時顯示，普通／扣分選項維持 3D 實景', () => {
    assert.match(cutscene, /loveChoiceUnlocksCg\(event, chosen\?\.id\)/);
    assert.match(cutscene, /const cgVisible = Boolean\(cgMeta\) && \(cgReplay \|\| bestChoice\)/);
    assert.match(cutscene, /if \(!cgVisible \|\| !cgMeta \|\| cgUnlocked \|\| cgReplay\) return;/);
    assert.match(cutscene, /const showCgHint = Boolean\(cgMeta\) && !cgReplay && !cgOwned/);
    assert.match(cutscene, /選擇最心動的回應即可解鎖專屬事件 CG/);
  });

  it('CG 提示膠囊排在操作列按鈕右側，不再絕對定位壓住中文台詞', () => {
    assert.match(cutscene, /cgHint=\{showCgHint \? t\('選擇最心動的回應即可解鎖專屬事件 CG'\) : null\}/);
    assert.match(dialog, /<div className="love-heart-actions-main">/);
    assert.match(dialog, /\{cgHint && <p className="love-cg-hint" role="status">\{cgHint\}<\/p>\}/);
    // 提示與「→ 結束劇場」同一個 flex 容器，窄螢幕由 flex-wrap 換行到按鈕下方。
    const actionsMain = /\.love-heart-actions-main \{[^}]*\}/.exec(css)?.[0] ?? '';
    assert.match(actionsMain, /flex-wrap: wrap/);
    const hintRule = /\.love-cg-hint \{[^}]*\}/.exec(css)?.[0] ?? '';
    assert.ok(hintRule.length > 0, '找不到 .love-cg-hint 樣式');
    assert.ok(!/position:\s*absolute/.test(hintRule), '提示不得再使用絕對定位');
    assert.ok(!/left:\s*50%/.test(hintRule), '提示不得再用 left:50% 浮在對話框中央');
    assert.match(hintRule, /flex: 0 1 auto/);
  });

  it('心動相簿卡片提供「重新挑戰解鎖 CG」，解鎖後改為「▶ 播放重溫」', () => {
    assert.match(card, /className="love-cg-card-play"/);
    assert.match(card, /!showImage && rechallenge && <button/);
    assert.match(card, /className="love-cg-card-rechallenge"/);
    assert.match(card, /重新挑戰解鎖 CG/);
    assert.match(gallery, /rechallengeIds/);
    assert.match(gallery, /rechallenge=\{rechallenge\.has\(cg\.id\)\}/);
    assert.match(gallery, /onRechallenge=\{\(\) => onRechallenge\?\.\(cg\.characterId, cg\.heartLevel\)\}/);
  });

  it('相簿的每張 CG 都對應同名心動劇場事件（含 Lv.2～Lv.5）', () => {
    for (const cg of LOVE_CG_BY_ID.values()) {
      const event = LOVE_HEART_EVENTS.find((item) => item.id === cg.eventId);
      assert.ok(event, `${cg.id} 找不到事件 ${cg.eventId}`);
      assert.equal(event.level, cg.heartLevel);
      assert.equal(event.npcId, cg.characterId);
    }
  });
});

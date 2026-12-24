import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { LOVE_NPCS } from '@/data/love/npcs';
import { LOVE_GIFT_PLAIN_REPLY, LOVE_GIFT_PREFERENCES } from '@/data/love/gifts';
import { createLoveNpcState } from '@/features/love/selectors/loveProgress';
import {
  canSendLoveGift,
  loveGiftSendStatus,
} from '@/features/love/selectors/loveGifts';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const DIALOG = read('src/components/world/love/LoveNpcDialog.tsx');

describe('送禮互動：六位角色都能送出特產', () => {
  it('未送過的特產一律 ready，已送過才 given，缺少禮物資料才是 missing', () => {
    const base = createLoveNpcState();
    assert.equal(loveGiftSendStatus(base, 'okinawa-sata-andagi'), 'ready');
    assert.equal(canSendLoveGift(base, 'okinawa-sata-andagi'), true);

    const given = { ...base, giftedSouvenirIds: ['okinawa-sata-andagi'] };
    assert.equal(loveGiftSendStatus(given, 'okinawa-sata-andagi'), 'given');
    assert.equal(canSendLoveGift(given, 'okinawa-sata-andagi'), false);

    assert.equal(loveGiftSendStatus(undefined, 'gift'), 'missing');
    assert.equal(loveGiftSendStatus(base, ''), 'missing');
  });

  it('六位角色都備有偏好特產的感謝台詞與普通感謝台詞', () => {
    for (const npc of LOVE_NPCS) {
      const preference = LOVE_GIFT_PREFERENCES[npc.id];
      assert.ok(preference, `${npc.id} 缺少偏好特產`);
      assert.ok(preference.reply.ja.length > 0, `${npc.id} 缺少偏好感謝台詞`);
      assert.ok(preference.reply.zh.length > 0, `${npc.id} 缺少偏好中文翻譯`);
    }
    assert.ok(LOVE_GIFT_PLAIN_REPLY.ja.length > 0);
  });

  it('對話框以存檔狀態判斷送禮，不受心動劇場／Live 佇列鎖影響', () => {
    assert.match(DIALOG, /canSendLoveGift\(npcState, gift\.id\)/);
    assert.match(DIALOG, /loveGiftSendStatus\(npcState, gift\.id\) === 'given'/);
    assert.equal(DIALOG.includes('giftedSouvenirIds.includes(gift.id)'), false);
    assert.match(DIALOG, /送禮不受心動劇場／Live 的佇列鎖影響/);
  });

  it('送禮入口常駐於親密度列，日常閒聊模式也能開啟特產面板', () => {
    const entry = DIALOG.indexOf('love-gift-entry');
    const body = DIALOG.indexOf('className="love-dialog-body"');
    const daily = DIALOG.indexOf("mode === 'daily'");
    const panel = DIALOG.indexOf('{giftOpen && <div className="love-gift-panel">');
    assert.ok(entry > 0 && entry < body, '送禮入口應在對話框上方親密度列');
    assert.ok(panel > daily, '特產面板應在模式分支之外，日常模式同樣可見');
  });
});

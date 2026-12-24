import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  LOVE_BUBBLE_GREETINGS,
  LOVE_NPC_BUBBLE_QUOTES,
  loveNpcBubblePool,
  pickLoveNpcBubbleLine,
} from '@/data/love/loveNpcQuotes';
import { LOVE_NPC_IDS } from '@/features/love/types';
import {
  createLovePlayerProfile,
  resolveLovePlayerText,
} from '@/features/love/persistence/loveProfileStorage';

describe('戀愛心動島靠近氣泡台詞池', () => {
  it('六位角色各有兩句專屬語錄，且日文、中文、英文齊全', () => {
    for (const npcId of LOVE_NPC_IDS) {
      const quotes = LOVE_NPC_BUBBLE_QUOTES[npcId];
      assert.equal(quotes.length, 2, `${npcId} 應有兩句專屬語錄`);
      for (const quote of quotes) {
        assert.ok(quote.ja.length > 0, `${quote.id} 缺少日文`);
        assert.ok(quote.zh.length > 0, `${quote.id} 缺少中文`);
        assert.ok(quote.en.length > 0, `${quote.id} 缺少英文`);
      }
    }
  });

  it('白天與夜海問候各兩句，混合池只會放入當前模式的問候', () => {
    assert.equal(LOVE_BUBBLE_GREETINGS.day.length, 2);
    assert.equal(LOVE_BUBBLE_GREETINGS.night.length, 2);

    const dayPool = loveNpcBubblePool('haru', 'day');
    assert.equal(dayPool.length, 4);
    assert.ok(dayPool.some((line) => line.id === 'greeting-day-1'));
    assert.ok(dayPool.some((line) => line.id === 'haru-bubble-2'));
    assert.ok(dayPool.every((line) => !line.id.startsWith('greeting-night')));

    const nightPool = loveNpcBubblePool('reina', 'night');
    assert.equal(nightPool.length, 4);
    assert.ok(nightPool.some((line) => line.id === 'greeting-night-2'));
    assert.ok(nightPool.some((line) => line.id === 'reina-bubble-1'));
    assert.ok(nightPool.every((line) => !line.id.startsWith('greeting-day')));
  });

  it('每次靠近可依亂數抽句，邊界值不會超出池子', () => {
    assert.equal(pickLoveNpcBubbleLine('momo', 'day', () => 0).id, 'greeting-day-1');
    assert.equal(pickLoveNpcBubbleLine('momo', 'day', () => 0.999).id, 'momo-bubble-2');
    assert.equal(pickLoveNpcBubbleLine('shion', 'night', () => 1).id, 'shion-bubble-2');
  });

  it('{playerName} 會替換成名片稱呼', () => {
    const profile = createLovePlayerProfile('ソラ', 'さん');
    const line = LOVE_NPC_BUBBLE_QUOTES.haru[0];
    assert.equal(
      resolveLovePlayerText(line.ja, profile),
      line.ja.replace(/\{playerName\}/g, 'ソラさん'),
    );
  });
});

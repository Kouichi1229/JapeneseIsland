import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { LOVE_NPCS } from '@/data/love/npcs';
import { LOVE_SCENARIOS } from '@/data/love/dialogues';
import { LOVE_DAILY_CHATS } from '@/data/love/dailyChats';
import { LOVE_HEART_EVENTS } from '@/data/love/heartEvents';
import { loveFirstMeetingFor } from '@/data/love/firstMeetings';
import { LOVE_BUBBLE_GREETINGS, LOVE_NPC_BUBBLE_QUOTES } from '@/data/love/loveNpcQuotes';
import {
  buildLoveVoiceManifest,
  loveVoiceLinePath,
  stripLovePlayerName,
  ttsText,
} from '@/data/love/voiceLines';

const ROOT = join(__dirname, '../../..');

function expectedLineIds(): string[] {
  const ids: string[] = [];
  for (const npc of LOVE_NPCS) {
    ids.push(`${npc.id}/greeting`);
    for (const intro of loveFirstMeetingFor(npc.id)) ids.push(`${npc.id}/${intro.id}`);
    for (const scenario of LOVE_SCENARIOS.filter((entry) => entry.npcId === npc.id && entry.hasVoice !== false)) {
      ids.push(`${npc.id}/${scenario.id}`);
      for (const option of scenario.options) ids.push(`${npc.id}/${option.id}`);
    }
    for (const chat of LOVE_DAILY_CHATS.filter((entry) => entry.npcId === npc.id)) {
      ids.push(`${npc.id}/${chat.id}`);
      for (const option of chat.options) ids.push(`${npc.id}/${option.id}`);
    }
    for (const event of LOVE_HEART_EVENTS.filter((entry) => entry.npcId === npc.id)) {
      for (const line of event.lines) ids.push(`${npc.id}/${line.id}`);
      for (const option of event.options) ids.push(`${npc.id}/${option.id}`);
      ids.push(`${npc.id}/${event.id}-close`);
    }
    for (const greeting of [...LOVE_BUBBLE_GREETINGS.day, ...LOVE_BUBBLE_GREETINGS.night]) {
      ids.push(`${npc.id}/${greeting.id}`);
    }
    for (const quote of LOVE_NPC_BUBBLE_QUOTES[npc.id] ?? []) ids.push(`${npc.id}/${quote.id}`);
    ids.push(`${npc.id}/gift-preferred`, `${npc.id}/gift-plain`);
  }
  return ids;
}

describe('戀愛心動島語音清單 100% 覆蓋', () => {
  it('初見、日常、情境、劇場、氣泡與送禮台詞全部註冊，且播放鍵不重複', () => {
    const manifest = buildLoveVoiceManifest();
    const keys = manifest.map((line) => `${line.npcId}/${line.lineId}`);
    assert.equal(new Set(keys).size, keys.length, '語音清單有重複播放鍵');
    const registered = new Set(keys);
    const expected = expectedLineIds();
    const missing = expected.filter((key) => !registered.has(key));
    assert.deepEqual(missing, []);
    assert.ok(manifest.length >= 786);
  });

  it('每個播放鍵都有實際 MP3，播放器不需退回瀏覽器機械音', () => {
    for (const line of buildLoveVoiceManifest()) {
      const path = join(ROOT, `public${loveVoiceLinePath(line.npcId, line.lineId)}`);
      assert.ok(existsSync(path), `${line.npcId}/${line.lineId} 缺少 MP3`);
    }
  });

  it('清單台詞不含未替換的玩家名稱變數', () => {
    for (const line of buildLoveVoiceManifest()) {
      assert.equal(line.text.includes('{playerName}'), false, `${line.npcId}/${line.lineId}`);
      assert.equal(line.text, stripLovePlayerName(line.text));
    }
  });
});

describe('TTS 讀音正規化：君唸成きみ、MOMO唸成モモ', () => {
  it('第二人稱「君」全部轉為平假名 きみ', () => {
    assert.equal(ttsText('君にだけ'), 'きみにだけ');
    assert.equal(ttsText('君の笑顔'), 'きみの笑顔');
    assert.equal(ttsText('君と出会えた'), 'きみと出会えた');
    assert.equal(ttsText('君に出会った'), 'きみに出会った');
    assert.equal(ttsText('君だけの'), 'きみだけの');
    assert.equal(ttsText('……君が来るたびに'), '……きみが来るたびに');
  });

  it('接在名字後面的「〜君（くん）」保持原樣', () => {
    assert.equal(ttsText('田中君'), '田中君');
    assert.equal(ttsText('ハル君'), 'ハル君');
    assert.equal(ttsText('旅人さん、君の席だよ'), '旅人さん、きみの席だよ');
  });

  it('MOMO 轉成モモ、空白收斂但保留全形停頓', () => {
    assert.equal(ttsText('MOMOちゃん'), 'モモちゃん');
    assert.equal(ttsText('  君と  MOMO  '), 'きみと モモ');
    assert.equal(ttsText('そう、……そうだよね！'), 'そう、……そうだよね！');
  });

  it('所有含「君」的台詞經過 TTS 正規化後都不再留下漢字「君」', () => {
    for (const line of buildLoveVoiceManifest().filter((entry) => entry.text.includes('君'))) {
      assert.equal(ttsText(line.text).includes('君'), false, `${line.npcId}/${line.lineId}`);
    }
  });
});

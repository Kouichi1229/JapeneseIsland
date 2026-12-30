import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { LOVE_NPCS } from '@/data/love/npcs';
import { LOVE_CASUAL_CHATS } from '@/data/love/casualChats';
import { LOVE_SCENARIOS } from '@/data/love/dialogues';
import { LOVE_DAILY_CHATS, LOVE_DAILY_CHAT_EXPANSIONS } from '@/data/love/dailyChats';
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
    for (const scenario of LOVE_SCENARIOS.filter((entry) => entry.npcId === npc.id)) {
      ids.push(`${npc.id}/${scenario.id}`);
      for (const option of scenario.options) ids.push(`${npc.id}/${option.id}`);
    }
    for (const chat of LOVE_DAILY_CHATS.filter((entry) => entry.npcId === npc.id)) {
      ids.push(`${npc.id}/${chat.id}`);
      for (const option of chat.options) ids.push(`${npc.id}/${option.id}`);
    }
    for (const casual of LOVE_CASUAL_CHATS.filter((entry) => entry.npcId === npc.id)) {
      ids.push(`${npc.id}/${casual.id}`);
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

/** 本次新增的日常聊天需執行 `npm run audio:love` 生成，允許暫時缺席。 */
const DAILY_EXPANSION_VOICE_KEYS = new Set(
  LOVE_DAILY_CHAT_EXPANSIONS.flatMap((chat) => [chat.id, ...chat.options.map((option) => option.id)]
    .map((lineId) => `${chat.npcId}/${lineId}`)),
);

/** 純閒聊音檔需在本機執行 `npm run audio:love` 才會生成，允許暫時缺席。 */
const CASUAL_VOICE_KEYS = new Set(LOVE_CASUAL_CHATS.map((chat) => `${chat.npcId}/${chat.id}`));

/** 新增的 24 組情境尚未預錄，需執行 `npm run audio:love` 生成，允許暫時缺席。 */
const PENDING_SCENARIO_VOICE_KEYS = new Set(
  LOVE_SCENARIOS
    .filter((scenario) => scenario.hasVoice === false)
    .flatMap((scenario) => [scenario.id, ...scenario.options.map((option) => option.id)]
      .map((lineId) => `${scenario.npcId}/${lineId}`)),
);

describe('戀愛心動島語音清單 100% 覆蓋', () => {
  it('初見、日常、純閒聊、36 組情境、劇場、氣泡與送禮台詞全部註冊，且播放鍵不重複', () => {
    const manifest = buildLoveVoiceManifest();
    const keys = manifest.map((line) => `${line.npcId}/${line.lineId}`);
    assert.equal(new Set(keys).size, keys.length, '語音清單有重複播放鍵');
    const registered = new Set(keys);
    const expected = expectedLineIds();
    const missing = expected.filter((key) => !registered.has(key));
    assert.deepEqual(missing, []);
    assert.equal(LOVE_SCENARIOS.length, 36);
    for (const scenario of LOVE_SCENARIOS) {
      assert.ok(registered.has(`${scenario.npcId}/${scenario.id}`), `${scenario.id} 未納入語音清單`);
      for (const option of scenario.options) {
        assert.ok(registered.has(`${scenario.npcId}/${option.id}`), `${option.id} 未納入語音清單`);
      }
    }
    assert.ok(manifest.length >= 1074);
  });

  it('純閒聊 192 句全數納入清單，六位角色各 32 句', () => {
    assert.equal(LOVE_CASUAL_CHATS.length, 192);
    const registered = new Set(buildLoveVoiceManifest().map((line) => `${line.npcId}/${line.lineId}`));
    for (const npc of LOVE_NPCS) {
      const chats = LOVE_CASUAL_CHATS.filter((chat) => chat.npcId === npc.id);
      assert.equal(chats.length, 32, `${npc.id} 純閒聊應為 32 句`);
      for (const chat of chats) {
        assert.ok(registered.has(`${npc.id}/${chat.id}`), `${npc.id}/${chat.id} 未納入語音清單`);
      }
    }
  });

  it('既有播放鍵都有實際 MP3；新增日常、純閒聊與待補情境待 audio:love 生成，已生成者亦須存在', () => {
    for (const line of buildLoveVoiceManifest()) {
      const key = `${line.npcId}/${line.lineId}`;
      const path = join(ROOT, `public${loveVoiceLinePath(line.npcId, line.lineId)}`);
      if (!existsSync(path) && (CASUAL_VOICE_KEYS.has(key) || PENDING_SCENARIO_VOICE_KEYS.has(key) || DAILY_EXPANSION_VOICE_KEYS.has(key))) continue;
      assert.ok(existsSync(path), `${key} 缺少 MP3`);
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

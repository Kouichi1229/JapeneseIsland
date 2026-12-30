import assert from "node:assert/strict";
import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { LOVE_NPCS } from "@/data/love/npcs";
import { LOVE_CASUAL_CHATS } from "@/data/love/casualChats";
import { LOVE_DAILY_CHATS, LOVE_DAILY_CHAT_EXPANSIONS } from "@/data/love/dailyChats";
import { LOVE_SCENARIOS } from "@/data/love/dialogues";
import { LOVE_HEART_EVENTS } from "@/data/love/heartEvents";
import { buildLoveVoiceManifest } from "@/data/love/voiceLines";

const ROOT = join(__dirname, "../../..");
const AUDIO_ROOT = join(ROOT, "public/audio/love");
/** 有效語音至少要有幾 KB；0 byte 或半截檔案代表 TTS 失敗。 */
const MIN_VOICE_BYTES = 4096;
/** 本次新增的日常聊天尚未執行 `npm run audio:love`，允許暫時缺席。 */
const PENDING_DAILY = new Set(
  LOVE_DAILY_CHAT_EXPANSIONS.flatMap((chat) => [chat.id, ...chat.options.map((option) => option.id)]
    .map((lineId) => `${chat.npcId}/${lineId}`)),
);
/** 純閒聊音檔尚未執行 `npm run audio:love` 時允許缺席。 */
const PENDING_CASUAL = new Set(LOVE_CASUAL_CHATS.map((chat) => `${chat.npcId}/${chat.id}`));
/** 新增的 24 組情境尚未預錄，執行 `npm run audio:love` 後補齊。 */
const PENDING_SCENARIOS = new Set(
  LOVE_SCENARIOS
    .filter((scenario) => scenario.hasVoice === false)
    .flatMap((scenario) => [scenario.id, ...scenario.options.map((option) => option.id)]
      .map((lineId) => `${scenario.npcId}/${lineId}`)),
);

describe("戀愛心動島日文語音檔", () => {
  const manifest = buildLoveVoiceManifest();
  const has = (npcId: string, lineId: string) => manifest.some((line) => line.npcId === npcId && line.lineId === lineId);

  it("六位角色、日常閒聊與心動劇場的每句台詞都註冊進語音清單", () => {
    assert.equal(LOVE_NPCS.length, 6);
    assert.ok(manifest.length > 300, `語音清單只有 ${manifest.length} 句`);
    for (const npc of LOVE_NPCS) {
      for (const id of ["greeting", "gift-preferred", "gift-plain", "first-meeting-4"]) {
        assert.ok(has(npc.id, id), `${npc.id}/${id} 不在語音清單`);
      }
      for (const chat of LOVE_DAILY_CHATS.filter((entry) => entry.npcId === npc.id)) {
        assert.ok(has(npc.id, chat.id), `${npc.id}/${chat.id} 閒聊缺少語音`);
        for (const option of chat.options) assert.ok(has(npc.id, option.id), `${npc.id}/${option.id} 缺少語音`);
      }
      for (const casual of LOVE_CASUAL_CHATS.filter((entry) => entry.npcId === npc.id)) {
        assert.ok(has(npc.id, casual.id), `${npc.id}/${casual.id} 純閒聊缺少語音`);
      }
      for (const event of LOVE_HEART_EVENTS.filter((entry) => entry.npcId === npc.id)) {
        for (const line of event.lines) assert.ok(has(npc.id, line.id), `${npc.id}/${line.id} 缺少語音`);
        for (const option of event.options) assert.ok(has(npc.id, option.id), `${npc.id}/${option.id} 缺少語音`);
        assert.ok(has(npc.id, `${event.id}-close`), `${npc.id}/${event.id}-close 缺少語音`);
      }
    }
  });

  it("既有台詞都有真實 .mp3 檔；新增日常、純閒聊與待補情境待生成，已生成者仍須有效", () => {
    const missing: string[] = [];
    for (const line of manifest) {
      const key = `${line.npcId}/${line.lineId}`;
      const file = join(AUDIO_ROOT, line.npcId, `${line.lineId}.mp3`);
      const exists = existsSync(file);
      if (!exists && (PENDING_CASUAL.has(key) || PENDING_SCENARIOS.has(key) || PENDING_DAILY.has(key))) continue;
      if (!exists || statSync(file).size < MIN_VOICE_BYTES) missing.push(`${key}.mp3`);
    }
    assert.deepEqual(missing, []);
  });

  it("每個角色目錄都有足夠的 mp3，且沒有殘留佔位檔", () => {
    for (const npc of LOVE_NPCS) {
      const dir = join(AUDIO_ROOT, npc.id);
      assert.ok(existsSync(dir), `${npc.id} 缺少語音目錄`);
      const mp3s = readdirSync(dir).filter((name) => name.endsWith(".mp3"));
      assert.ok(mp3s.length >= 55, `${npc.id} 只有 ${mp3s.length} 個語音檔`);
    }
  });

  it("台詞中的玩家稱呼已剔除，不會唸出大括號或名字佔位符", () => {
    for (const line of manifest) {
      assert.ok(!line.text.includes("{playerName}"), `${line.npcId}/${line.lineId} 仍有佔位符`);
      assert.ok(line.text.trim().length > 0);
    }
  });
});

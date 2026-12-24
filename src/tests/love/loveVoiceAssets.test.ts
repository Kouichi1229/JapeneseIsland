import assert from "node:assert/strict";
import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { LOVE_NPCS } from "@/data/love/npcs";
import { buildLoveVoiceManifest } from "@/data/love/voiceLines";

const ROOT = join(__dirname, "../../..");
const AUDIO_ROOT = join(ROOT, "public/audio/love");
/** 有效語音至少要有幾 KB；0 byte 或半截檔案代表 TTS 失敗。 */
const MIN_VOICE_BYTES = 4096;

describe("戀愛心動島日文語音檔", () => {
  const manifest = buildLoveVoiceManifest();

  it("六位角色共 126 句台詞（含初次見面、氣泡與問候語）都有對應 lineId", () => {
    assert.equal(LOVE_NPCS.length, 6);
    assert.equal(manifest.length, 126);
    for (const npc of LOVE_NPCS) {
      assert.ok(manifest.some((line) => line.npcId === npc.id && line.lineId === "greeting"));
      assert.ok(manifest.some((line) => line.npcId === npc.id && line.lineId === "gift-preferred"));
      assert.ok(manifest.some((line) => line.npcId === npc.id && line.lineId === "gift-plain"));
      assert.ok(manifest.some((line) => line.npcId === npc.id && line.lineId === "first-meeting-4"));
    }
  });

  it("每句台詞都有真實 .mp3 檔，播放器不必退回 speechSynthesis", () => {
    const missing: string[] = [];
    for (const line of manifest) {
      const file = join(AUDIO_ROOT, line.npcId, `${line.lineId}.mp3`);
      if (!existsSync(file) || statSync(file).size < MIN_VOICE_BYTES) {
        missing.push(`${line.npcId}/${line.lineId}.mp3`);
      }
    }
    assert.deepEqual(missing, []);
  });

  it("沒有殘留佔位檔，且每個角色目錄都有 mp3", () => {
    for (const npc of LOVE_NPCS) {
      const dir = join(AUDIO_ROOT, npc.id);
      assert.ok(existsSync(dir), `${npc.id} 缺少語音目錄`);
      const mp3s = readdirSync(dir).filter((name) => name.endsWith(".mp3"));
      assert.ok(mp3s.length >= 15, `${npc.id} 只有 ${mp3s.length} 個語音檔`);
    }
  });

  it("台詞中的玩家稱呼已改寫成預設名片稱呼，不會唸出大括號", () => {
    for (const line of manifest) {
      assert.ok(!line.text.includes("{playerName}"), `${line.npcId}/${line.lineId} 仍有佔位符`);
      assert.ok(line.text.trim().length > 0);
    }
  });
});

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { loveVoiceLinePath } from "@/data/love/voiceLines";

const ROOT = join(__dirname, "../../..");
const read = (path: string) => readFileSync(join(ROOT, path), "utf8");

const BGM = read("src/features/love/audio/loveAudioManager.ts");
const BGM_FADE = read("src/features/love/audio/bgm/loveBgmFade.ts");
const BGM_MIX = read("src/features/love/audio/bgm/loveBgmMix.ts");
const VOICE = read("src/features/love/audio/loveVoicePlayer.ts");
const GUARD = read("src/features/love/audio/loveVisibilityGuard.ts");
const SANDBOX = read("src/components/world/love/LoveIslandSandbox.tsx");

describe("戀愛心動島 BGM 生命週期", () => {
  it("BGM 讀取專屬主題曲，並提供背景暫停／前景續播的出口", () => {
    assert.match(BGM, /const BGM_SRC = '\/audio\/love\/bgm\/love_island_theme\.mp3';/);
    assert.match(BGM, /export function suspendLoveBgm\(\)/);
    assert.match(BGM, /export function resumeLoveBgm\(\)/);
    assert.match(BGM, /if \(audio && !audio\.paused\) audio\.pause\(\);/);
  });

  it("離開島嶼時 pause、currentTime 歸零並清空 src", () => {
    assert.match(BGM, /fadeElementTo\(target, 0, Math\.max\(80, fadeMs\), \(\) => disposeAudioElement\(target\)\)/);
    assert.match(BGM, /channel\.audio = null;/);
    // 元素層的釋放集中在 loveBgmFade：暫停、歸零、清空 src 後重新 load。
    assert.match(BGM_FADE, /element\.pause\(\);/);
    assert.match(BGM_FADE, /element\.currentTime = 0;/);
    assert.match(BGM_FADE, /element\.removeAttribute\('src'\);/);
    assert.match(BGM_FADE, /element\.load\(\);/);
  });

  it("回到前景且仍非靜音時才續播", () => {
    // 續播條件（仍在島上、非靜音、確實是切分頁暫停）抽成純函式，可單獨測試。
    assert.match(BGM, /loveBgmShouldResume\(\{ started, enabled: settings\.enabled, suspended: suspendedByVisibility \}\)/);
    assert.match(BGM_MIX, /return suspended && started && enabled;/);
  });
});

describe("戀愛心動島語音生命週期", () => {
  it("語音提供背景暫停／前景續播，並在停止時釋放音訊元素", () => {
    assert.match(VOICE, /export function suspendLoveVoice\(\)/);
    assert.match(VOICE, /export function resumeLoveVoice\(\)/);
    assert.match(VOICE, /element\.removeAttribute\('src'\);/);
    assert.match(VOICE, /element\.currentTime = 0;/);
  });

  it("只播放預錄 MP3，不再退回 speechSynthesis 機械音", () => {
    assert.match(VOICE, /const src = loveVoiceLinePath\(characterId, lineId\);/);
    assert.match(VOICE, /tryMp3\(src, requestId\)/);
    assert.equal(VOICE.includes("new SpeechSynthesisUtterance"), false);
    assert.equal(VOICE.includes(".speak("), false);
    // 停止時仍保留 cancel()，清掉其他流程可能殘留的合成語音。
    assert.match(VOICE, /window\.speechSynthesis\?\.cancel\(\);/);
    assert.equal(loveVoiceLinePath("momo", "greeting"), "/audio/love/momo/greeting.mp3");
  });

  it("以遞增序號鎖取消過期請求，避免兩條音軌重疊", () => {
    assert.match(VOICE, /let playRequestId = 0;/);
    assert.match(VOICE, /const requestId = \+\+playRequestId;/);
    assert.match(VOICE, /requestId === playRequestId/);
    assert.match(VOICE, /abandonIfStale/);
    assert.match(VOICE, /audio\.oncanplaythrough = \(\) => \{/);
    assert.match(VOICE, /played\.then\(\(\) => \{/);
  });
});

describe("純閒聊模式播音互斥", () => {
  const DIALOG = read("src/components/world/love/LoveNpcDialog.tsx");
  const DAILY = read("src/components/world/love/LoveDailyChatPanel.tsx");
  const SCENARIO = read("src/components/world/love/LoveScenarioPanel.tsx");

  it("remaining === 0 時父層不再播情境句，日常面板也不再播日常句", () => {
    // 情境台詞只在情境面板自己選題時播放，父層不再代播。
    assert.match(SCENARIO, /const speakScenario = useCallback/);
    assert.match(SCENARIO, /playLoveVoice\(npc\.id, target\.id, text\)/);
    assert.equal(/playLoveVoice\(npc\.id, scenario\.id/.test(DIALOG), false);
    assert.match(DAILY, /if \(!chat \|\| remaining === 0\) return;/);
    assert.match(DAILY, /love\.remainingTalks\(npc\.id\) === 0/);
  });
});

describe("分頁切換守衛", () => {
  it("綁定 visibilitychange、pagehide 與 blur，並在回到前景時續播", () => {
    assert.match(GUARD, /document\.addEventListener\('visibilitychange', onVisibilityChange\)/);
    assert.match(GUARD, /window\.addEventListener\('pagehide', onPageHide\)/);
    assert.match(GUARD, /window\.addEventListener\('blur', onBlur\)/);
    assert.match(GUARD, /if \(document\.hidden\) suspendLoveAudio\(\);/);
    assert.match(GUARD, /else resumeLoveAudio\(\);/);
  });

  it("離開守衛時解除所有事件監聽", () => {
    for (const listener of ["visibilitychange", "pagehide", "blur", "focus", "pageshow"]) {
      assert.match(GUARD, new RegExp(`removeEventListener\\('${listener}'`));
    }
  });

  it("戀愛島掛載時綁定守衛，卸載時解除並停止音訊", () => {
    assert.match(SANDBOX, /const unbindVisibility = bindLoveAudioVisibilityGuard\(\);/);
    assert.match(SANDBOX, /unbindVisibility\(\);/);
    assert.match(SANDBOX, /stopLoveBgm\(800\);/);
    assert.match(SANDBOX, /stopLoveVoice\(\);/);
  });
});

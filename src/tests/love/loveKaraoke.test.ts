import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  LOVE_LIVE_SONG_FALLBACK_SECONDS,
  LOVE_LIVE_SONG_SRC,
  REINA_SONG_TITLE,
  REINA_SONG_LYRICS,
} from '@/data/love/reinaSongLyrics';
import {
  loveSongLineIndexAt,
  loveSongLineWipe,
  loveSongWipeGradient,
  resolveLoveSongFrame,
  resolveLoveSongRatio,
} from '@/features/love/selectors/loveKaraoke';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

const OVERLAY = read('src/components/world/love/ReinaKaraokeOverlay.tsx');
const STAGE = read('src/components/world/love/lovePropsStage.tsx');
const AUDIO = read('src/features/love/audio/loveAudioManager.ts');
const LIVE_HOOK = read('src/features/love/hooks/useLoveLiveShow.ts');
const DIALOG = read('src/components/world/love/LoveNpcDialog.tsx');
const SCENE = read('src/components/world/love/LoveIslandScene.tsx');

describe('《夜海のスターライト》歌詞時間軸', () => {
  it('時間軸單調遞增、完整覆蓋 0～1，且銜接沒有縫隙', () => {
    assert.equal(REINA_SONG_LYRICS[0].start, 0);
    assert.equal(REINA_SONG_LYRICS[REINA_SONG_LYRICS.length - 1].end, 1);
    REINA_SONG_LYRICS.forEach((line, index) => {
      assert.ok(line.end > line.start, `${line.id} 區間錯誤`);
      if (index > 0) assert.equal(line.start, REINA_SONG_LYRICS[index - 1].end, `${line.id} 與前一句不連續`);
    });
  });

  it('包含前奏、間奏與吉他獨奏提示，以及指定的日文原文與中文翻譯', () => {
    const instrumental = REINA_SONG_LYRICS.filter((line) => line.instrumental);
    assert.deepEqual(instrumental.map((line) => line.ja), ['♪ 前奏', '♪ 間奏', '[Guitar Solo] 🎸 ギターソロ']);
    // 前奏保留約 9% 緩衝（208 秒 ≈ 19 秒），讓觀眾歡呼與燈光漸亮。
    assert.ok(REINA_SONG_LYRICS[0].end >= 0.08 && REINA_SONG_LYRICS[0].end <= 0.1);
    const solo = REINA_SONG_LYRICS.find((line) => line.ja.includes('Guitar Solo'));
    assert.ok(solo && solo.end - solo.start >= 0.05 && solo.end - solo.start <= 0.09);
    const pairs = new Map(REINA_SONG_LYRICS.map((line) => [line.ja, line.zh]));
    assert.equal(pairs.get('都会のライト 眩しすぎて'), '都市的燈光太過刺眼');
    assert.equal(pairs.get('波音だけの 小さなステージ'), '只有海浪聲的小小舞台');
    assert.equal(pairs.get('夜海のスターライト 切り裂くように'), '夜海的星光 彷彿劃破黑夜般');
    assert.equal(pairs.get('ねぇ 一番近くで 聴いていてね'), '吶 要在離我最近的地方 好好聆聽喔');
    assert.equal(pairs.get('愛してるなんて 照れくさいけど'), '說「我愛你」之類的 雖然有點害羞');
    assert.equal(pairs.get('……聴いてくれて、ありがとう。'), '……謝謝你願意聆聽。');
    assert.equal(REINA_SONG_TITLE.ja, '夜海のスターライト');
  });

  it('主題曲檔案存在於 public/audio/love/bgm/reina_theme.mp3', () => {
    assert.equal(LOVE_LIVE_SONG_SRC, '/audio/love/bgm/reina_theme.mp3');
    assert.ok(existsSync(join(ROOT, `public${LOVE_LIVE_SONG_SRC}`)));
  });
});

describe('卡拉 OK 歌詞進度換算', () => {
  it('播放比例用 currentTime / duration，duration 未知時退回估計長度', () => {
    assert.equal(resolveLoveSongRatio(30, 120), 0.25);
    assert.equal(resolveLoveSongRatio(-5, 120), 0);
    assert.equal(resolveLoveSongRatio(200, 120), 1);
    assert.equal(resolveLoveSongRatio(0, 0), 0);
    assert.equal(resolveLoveSongRatio(LOVE_LIVE_SONG_FALLBACK_SECONDS / 2, 0), 0.5);
    assert.ok(Number.isFinite(resolveLoveSongRatio(Number.NaN, Number.NaN)));
  });

  it('依比例找到當前歌詞句，並在邊界平順切換', () => {
    assert.equal(loveSongLineIndexAt(0), 0);
    const second = REINA_SONG_LYRICS[1];
    assert.equal(loveSongLineIndexAt(second.start), 1);
    assert.equal(loveSongLineIndexAt(second.start - 0.0001), 0);
    assert.equal(loveSongLineIndexAt(1), REINA_SONG_LYRICS.length - 1);
  });

  it('當前句霓虹填色比例由 0 線性推進到 1', () => {
    const line = REINA_SONG_LYRICS[3];
    assert.equal(loveSongLineWipe(line.start, line), 0);
    assert.ok(Math.abs(loveSongLineWipe((line.start + line.end) / 2, line) - 0.5) < 1e-9);
    assert.equal(loveSongLineWipe(line.end, line), 1);
    assert.equal(loveSongLineWipe(1, line), 1);
  });

  it('frame 同時回傳當前句、下一句與漸層填色字串', () => {
    const duration = 200;
    const ratio = REINA_SONG_LYRICS[2].start + (REINA_SONG_LYRICS[2].end - REINA_SONG_LYRICS[2].start) / 2;
    const frame = resolveLoveSongFrame(ratio * duration, duration);
    assert.equal(frame.index, 2);
    assert.equal(frame.line.id, REINA_SONG_LYRICS[2].id);
    assert.equal(frame.next?.id, REINA_SONG_LYRICS[3].id);
    assert.ok(frame.wipe > 0.4 && frame.wipe < 0.6);
    assert.match(loveSongWipeGradient(frame.wipe), /^linear-gradient\(90deg, #ffd1ec 0%, #ff9de2 \d+%, #b98cff \d+%, #f3e9ff 100%\)$/);
    assert.equal(loveSongWipeGradient(0).includes('#ff9de2 0%'), true);
    assert.equal(loveSongWipeGradient(1).includes('#ff9de2 100%'), true);
    assert.equal(resolveLoveSongFrame(9999, 200).next, null);
  });
});

describe('卡拉 OK 歌詞條與 Live 觸發接線', () => {
  it('歌詞條使用 Karaoke Wipe 漸層、中文翻譯與兩顆按鈕', () => {
    assert.match(OVERLAY, /loveSongWipeGradient\(frame\.wipe\)/);
    assert.match(OVERLAY, /WebkitBackgroundClip: 'text'/);
    assert.match(OVERLAY, /love-karaoke-line/);
    assert.match(OVERLAY, /frame\.line\.zh/);
    assert.match(OVERLAY, /✨ 揮舞星光應援/);
    assert.match(OVERLAY, /結束演唱/);
    assert.match(OVERLAY, /love-karaoke-particle/);
  });

  it('歌詞條提供 -1s／+1s 時間軸微調，並套用到目前歌詞影格', () => {
    assert.match(OVERLAY, /resolveLoveSongFrame\(currentTime \+ offsetSeconds/);
    assert.match(OVERLAY, /nudgeOffset\(-1\)/);
    assert.match(OVERLAY, /nudgeOffset\(1\)/);
    assert.match(OVERLAY, />-1s</);
    assert.match(OVERLAY, />\+1s</);
    assert.match(OVERLAY, /Math\.max\(-5, Math\.min\(5/);
  });

  it('日常 BGM 在 Live 期間淡出、分頁切換暫停並在結束後接回', () => {
    assert.match(LIVE_HOOK, /silenceLoveBgmForLive\(true\)/);
    assert.match(LIVE_HOOK, /silenceLoveBgmForLive\(false\)/);
    assert.match(LIVE_HOOK, /document\.addEventListener\('visibilitychange'/);
    assert.match(LIVE_HOOK, /audio\.pause\(\)/);
    assert.match(AUDIO, /export function silenceLoveBgmForLive/);
    assert.match(AUDIO, /if \(liveSilenced\) return 0;/);
  });

  it('Reina 對話視窗提供「ライブを聴く（點歌 Live 演唱）」', () => {
    assert.match(DIALOG, /npc\.id === 'reina' && night && onStartLive/);
    assert.match(DIALOG, /ライブを聴く（點歌 Live 演唱）/);
  });

  it('3D 舞台升級：立式麥克風架、雙層音箱、紫霓虹拱門與弧形律動地燈', () => {
    assert.match(STAGE, /function RockMicStand/);
    assert.match(STAGE, /function SpeakerStack/);
    assert.match(STAGE, /功能|雙層音箱/);
    assert.match(STAGE, /function NeonArch/);
    assert.match(STAGE, /torusGeometry args=\{\[5\.1, 0\.09, 8, 32, Math\.PI\]\}/);
    assert.match(STAGE, /function StageRimLights/);
    assert.match(STAGE, /STAGE_RIM_LIGHT_COUNT = 11/);
    assert.match(STAGE, /export function stageRimLightPositions/);
    // 零額外動態光源：舞台只靠 emissive 與 GlowOrb。
    assert.ok(!/<pointLight|<spotLight/.test(STAGE));
    assert.match(STAGE, /emissiveIntensity/);
    assert.match(STAGE, /<GlowOrb/);
  });

  it('歌姬在 Live 時站上舞台麥克風前演唱，舞台燈光同步律動', () => {
    const singer = read('src/components/world/love/LoveStageSinger.tsx');
    const layout = read('src/components/world/love/loveLayout.ts');
    assert.match(SCENE, /livePerform\?: \{ npcId: LoveNpcId \} \| null;/);
    assert.match(SCENE, /loveStageSingerSpec\(singerId as LoveNpcId\)/);
    assert.match(SCENE, /<LoveStageZone night=\{night\} live=\{Boolean\(livePerform\)\} \/>/);
    assert.match(layout, /LOVE_STAGE_SINGER\.x, LOVE_STAGE_SINGER\.z/);
    assert.match(singer, /performing/);
    assert.match(read('src/components/world/love/animation/useChibiAnimation.ts'), /performingRef\.current/);
  });
});

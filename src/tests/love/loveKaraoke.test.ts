import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  LOVE_LIVE_SONG_SRC,
  LOVE_LIVE_SONG_TOTAL_SECONDS,
  REINA_SONG_LYRICS,
  REINA_SONG_TITLE,
} from '@/data/love/reinaSongLyrics';
import {
  loveSongLineIndexAt,
  loveSongLineWipe,
  loveSongProgress,
  loveSongWipeGradient,
  resolveLoveSongFrame,
  resolveLoveSongSeconds,
} from '@/features/love/selectors/loveKaraoke';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
/** 去掉註解後再檢查，避免文件說明中的字樣誤判。 */
const codeOnly = (source: string) => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');

const OVERLAY = read('src/components/world/love/ReinaKaraokeOverlay.tsx');
const LOVE_CSS = read('src/styles/love.css');
const SELECTOR = read('src/features/love/selectors/loveKaraoke.ts');
const STAGE = read('src/components/world/love/lovePropsStage.tsx');
const AUDIO = read('src/features/love/audio/loveAudioManager.ts');
const BGM_MIX = read('src/features/love/audio/bgm/loveBgmMix.ts');
const LIVE_HOOK = read('src/features/love/hooks/useLoveLiveShow.ts');
const DIALOG = read('src/components/world/love/LoveNpcDialog.tsx');
const SCENARIO_PANEL = read('src/components/world/love/LoveScenarioPanel.tsx');
const LIVE_BUTTON = read('src/components/world/love/LoveLiveRequestButton.tsx');
const SCENE = read('src/components/world/love/LoveIslandScene.tsx');

/** 實際打軸測得的毫秒級秒數（1:1 對應 reina_theme.mp3）。 */
const EXPECTED_START_TIMES = [
  0, 18.448, 24.044, 31.128, 37.607, 43.651, 45.008, 49.352, 52.524, 58.904,
  63.409, 66.821, 72.853, 79.779, 85.844, 88.4, 93.707, 100.544, 107.558, 114.578,
  118.454, 121.926, 128.319, 132.769, 136.096, 142.171, 146.601, 156.222, 180.373, 187.143,
  195.79, 200.231, 203.501, 209.598, 213.823, 218.934, 229.37, 259.526,
];

describe('《夜海のスターライト》精準秒數時間軸', () => {
  it('使用實際音檔秒數，且 endTime 自動銜接下一句的 startTime', () => {
    assert.equal(LOVE_LIVE_SONG_TOTAL_SECONDS, 259.526);
    assert.deepEqual(REINA_SONG_LYRICS.map((line) => line.startTime), EXPECTED_START_TIMES);
    REINA_SONG_LYRICS.forEach((line, index) => {
      assert.ok(line.endTime >= line.startTime, `${line.id} 區間錯誤`);
      const next = REINA_SONG_LYRICS[index + 1];
      if (next) assert.equal(line.endTime, next.startTime, `${line.id} 與下一句不連續`);
      else assert.equal(line.endTime, LOVE_LIVE_SONG_TOTAL_SECONDS, `${line.id} 未收在全曲長度`);
    });
    const last = REINA_SONG_LYRICS[REINA_SONG_LYRICS.length - 1];
    assert.equal(last.startTime, 259.526);
    assert.equal(last.ja, '♪ [演奏終了]');
  });

  it('前奏、小間奏、吉他獨奏與收尾提示都標記為 instrumental', () => {
    const instrumental = REINA_SONG_LYRICS.filter((line) => line.instrumental);
    assert.deepEqual(instrumental.map((line) => line.startTime), [0, 43.651, 85.844, 156.222, 259.526]);
    assert.deepEqual(instrumental.map((line) => line.ja), [
      '♪ [前奏] 星空と波音のイントロ...',
      '♪ [小間奏]',
      '♪ [小間奏]',
      '♪ [大間奏] 🎸 ギターソロ...',
      '♪ [演奏終了]',
    ]);
    assert.deepEqual(instrumental.map((line) => line.zh), [
      '♪ [前奏] 星空與海浪的序曲...',
      '♪ [間奏]',
      '♪ [間奏]',
      '♪ [吉他獨奏間奏]...',
      '♪ [演唱結束]',
    ]);
    // 前奏約 18.4 秒、吉他獨奏約 24.2 秒。
    assert.ok(Math.abs(REINA_SONG_LYRICS[0].endTime - REINA_SONG_LYRICS[0].startTime - 18.448) < 1e-9);
    assert.ok(Math.abs(instrumental[3].endTime - instrumental[3].startTime - 24.151) < 1e-9);
  });

  it('日文原文與中文翻譯一對一對應，且日文不附羅馬拼音', () => {
    const pairs = new Map(REINA_SONG_LYRICS.map((line) => [line.ja, line.zh]));
    assert.equal(pairs.get('都会のライト　眩しすぎて'), '都市的燈光 太過刺眼');
    assert.equal(pairs.get('震える声　閉じ込めていた'), '我將顫抖的歌聲 深鎖在心底');
    assert.equal(pairs.get('波音だけの　小さなステージ'), '只有海浪聲的 小小舞台');
    assert.equal(pairs.get('夜海のスターライト　切り裂くように'), '夜海的星光 彷彿劃破黑夜般');
    assert.equal(pairs.get('ねぇ　一番近くで　聴いていてね'), '吶 要在離我最近的地方 好好聆聽喔');
    assert.equal(pairs.get('君の笑顔には　敵わないから'), '都比不上 你臉上的笑容');
    assert.equal(pairs.get('愛してるなんて　照れくさいけど'), '說「我愛你」之類的 雖然有點害羞');
    assert.equal(pairs.get('この歌が私の　答えだから'), '但這首歌就是我的 全部答案');
    assert.equal(pairs.get('……聴いてくれて、ありがとう。'), '……謝謝你願意聆聽。');
    assert.equal(REINA_SONG_TITLE.ja, '夜海のスターライト');
    // 畫面日文歌詞不顯示羅馬拼音括號。
    for (const line of REINA_SONG_LYRICS) {
      assert.ok(!/[A-Za-z]/.test(line.ja), `${line.id} 含羅馬拼音：${line.ja}`);
      assert.ok(!/[（(]/.test(line.ja), `${line.id} 含括號拼音：${line.ja}`);
      assert.ok(line.zh.length > 0, `${line.id} 缺少中文翻譯`);
    }
  });

  it('主題曲檔案存在於 public/audio/love/bgm/reina_theme.mp3', () => {
    assert.equal(LOVE_LIVE_SONG_SRC, '/audio/love/bgm/reina_theme.mp3');
    assert.ok(existsSync(join(ROOT, `public${LOVE_LIVE_SONG_SRC}`)));
  });
});

describe('卡拉 OK 進度直接比對 audio.currentTime', () => {
  it('播放秒數加上手動偏移後夾在 0～全曲長度之間', () => {
    assert.equal(resolveLoveSongSeconds(58.904), 58.904);
    assert.equal(resolveLoveSongSeconds(58.904, 1), 59.904);
    assert.equal(resolveLoveSongSeconds(0.5, -1), 0);
    assert.equal(resolveLoveSongSeconds(-5), 0);
    assert.equal(resolveLoveSongSeconds(300), LOVE_LIVE_SONG_TOTAL_SECONDS);
    assert.equal(resolveLoveSongSeconds(259.526, 5), LOVE_LIVE_SONG_TOTAL_SECONDS);
    assert.equal(resolveLoveSongSeconds(Number.NaN, Number.NaN), 0);
  });

  it('全曲比例只用打軸長度換算，不依 audio.duration', () => {
    assert.equal(loveSongProgress(0), 0);
    assert.ok(Math.abs(loveSongProgress(LOVE_LIVE_SONG_TOTAL_SECONDS / 2) - 0.5) < 1e-12);
    assert.equal(loveSongProgress(LOVE_LIVE_SONG_TOTAL_SECONDS), 1);
    assert.equal(loveSongProgress(9999), 1);
    assert.equal(loveSongProgress(-1), 0);
    assert.ok(Number.isFinite(loveSongProgress(Number.NaN)));
    assert.ok(!/duration/.test(codeOnly(SELECTOR)), '歌詞進度不應再依 audio.duration 縮放');
  });

  it('依實際秒數匹配 [startTime, endTime) 區間', () => {
    assert.equal(loveSongLineIndexAt(0), 0);
    assert.equal(loveSongLineIndexAt(18.447), 0);
    assert.equal(loveSongLineIndexAt(18.448), 1);
    assert.equal(loveSongLineIndexAt(24.043), 1);
    assert.equal(loveSongLineIndexAt(24.044), 2);
    assert.equal(loveSongLineIndexAt(59), 9);
    assert.equal(loveSongLineIndexAt(REINA_SONG_LYRICS[27].startTime), 27);
    assert.equal(loveSongLineIndexAt(259.526), REINA_SONG_LYRICS.length - 1);
    assert.equal(loveSongLineIndexAt(300), REINA_SONG_LYRICS.length - 1);
    assert.equal(loveSongLineIndexAt(Number.NaN), 0);
  });

  it('當前句霓虹填色比例由 0 線性推進到 1', () => {
    const line = REINA_SONG_LYRICS[3];
    assert.equal(loveSongLineWipe(line.startTime, line), 0);
    assert.ok(Math.abs(loveSongLineWipe((line.startTime + line.endTime) / 2, line) - 0.5) < 1e-9);
    assert.equal(loveSongLineWipe(line.endTime, line), 1);
    assert.equal(loveSongLineWipe(line.startTime - 3, line), 0);
    assert.equal(loveSongLineWipe(line.endTime + 3, line), 1);
    // 收尾提示是零長度區間，播到全曲長度時視為已唱完。
    const last = REINA_SONG_LYRICS[REINA_SONG_LYRICS.length - 1];
    assert.equal(loveSongLineWipe(LOVE_LIVE_SONG_TOTAL_SECONDS, last), 1);
    assert.equal(loveSongLineWipe(LOVE_LIVE_SONG_TOTAL_SECONDS - 1, last), 0);
  });

  it('frame 同時回傳當前句、下一句、實際秒數與漸層填色字串', () => {
    const line = REINA_SONG_LYRICS[9];
    const mid = (line.startTime + line.endTime) / 2;
    const frame = resolveLoveSongFrame(mid);
    assert.equal(frame.index, 9);
    assert.equal(frame.line.id, line.id);
    assert.equal(frame.seconds, mid);
    assert.equal(frame.next?.id, REINA_SONG_LYRICS[10].id);
    assert.ok(frame.wipe > 0.4 && frame.wipe < 0.6);
    assert.ok(Math.abs(frame.ratio - mid / LOVE_LIVE_SONG_TOTAL_SECONDS) < 1e-12);

    // 手動偏移 ±1 秒會把歌詞推進／延後。
    assert.equal(resolveLoveSongFrame(line.startTime - 1, 1).index, 9);
    assert.equal(resolveLoveSongFrame(line.startTime - 0.001, 0).index, 8);
    assert.equal(resolveLoveSongFrame(0.5, -1).index, 0);

    assert.match(loveSongWipeGradient(frame.wipe), /^linear-gradient\(90deg, #ffd1ec 0%, #ff9de2 \d+%, #b98cff \d+%, #f3e9ff 100%\)$/);
    assert.equal(loveSongWipeGradient(0).includes('#ff9de2 0%'), true);
    assert.equal(loveSongWipeGradient(1).includes('#ff9de2 100%'), true);
    assert.equal(resolveLoveSongFrame(9999).next, null);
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
    // 歌詞條不再依 audio.duration 縮放，只吃實際播放秒數。
    assert.ok(!/duration/.test(codeOnly(OVERLAY)), '歌詞條不應再接收 duration');
  });

  it('歌詞條提供 -1s／+1s 時間軸微調，並以 offsetSeconds 對照精準秒數', () => {
    assert.match(OVERLAY, /resolveLoveSongFrame\(currentTime, offsetSeconds, REINA_SONG_LYRICS\)/);
    assert.match(OVERLAY, /nudgeOffset\(-1\)/);
    assert.match(OVERLAY, /nudgeOffset\(1\)/);
    assert.match(OVERLAY, />-1s</);
    assert.match(OVERLAY, />\+1s</);
    assert.match(OVERLAY, /Math\.max\(-5, Math\.min\(5/);
  });

  it('歌詞條固定在畫面正下方，保留手機安全區域且不再有上方迷你模式', () => {
    // 上方迷你歌詞條（心動劇場期間）已移除，避免提前疊在 CG 畫面上。
    assert.ok(!/compact/.test(codeOnly(OVERLAY)), '歌詞條元件不應再有 compact 迷你模式');
    const block = /\.love-karaoke \{([\s\S]*?)\n\}/.exec(LOVE_CSS)?.[1] ?? '';
    assert.match(block, /position: fixed;/);
    assert.match(block, /left: 50%;/);
    assert.match(block, /transform: translateX\(-50%\);/);
    assert.match(block, /bottom: calc\(1\.5rem \+ env\(safe-area-inset-bottom, 0px\)\);/);
    assert.ok(!/top:/.test(block), '歌詞條不得再定位在畫面頂部');
    assert.ok(!/\.love-karaoke\.is-compact/.test(LOVE_CSS), '上方迷你歌詞條的 CSS 應一併移除');
  });

  it('Live Hook 以打軸全曲長度作為音檔未載入時的播放終點', () => {
    assert.match(LIVE_HOOK, /LOVE_LIVE_SONG_TOTAL_SECONDS/);
    assert.match(LIVE_HOOK, /silenceLoveBgmForLive\(true\)/);
    assert.match(LIVE_HOOK, /silenceLoveBgmForLive\(false\)/);
    assert.match(LIVE_HOOK, /document\.addEventListener\('visibilitychange'/);
    assert.match(LIVE_HOOK, /audio\.pause\(\)/);
    assert.match(AUDIO, /export function silenceLoveBgmForLive/);
    assert.match(BGM_MIX, /if \(state\.liveSilenced\) return 0;/);
  });

  it('Reina 對話視窗提供「ライブを聴く（點歌 Live 演唱）」，未達 Lv.5 時改為鎖定按鈕', () => {
    assert.match(SCENARIO_PANEL, /npc\.id === 'reina' && night && onStartLive/);
    assert.match(SCENARIO_PANEL, /<LoveLiveRequestButton/);
    assert.match(DIALOG, /onStartLive=\{onStartLive\}/);
    assert.match(DIALOG, /liveUnlocked=\{liveUnlocked\}/);
    assert.match(LIVE_BUTTON, /ライブを聴く（點歌 Live 演唱）/);
    assert.match(LIVE_BUTTON, /LOVE_LIVE_LOCK_LABEL/);
    assert.match(LIVE_BUTTON, /is-locked/);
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
    assert.match(SCENE, /<LoveStageZone night=\{night\} live=\{Boolean\(livePerform\)\} onSitBench=\{activateBench\} \/>/);
    assert.match(layout, /LOVE_STAGE_SINGER\.x, LOVE_STAGE_SINGER\.z/);
    assert.match(singer, /performing/);
    assert.match(read('src/components/world/love/animation/useChibiAnimation.ts'), /performingRef\.current/);
  });
});

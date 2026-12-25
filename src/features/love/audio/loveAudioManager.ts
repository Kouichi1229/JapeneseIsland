/**
 * 戀愛心動島專屬 BGM 與心動 SE 的對外 Facade。
 *
 * 島上日常 BGM 為 `/audio/love/bgm/love_island_theme.mp3`；心動小劇場開始時
 * 淡出日常軌並淡入 `/audio/love/bgm/love_event_theme.mp3`，結束後再平滑接回。
 * 任一音檔缺席或播放失敗時，改用 Web Audio 合成和弦循環（日常 Fmaj7 → Em7
 * → Dm7 → G13；劇場 Cmaj7 → Am7 → Fmaj7 → G7 鋼琴）。語音播放期間由
 * loveVoicePlayer 呼叫 duckLoveBgm(true)，BGM 平滑降到 30%；
 * loveVisibilityGuard 切到背景時 suspendLoveBgm() 會同時暫停兩軌。
 *
 * 實作依職責拆在 `./bgm/`：音量與讓位規則（loveBgmMix）、元素淡入淡出
 * （loveBgmFade）、合成軌（loveBgmSynth）、單軌播放狀態機（loveBgmChannel）。
 * 本檔只保留設定狀態與公開 API，呼叫端（島嶼、劇場、卡拉 OK）完全不用改。
 */
import { getSharedAudioContext, unlockAudioContext } from '../../audio/context/audioSession';
import { isSoundEnabled } from '../../audio/sfx/synth';
import { playRecordedSound } from '../../audio/recorded/recordedSound';
import { synthLoveSe, type LoveSeName } from './loveSeSynth';
import { cancelAllFades, cancelFade, disposeAudioElement, fadeElementTo } from './bgm/loveBgmFade';
import {
  clampLoveBgmVolume,
  loveBgmChannelVolume,
  loveBgmShouldResume,
  loveBgmShouldSuspend,
  loveBgmSynthVolume,
  type LoveBgmMixState,
} from './bgm/loveBgmMix';
import { EVENT_CHORDS, ISLAND_CHORDS, fadeSynthTo, stopSynth } from './bgm/loveBgmSynth';
import {
  fadeChannelTo,
  makeChannel,
  switchToChannel,
  type BgmChannel,
  type LoveBgmChannelMix,
} from './bgm/loveBgmChannel';

export type LoveBgmSettings = { enabled: boolean; volume: number };
export type { LoveSeName };

const BGM_SRC = '/audio/love/bgm/love_island_theme.mp3';
const EVENT_BGM_SRC = '/audio/love/bgm/love_event_theme.mp3';

const island = makeChannel(BGM_SRC, ISLAND_CHORDS);
const event = makeChannel(EVENT_BGM_SRC, EVENT_CHORDS);
const channels = [island, event];

let settings: LoveBgmSettings = { enabled: true, volume: 0.18 };
let ducked = false;
/** 星光 Live 演唱期間：兩軌日常／劇場 BGM 完全靜音，讓主題曲獨佔。 */
let liveSilenced = false;
let started = false;
let suspendedByVisibility = false;

function mixState(): LoveBgmMixState {
  return { volume: settings.volume, ducked, liveSilenced };
}

/** 劇場播放期間日常軌保持靜音，避免解除語音閃避時把日常 BGM 拉回來。 */
function channelMix(channel: BgmChannel): LoveBgmChannelMix {
  const track = { isIslandChannel: channel === island, eventStarted: event.started };
  const state = mixState();
  return { audio: loveBgmChannelVolume(state, track), synth: loveBgmSynthVolume(state, track) };
}

/** 尚未手勢解鎖時，下一次觸控才重試；靜音或已離開島上就不重試。 */
function canRetryPlayback() {
  return island.started && settings.enabled && !suspendedByVisibility;
}

function applyMix(fadeMs: number) {
  for (const channel of channels) {
    const mix = channelMix(channel);
    if (channel.audio && !channel.audio.paused) {
      fadeElementTo(channel.audio, mix.audio, fadeMs);
    }
    fadeSynthTo(channel, mix.synth, fadeMs / 1000);
  }
}

export function startLoveBgm(next: LoveBgmSettings) {
  settings = { enabled: next.enabled, volume: clampLoveBgmVolume(next.volume) };
  suspendedByVisibility = false;
  if (!settings.enabled) {
    stopLoveBgm(200);
    return;
  }
  started = true;
  island.started = true;
  // iOS 必須在同一個手勢內 resume + 播放緩衝，否則之後整段 BGM 會靜音。
  unlockAudioContext();
  switchToChannel(island, 900, channelMix(island), canRetryPlayback);
}

export function updateLoveBgmSettings(next: LoveBgmSettings) {
  const wasEnabled = settings.enabled;
  settings = { enabled: next.enabled, volume: clampLoveBgmVolume(next.volume) };
  if (!settings.enabled) {
    stopLoveBgm(250);
    return;
  }
  if (!started || !wasEnabled) {
    startLoveBgm(settings);
    return;
  }
  applyMix(350);
}

export function stopLoveBgm(fadeMs = 700) {
  started = false;
  ducked = false;
  liveSilenced = false;
  suspendedByVisibility = false;
  cancelAllFades();
  // 先把兩軌的元素都脫離模組狀態，任何進行中的 play／fade 都不會再摸到它們。
  const targets = channels.map((channel) => {
    const audio = channel.audio;
    channel.audio = null;
    channel.started = false;
    stopSynth(channel, fadeMs);
    return audio;
  });
  // 淡出後立刻 pause() + currentTime = 0 + 清空 src，讓瀏覽器收回解碼資源。
  for (const target of targets) {
    if (target) fadeElementTo(target, 0, Math.max(80, fadeMs), () => disposeAudioElement(target));
  }
}

/** 進入心動劇場：日常 BGM 淡出讓位，劇場專屬鋼琴曲淡入循環。 */
export function startLoveEventBgm(fadeMs = 700) {
  if (!settings.enabled) return;
  suspendedByVisibility = false;
  event.started = true;
  unlockAudioContext();
  switchToChannel(event, fadeMs, channelMix(event), canRetryPlayback);
  if (island.audio && !island.audio.paused) fadeChannelTo(island, 0, fadeMs);
  fadeSynthTo(island, 0.0001, fadeMs / 1000);
}

/** 劇場結束：劇場曲淡出，日常 BGM 依原本音量平滑接回。 */
export function stopLoveEventBgm(fadeMs = 800) {
  const wasStarted = event.started;
  event.started = false;
  if (event.audio) cancelFade(event.audio);
  const target = event.audio;
  event.audio = null;
  stopSynth(event, fadeMs);
  if (target) fadeElementTo(target, 0, Math.max(80, fadeMs), () => disposeAudioElement(target));
  if (!wasStarted || !started || !settings.enabled || suspendedByVisibility) return;
  switchToChannel(island, fadeMs, channelMix(island), canRetryPlayback);
  fadeSynthTo(island, channelMix(island).synth, fadeMs / 1000);
}

/** 切換分頁或縮到背景：立刻暫停兩軌 BGM（含合成軌），不破壞播放狀態。 */
export function suspendLoveBgm() {
  if (!loveBgmShouldSuspend({ started, suspended: suspendedByVisibility })) return;
  suspendedByVisibility = true;
  cancelAllFades();
  for (const channel of channels) {
    const audio = channel.audio;
    if (audio && !audio.paused) audio.pause();
    stopSynth(channel, 150);
  }
}

/** 回到前景且仍在島上、非靜音時續播 BGM；劇場開啟時只續播劇場曲。 */
export function resumeLoveBgm() {
  if (!loveBgmShouldResume({ started, enabled: settings.enabled, suspended: suspendedByVisibility })) {
    suspendedByVisibility = false;
    return;
  }
  suspendedByVisibility = false;
  // 通話或鎖屏後 iOS 常把 AudioContext 留在 interrupted，先解鎖再續播。
  unlockAudioContext();
  if (event.started) switchToChannel(event, 400, channelMix(event), canRetryPlayback);
  else switchToChannel(island, 400, channelMix(island), canRetryPlayback);
}

/**
 * 星光 Live 演唱開始／結束：把日常與劇場兩軌 BGM 淡出到 0，讓 reina_theme.mp3 獨佔，
 * 結束後依原本的音量與劇場狀態平滑接回。分頁暫停仍由 loveVisibilityGuard 負責。
 */
export function silenceLoveBgmForLive(active: boolean, fadeMs = 700) {
  if (liveSilenced === active) return;
  liveSilenced = active;
  if (!started) return;
  applyMix(fadeMs);
}

export function isLoveBgmLiveSilenced() {
  return liveSilenced;
}

export function duckLoveBgm(value: boolean) {
  if (ducked === value) return;
  ducked = value;
  if (!started) return;
  applyMix(value ? 300 : 650);
}

export function isLoveBgmStarted() {
  return started;
}

export function isLoveEventBgmStarted() {
  return event.started;
}

/** 優先播放 `/audio/love/se/{name}.mp3`；沒有檔案時同步合成對應音效。 */
export function playLoveSe(name: LoveSeName) {
  if (!isSoundEnabled()) return;
  unlockAudioContext();
  playRecordedSound(`/audio/love/se/${name}.mp3`, () => synthLoveSe(name), 0.8);
}

/** 音訊工作階段健檢用：目前共用的 AudioContext 是否已就緒。 */
export function isLoveAudioContextRunning() {
  return getSharedAudioContext()?.state === 'running';
}

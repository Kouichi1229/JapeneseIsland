/**
 * BGM 單軌的播放狀態機：`<audio>` 元素建立、播放失敗的合成軌接手、
 * 分頁解鎖後的重試，以及軌道切換時的淡入淡出。
 */
import { fadeElementTo } from './loveBgmFade';
import { isLoveBgmAutoplayBlocked } from './loveBgmMix';
import { fadeSynthTo, startSynth, type LoveBgmSynthState } from './loveBgmSynth';

export type BgmChannel = {
  src: string;
  chords: number[][];
  audio: HTMLAudioElement | null;
  failed: boolean;
  synth: LoveBgmSynthState | null;
  started: boolean;
};

export type LoveBgmChannelMix = {
  /** 音檔軌目標音量。 */
  audio: number;
  /** 合成軌目標音量。 */
  synth: number;
};

export function makeChannel(src: string, chords: number[][]): BgmChannel {
  return { src, chords, audio: null, failed: false, synth: null, started: false };
}

export function fadeChannelTo(channel: BgmChannel, target: number, durationMs: number, onDone?: () => void) {
  if (!channel.audio) return;
  fadeElementTo(channel.audio, target, durationMs, onDone);
}

let playbackRetryArmed = false;

/**
 * 行動瀏覽器在尚未手勢解鎖時會拒絕 play()；註冊一次性的 pointerdown／touchstart
 * 重試，避免把「還沒解鎖」誤判成音檔損壞。
 */
function armPlaybackRetry(channel: BgmChannel, volume: number, canRetry: () => boolean) {
  if (playbackRetryArmed || typeof window === 'undefined') return;
  playbackRetryArmed = true;
  const retry = () => {
    playbackRetryArmed = false;
    window.removeEventListener('pointerdown', retry);
    window.removeEventListener('touchstart', retry);
    const audio = channel.audio;
    if (canRetry() && audio && audio.paused) startAudio(channel, volume, canRetry);
  };
  window.addEventListener('pointerdown', retry, { once: true });
  window.addEventListener('touchstart', retry, { once: true, passive: true });
}

export function startAudio(channel: BgmChannel, volume: number, canRetry: () => boolean = () => true) {
  if (!channel.audio) {
    channel.audio = new Audio(channel.src);
    channel.audio.loop = true;
    channel.audio.preload = 'auto';
    channel.audio.setAttribute('playsinline', '');
    // 舊版 iOS Safari 只認 webkit-playsinline，少了它會把音訊切到全螢幕播放器。
    channel.audio.setAttribute('webkit-playsinline', '');
    channel.audio.volume = 0;
    channel.audio.addEventListener('error', () => {
      channel.failed = true;
      channel.audio?.pause();
      startSynth(channel, volume);
    });
  }
  const played = channel.audio.play();
  if (played) {
    played.catch((error: unknown) => {
      if (isLoveBgmAutoplayBlocked(error)) {
        armPlaybackRetry(channel, volume, canRetry);
        return;
      }
      channel.failed = true;
      startSynth(channel, volume);
    });
  }
  fadeChannelTo(channel, volume, 900);
}

export function switchToChannel(channel: BgmChannel, fadeMs: number, mix: LoveBgmChannelMix, canRetry?: () => boolean) {
  if (channel.audio && !channel.failed) {
    if (channel.audio.paused) startAudio(channel, mix.audio, canRetry);
    else fadeChannelTo(channel, mix.audio, Math.min(fadeMs, 500));
    return;
  }
  if (channel.failed) {
    startSynth(channel, mix.synth);
    fadeSynthTo(channel, mix.synth, Math.min(0.6, fadeMs / 1000));
    return;
  }
  startAudio(channel, mix.audio, canRetry);
}

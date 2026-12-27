/**
 * ゆいレール 車內廣播播放器（AivisSpeech 預先合成 MP3）。
 *
 * 只用 `HTMLAudioElement` 播放 `public/audio/okinawa/yui-rail-*.mp3`，
 * 絕不呼叫 `speechSynthesis` 或任何瀏覽器機械 TTS。音檔缺失（404）、
 * 自動播放被瀏覽器攔截或 Web Audio 濾波失敗時一律靜默失敗，
 * 乘車動畫、LED 跑馬燈與字幕完全不受影響。
 */
import { releaseAudioDuck, requestAudioDuck } from '../../audio/context/audioDucking';
import { getSharedAudioContext } from '../../audio/context/audioSession';
import { readBgmVolume, readSfxEnabled } from '../../audio/persistence/audioPreferencesStorage';
import { okinawaRailBroadcast, type OkinawaRailBroadcastId } from '../engine/okinawaRailBroadcast';

export interface OkinawaRailBroadcastPlayback {
  stop: () => void;
}

const DUCK_REASON = 'yui-rail-broadcast';
const NOOP_PLAYBACK: OkinawaRailBroadcastPlayback = { stop: () => undefined };

function releaseResource(resource: { disconnect?: () => void } | null) {
  try {
    resource?.disconnect?.();
  } catch {
    // 已經斷線的節點再斷一次會丟錯，忽略即可。
  }
}

/**
 * 播放一次站員廣播；回傳的 `stop()` 會立刻停止並釋放音訊節點。
 * 必須由使用者互動（購票）觸發，手機才會允許播放。
 */
export function startOkinawaRailBroadcast(id: OkinawaRailBroadcastId): OkinawaRailBroadcastPlayback {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return NOOP_PLAYBACK;
  if (!readSfxEnabled(true)) return NOOP_PLAYBACK;

  const broadcast = okinawaRailBroadcast(id);
  const volume = Math.min(1, Math.max(0, readBgmVolume(0.85)));
  const audio = new Audio(`/${broadcast.audioSrc}`);
  audio.preload = 'auto';
  audio.volume = volume;
  audio.setAttribute('playsinline', '');
  audio.setAttribute('webkit-playsinline', '');

  let source: MediaElementAudioSourceNode | null = null;
  let filter: BiquadFilterNode | null = null;
  const context = getSharedAudioContext();
  if (context) {
    try {
      source = context.createMediaElementSource(audio);
      filter = context.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1250;
      filter.Q.value = 0.6;
      source.connect(filter);
      filter.connect(context.destination);
    } catch {
      releaseResource(filter);
      releaseResource(source);
      filter = null;
      source = null;
    }
  }

  let stopped = false;
  const stop = () => {
    if (stopped) return;
    stopped = true;
    releaseAudioDuck(DUCK_REASON);
    try {
      audio.pause();
      audio.currentTime = 0;
      audio.onended = null;
      audio.onerror = null;
      audio.removeAttribute('src');
      audio.load();
    } catch {
      // 尚未可 seek 的元素直接略過。
    }
    releaseResource(filter);
    releaseResource(source);
    filter = null;
    source = null;
  };

  requestAudioDuck(DUCK_REASON);
  audio.onended = stop;
  audio.onerror = stop;

  try {
    const played = audio.play();
    if (played && typeof played.catch === 'function') played.catch(() => stop());
  } catch {
    stop();
  }
  return { stop };
}

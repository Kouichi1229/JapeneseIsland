/**
 * 接駁巴士車內廣播播放器（AivisSpeech 預先合成 MP3）。
 *
 * 只用 `HTMLAudioElement` 播放 `public/audio/okinawa/shuttle-bus-*.mp3`，
 * 絕不呼叫 `speechSynthesis` 或任何瀏覽器機械 TTS。音檔缺失（404）、
 * 自動播放被瀏覽器攔截或 Web Audio 濾波失敗時一律靜默失敗，
 * 乘車動畫與中英雙語字幕完全不受影響。
 *
 * 本檔只負責「建立音源並播放一次」；同步觸發由
 * `SenagaShuttleBusFeature` 在玩家點擊確認的同一手勢中呼叫。
 */
import { releaseAudioDuck, requestAudioDuck } from '../../audio/context/audioDucking';
import { getSharedAudioContext } from '../../audio/context/audioSession';
import { readBgmVolume, readSfxEnabled } from '../../audio/persistence/audioPreferencesStorage';
import {
  okinawaShuttleBusAudioSrc,
  type OkinawaShuttleBusDestinationId,
} from '../../../data/okinawa/shuttleBus';
import { okinawaShuttleBusBroadcastGain } from './okinawaShuttleBusBroadcastGain';

export type OkinawaShuttleBusBroadcastFailure = 'missing' | 'blocked';

export interface OkinawaShuttleBusBroadcastHandlers {
  /** 正常播完。 */
  onEnded?: () => void;
  /** 音檔不存在（missing）或被瀏覽器擋下（blocked）。 */
  onError?: (reason: OkinawaShuttleBusBroadcastFailure) => void;
}

export interface OkinawaShuttleBusBroadcastPlayback {
  stop: () => void;
}

const DUCK_REASON = 'shuttle-bus-broadcast';

function releaseResource(resource: { disconnect?: () => void } | null) {
  try {
    resource?.disconnect?.();
  } catch {
    // 已經斷線的節點再斷一次會丟錯，忽略即可。
  }
}

/**
 * 播放一次接駁巴士車內廣播；回傳的 `stop()` 會立刻停止並釋放音訊節點。
 *
 * 必須由使用者互動（點「上車出發」）**同步**呼叫，手機才會允許播放；
 * 環境不支援、玩家關閉音效或該目的地沒有音檔時回傳 null，呼叫端改以雙語字幕降級。
 */
export function startOkinawaShuttleBusBroadcast(
  id: OkinawaShuttleBusDestinationId,
  handlers: OkinawaShuttleBusBroadcastHandlers = {},
): OkinawaShuttleBusBroadcastPlayback | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
  if (!readSfxEnabled(true)) return null;

  const src = okinawaShuttleBusAudioSrc(id);
  if (!src) return null;

  const volume = Math.min(1, Math.max(0, readBgmVolume(0.85)));
  const audio = new Audio(`/${src}`);
  audio.preload = 'auto';
  // 音量衰減全部交給 GainNode，元素本身維持 1.0 才不會二次壓低響度。
  audio.volume = 1;
  audio.setAttribute('playsinline', '');
  audio.setAttribute('webkit-playsinline', '');

  let source: MediaElementAudioSourceNode | null = null;
  let filter: BiquadFilterNode | null = null;
  let gain: GainNode | null = null;
  let compressor: DynamicsCompressorNode | null = null;
  const context = getSharedAudioContext();
  if (context) {
    try {
      source = context.createMediaElementSource(audio);
      filter = context.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1250;
      filter.Q.value = 0.6;
      gain = context.createGain();
      gain.gain.value = okinawaShuttleBusBroadcastGain({ enabled: true, volume });
      compressor = context.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.knee.value = 12;
      compressor.ratio.value = 12;
      compressor.attack.value = 0.003;
      compressor.release.value = 0.25;
      source.connect(filter);
      filter.connect(gain);
      gain.connect(compressor);
      compressor.connect(context.destination);
    } catch {
      releaseResource(compressor);
      releaseResource(gain);
      releaseResource(filter);
      releaseResource(source);
      compressor = null;
      gain = null;
      filter = null;
      source = null;
    }
  }

  let stopped = false;
  let manualStop = false;
  const stop = () => {
    if (stopped) return;
    stopped = true;
    releaseAudioDuck(DUCK_REASON);
    // 404／解碼失敗時 `audio.error` 會先被設定，藉此區分「沒有音檔」與「播放被擋」。
    const missing = Boolean(audio.error);
    const ended = Boolean(audio.ended);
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
    releaseResource(compressor);
    releaseResource(gain);
    releaseResource(filter);
    releaseResource(source);
    compressor = null;
    gain = null;
    filter = null;
    source = null;
    if (missing) handlers.onError?.('missing');
    else if (!manualStop && !ended) handlers.onError?.('blocked');
    else handlers.onEnded?.();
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
  return {
    stop: () => {
      manualStop = true;
      stop();
    },
  };
}

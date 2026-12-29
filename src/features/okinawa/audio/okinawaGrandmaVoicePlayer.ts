/**
 * 老奶奶彩蛋 CG 的日文語音播放器（預先合成的 MP3）。
 *
 * 只用 `HTMLAudioElement` 播放 `public/audio/okinawa/pokago-grandma_*.mp3`，
 * 不呼叫任何瀏覽器 TTS。音檔缺失、Autoplay 被擋或玩家關閉音效時一律靜默失敗，
 * 台詞、選項與成就流程完全不受影響；呼叫端可用回傳的 `stop()` 在換句時立刻切斷。
 */
import { releaseAudioDuck, requestAudioDuck } from '../../audio/context/audioDucking';
import { readBgmVolume, readSfxEnabled } from '../../audio/persistence/audioPreferencesStorage';
import {
  okinawaGrandmaCgAudioSrc,
  type OkinawaGrandmaCgVoiceId,
} from '../../../data/okinawa/travelCasualChats/grandmaCgScript';

export type OkinawaGrandmaVoiceFailure = 'missing' | 'blocked';

export interface OkinawaGrandmaVoiceHandlers {
  onEnded?: () => void;
  onError?: (reason: OkinawaGrandmaVoiceFailure) => void;
}

export interface OkinawaGrandmaVoicePlayback {
  stop: () => void;
}

const DUCK_REASON = 'okinawa-grandma-cg-voice';

/**
 * 播放一句老奶奶語音；必須由使用者點擊「開始對話／下一句／選項」時同步呼叫，
 * 手機瀏覽器才會允許播放。環境不支援或音效關閉時回傳 null。
 */
export function startOkinawaGrandmaVoice(
  voice: OkinawaGrandmaCgVoiceId,
  handlers: OkinawaGrandmaVoiceHandlers = {},
): OkinawaGrandmaVoicePlayback | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
  if (!readSfxEnabled(true)) return null;

  const audio = new Audio(okinawaGrandmaCgAudioSrc(voice));
  audio.preload = 'auto';
  audio.volume = Math.min(1, Math.max(0, readBgmVolume(0.9)));
  audio.setAttribute('playsinline', '');
  audio.setAttribute('webkit-playsinline', '');

  let stopped = false;
  let manualStop = false;
  const stop = () => {
    if (stopped) return;
    stopped = true;
    releaseAudioDuck(DUCK_REASON);
    // 404／解碼失敗會先設定 audio.error；據此區分「沒有音檔」與「播放被擋」。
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

import { unlockAudioContext } from '../context/audioSession';

/** 神社參拜用的真實錄音；檔案位於 public/audio/shrine/。 */
export const SHRINE_RECORDINGS = {
  coin: '/audio/shrine/shrine-coin.mp3',
  bell: '/audio/shrine/shrine-bell.mp3',
  clap: '/audio/shrine/shrine-clap.mp3',
  omikuji: '/audio/shrine/shrine-omikuji.mp3',
} as const;

const elements = new Map<string, HTMLAudioElement>();
const unavailable = new Set<string>();

function getElement(src: string): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
  const cached = elements.get(src);
  if (cached) return cached;

  const audio = new Audio(src);
  audio.preload = 'auto';
  audio.setAttribute('playsinline', '');
  audio.setAttribute('webkit-playsinline', '');
  audio.addEventListener('error', () => unavailable.add(src));
  audio.load();
  elements.set(src, audio);
  return audio;
}

/** 在神社頁面掛載時預載四段真實錄音；不阻塞首次互動。 */
export function primeShrineRecordings() {
  if (typeof window === 'undefined') return;
  Object.values(SHRINE_RECORDINGS).forEach((src) => getElement(src));
}

/**
 * 優先播放真實錄音；音檔尚未載入或播放失敗時，同步呼叫 fallback 的 Web Audio 合成音。
 * 必須在點擊事件中呼叫；每次重置 currentTime = 0，連續快速拍手不會重疊卡死。
 */
export function playRecordedSound(src: string, fallback: () => void, volume = 0.85): boolean {
  if (typeof window === 'undefined') {
    fallback();
    return false;
  }

  unlockAudioContext();

  if (unavailable.has(src)) {
    fallback();
    return false;
  }

  const audio = getElement(src);
  // readyState < HAVE_CURRENT_DATA：音檔還沒解碼完成，先出合成音避免手機完全無聲。
  if (!audio || audio.readyState < 2) {
    fallback();
    return false;
  }

  try {
    audio.volume = Math.min(1, Math.max(0, volume));
    audio.currentTime = 0;
  } catch {
    // 尚未可 seek 時 play() 仍會從頭播放。
  }

  const played = audio.play();
  if (played) {
    played.catch(() => {
      unavailable.add(src);
      fallback();
    });
  }
  return true;
}

/**
 * 只播放 `public/` 內的真實錄音（HTMLAudioElement），不產生任何 Web Audio 合成音。
 * 結緣神社搖鈴使用這條路徑；音檔缺失或播放被瀏覽器拒絕時保持安靜。
 */
export function playRecordedClip(src: string, volume = 0.85): boolean {
  if (typeof window === 'undefined' || unavailable.has(src)) return false;
  const audio = getElement(src);
  if (!audio) return false;

  try {
    audio.volume = Math.min(1, Math.max(0, volume));
    audio.currentTime = 0;
  } catch {
    // 尚未可 seek 時 play() 仍會從頭播放。
  }

  const played = audio.play();
  if (played) played.catch(() => { unavailable.add(src); });
  return Boolean(played);
}

/**
 * 全域 BGM 降音（audio ducking）狀態。
 *
 * 麥克風跟讀收音、沖繩範例音檔與 TTS 示範發音期間，BGM 必須降到原音量的 15%，
 * 讓玩家聽清楚示範並避免干擾語音辨識；播放結束後再淡回原本音量。
 * 多個來源可能重疊（例如範例音檔播完立刻開始錄音），因此以 reason 集合計數，
 * 全部釋放後才恢復 BGM。純狀態模組，不含 React 或音訊實作，方便單元測試。
 */

export type AudioDuckListener = (ducked: boolean) => void;

const activeReasons = new Set<string>();
const listeners = new Set<AudioDuckListener>();

export function isAudioDucked() {
  return activeReasons.size > 0;
}

/** 訂閱降音狀態變化；回傳取消訂閱函式。 */
export function subscribeAudioDuck(listener: AudioDuckListener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function notify(ducked: boolean) {
  listeners.forEach((listener) => {
    try {
      listener(ducked);
    } catch {
      // 單一訂閱者出錯不應影響其他 BGM 控制流程。
    }
  });
}

export function requestAudioDuck(reason: string) {
  const wasDucked = isAudioDucked();
  activeReasons.add(reason);
  if (!wasDucked) notify(true);
}

export function releaseAudioDuck(reason: string) {
  const wasDucked = isAudioDucked();
  if (!activeReasons.delete(reason)) return;
  if (wasDucked && !isAudioDucked()) notify(false);
}

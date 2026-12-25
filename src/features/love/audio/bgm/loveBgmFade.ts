/**
 * `<audio>` 元素的淡入淡出與資源釋放。
 *
 * 以 requestAnimationFrame 逐幀調整 volume，避免 Web Audio 與 HTMLAudioElement
 * 混用時的音量跳動；釋放時暫停、歸零並清空 src，讓瀏覽器立刻收回解碼緩衝。
 */

const fadeFrames = new Map<HTMLAudioElement, number>();

export function cancelFade(element: HTMLAudioElement) {
  const frame = fadeFrames.get(element);
  if (frame !== undefined) {
    window.cancelAnimationFrame(frame);
    fadeFrames.delete(element);
  }
}

export function cancelAllFades() {
  for (const frame of fadeFrames.values()) window.cancelAnimationFrame(frame);
  fadeFrames.clear();
}

export function fadeElementTo(element: HTMLAudioElement, target: number, durationMs: number, onDone?: () => void) {
  cancelFade(element);
  const from = element.volume;
  const start = performance.now();
  const step = (now: number) => {
    const progress = Math.min(1, (now - start) / Math.max(1, durationMs));
    element.volume = Math.max(0, Math.min(1, from + (target - from) * progress));
    if (progress < 1) {
      fadeFrames.set(element, window.requestAnimationFrame(step));
    } else {
      fadeFrames.delete(element);
      onDone?.();
    }
  };
  fadeFrames.set(element, window.requestAnimationFrame(step));
}

/** 徹底釋放 audio 元素：暫停、歸零並清空 src，讓瀏覽器立刻收回解碼緩衝。 */
export function disposeAudioElement(element: HTMLAudioElement) {
  try {
    element.pause();
    element.currentTime = 0;
    element.removeAttribute('src');
    element.load();
  } catch {
    // 元素已被瀏覽器回收時忽略。
  }
}

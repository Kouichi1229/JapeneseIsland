/**
 * 全站音訊工作階段（AudioContext）管理。
 *
 * 音效、假名發音、卡拉 OK 伴奏與日文語音都共用同一個 AudioContext，
 * 避免各模組各自 `new AudioContext()` 超過手機瀏覽器上限而被系統強制靜音。
 * 這裡同時集中處理 iOS／Android 的解鎖與容錯：手勢解鎖、回到前景、
 * 通話或藍牙切換後被標成 suspended 的復原，以及語音播放後的音訊 session 交還。
 *
 * 不含任何音色、頻率或旋律定義；那些留在 `src/utils/soundEffects.ts`。
 */

let context: AudioContext | null = null;
let gestureUnlocked = false;

/**
 * 全站唯一的 AudioContext 單例。音效、假名發音與卡拉 OK 伴奏都必須經由這裡取得，
 * 避免各模組各自 new AudioContext() 超過手機瀏覽器的上限而被系統強制靜音。
 */
export function getSharedAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtor) return null;
  // 關閉過的 context 不能重複使用，必須重建，否則之後所有音效都會靜音。
  if (!context || context.state === 'closed') {
    context = new AudioCtor();
    gestureUnlocked = false;
  }
  if (context.state !== 'running') void context.resume().catch(() => undefined);
  return context;
}

/** 相容舊呼叫端；新程式碼請使用 getSharedAudioContext()。 */
export function getAudioContext(): AudioContext | null {
  return getSharedAudioContext();
}

/**
 * 在真實手勢中解鎖 iOS 音訊：resume() 之外還要播放一次極短緩衝，
 * 否則 Safari 只會把 context 標成 running 卻仍然沒有聲音。
 */
export function unlockAudioContext() {
  const ctx = getSharedAudioContext();
  if (!ctx) return;
  if (ctx.state !== 'running') void ctx.resume().catch(() => undefined);
  if (gestureUnlocked) return;
  try {
    const source = ctx.createBufferSource();
    source.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
    source.connect(ctx.destination);
    source.start(0);
    gestureUnlocked = true;
  } catch {
    // 少數瀏覽器在 context 尚未就緒時會丟錯，下一次手勢再試即可。
  }
}

// 全域只註冊一次：任何觸控／點擊都能救回被 iOS 打斷的音訊，不必等玩家再點音效按鈕。
if (typeof window !== 'undefined') {
  const revive = () => unlockAudioContext();
  window.addEventListener('pointerdown', revive, { passive: true });
  window.addEventListener('touchstart', revive, { passive: true });
  window.addEventListener('keydown', revive);
  document.addEventListener('visibilitychange', () => {
    // 回到前景時音效與 BGM 兩條通道都要救回；iOS 常只把其中一條標成 suspended。
    if (!document.hidden) resumeAudioAfterSpeech();
  });
  window.addEventListener('focus', revive);
  window.addEventListener('pageshow', () => resumeAudioAfterSpeech());

  // 部分 Android／iOS 在通話、鎖屏或藍牙切換後會把 context 留在 suspended／interrupted，
  // 週期性檢查可避免玩家玩到一半突然整段靜音。
  window.setInterval(() => {
    if (document.hidden || !context || context.state === 'running') return;
    void context.resume().catch(() => undefined);
  }, 3000);
}

type SpeechFocusHandler = {
  /** 語音即將發聲：立刻暫停 BGM 與無聲 keep-alive，把音訊焦點讓給 speechSynthesis。 */
  suspend: () => void;
  /** 語音結束：把音訊焦點交還給 BGM。 */
  resume: () => void;
};

let speechFocusHandler: SpeechFocusHandler | null = null;
let speechFocusActive = false;

/** BgmManager 掛載時註冊；japaneseSpeech 發音前後會呼叫 request／releaseSpeechFocus()。 */
export function registerSpeechFocusHandler(handler: SpeechFocusHandler | null) {
  speechFocusHandler = handler;
  return () => {
    if (speechFocusHandler === handler) speechFocusHandler = null;
  };
}

/** 必須在使用者手勢內同步呼叫，手機才會把音訊焦點交給語音引擎。 */
export function requestSpeechFocus() {
  if (speechFocusActive) return;
  speechFocusActive = true;
  try {
    speechFocusHandler?.suspend();
  } catch {
    // BGM 暫停失敗不應阻止語音播放。
  }
}

export function releaseSpeechFocus() {
  if (!speechFocusActive) return;
  speechFocusActive = false;
  try {
    speechFocusHandler?.resume();
  } catch {
    // 單一 BGM 恢復失敗不應影響其他音訊流程。
  }
}

type BgmResumeHandler = () => void;
let bgmResumeHandler: BgmResumeHandler | null = null;

/** BgmManager 掛載時註冊；日文語音結束後由 resumeAudioAfterSpeech() 呼叫。 */
export function registerBgmResumeHandler(handler: BgmResumeHandler | null) {
  bgmResumeHandler = handler;
  return () => {
    if (bgmResumeHandler === handler) bgmResumeHandler = null;
  };
}

/**
 * iOS Safari 在 speechSynthesis 播放時會搶走音訊 session，導致 AudioContext 與 BGM
 * 被系統靜音。語音結束（或安全計時器判定已結束）後必須主動喚醒兩者。
 */
export function resumeAudioAfterSpeech() {
  unlockAudioContext();
  try {
    bgmResumeHandler?.();
  } catch {
    // 單一 BGM 恢復失敗不應影響其他音訊復原流程。
  }
}

let context: AudioContext | null = null;
let soundEnabled = true;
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

export function setSoundEnabled(enabled: boolean) {
  soundEnabled = enabled;
}

export function isSoundEnabled() {
  return soundEnabled;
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

interface ToneOptions {
  frequency: number;
  duration: number;
  type?: OscillatorType;
  gain?: number;
  delay?: number;
  endFrequency?: number;
}

function tone({ frequency, duration, type = 'sine', gain = 0.12, delay = 0, endFrequency }: ToneOptions) {
  const ctx = getSharedAudioContext();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const oscillator = ctx.createOscillator();
  const volume = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(Math.max(40, endFrequency), start + duration);
  volume.gain.setValueAtTime(0.0001, start);
  volume.gain.exponentialRampToValueAtTime(gain, start + 0.012);
  volume.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(volume).connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

/** 白噪音緩衝以取樣率＋長度為鍵快取，避免每次互動都重新產生數千個隨機樣本。 */
const noiseCache = new Map<string, AudioBuffer>();

function getNoiseBuffer(ctx: AudioContext, duration: number) {
  const key = `${ctx.sampleRate}:${duration}`;
  const cached = noiseCache.get(key);
  if (cached) return cached;
  const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let index = 0; index < sampleCount; index += 1) {
    data[index] = (Math.random() * 2 - 1) * (1 - index / sampleCount);
  }
  if (noiseCache.size > 8) noiseCache.clear();
  noiseCache.set(key, buffer);
  return buffer;
}

function noiseBurst(duration: number, gain: number, delay = 0, filterFrequency = 900) {
  const ctx = getSharedAudioContext();
  if (!ctx) return;
  const source = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const volume = ctx.createGain();
  const start = ctx.currentTime + delay;
  source.buffer = getNoiseBuffer(ctx, duration);
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(filterFrequency, start);
  volume.gain.setValueAtTime(gain, start);
  volume.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  source.connect(filter).connect(volume).connect(ctx.destination);
  source.start(start);
}

const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0];

export function playKarutaHit(combo = 1) {
  if (!soundEnabled) return;
  const lift = Math.min(5, Math.max(0, combo - 1));
  noiseBurst(0.07, 0.22, 0, 2600);
  tone({ frequency: 1180 + lift * 36, duration: 0.09, type: 'triangle', gain: 0.18 });
  [0, 1, 2].forEach((step) => {
    tone({
      frequency: PENTATONIC[Math.min(PENTATONIC.length - 1, step + lift)] * 2,
      duration: 0.22,
      type: 'sine',
      gain: 0.085,
      delay: 0.04 + step * 0.045,
    });
  });
}

export function playKarutaMiss() {
  if (!soundEnabled) return;
  noiseBurst(0.28, 0.34, 0, 420);
  tone({ frequency: 138, duration: 0.3, type: 'sine', gain: 0.24, endFrequency: 58 });
  tone({ frequency: 196, duration: 0.2, type: 'triangle', gain: 0.12, delay: 0.02, endFrequency: 92 });
}

export function playKarutaStart() {
  if (!soundEnabled) return;
  [523.25, 659.25, 783.99].forEach((frequency, index) => {
    tone({ frequency, duration: 0.24, type: 'triangle', gain: 0.1, delay: index * 0.08 });
  });
  noiseBurst(0.05, 0.16, 0.28, 3200);
}

/** 歌牌倒數 tick：沿用模組層級單例 AudioContext，不在計時器內建立新的 Audio 實例。 */
export function playKarutaTick(urgent = false) {
  if (!soundEnabled) return;
  tone({
    frequency: urgent ? 880 : 660,
    duration: urgent ? 0.07 : 0.05,
    type: 'triangle',
    gain: urgent ? 0.08 : 0.05,
  });
}

export function playKarutaVictory() {
  if (!soundEnabled) return;
  [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => {
    tone({ frequency, duration: 0.42, type: 'sine', gain: 0.1, delay: index * 0.09 });
    tone({ frequency: frequency * 2, duration: 0.3, type: 'triangle', gain: 0.04, delay: index * 0.09 + 0.02 });
  });
  noiseBurst(0.6, 0.12, 0.32, 5200);
}

export function playKarutaFinish() {
  if (!soundEnabled) return;
  [392, 523.25, 659.25].forEach((frequency, index) => {
    tone({ frequency, duration: 0.36, type: 'sine', gain: 0.09, delay: index * 0.11 });
  });
}

/** 和風煙火：咻——砰！的雙段音效 */
export function playFireworkSound() {
  if (!soundEnabled) return;
  tone({ frequency: 640, duration: 0.55, type: 'sawtooth', gain: 0.045, endFrequency: 1900 });
  noiseBurst(0.5, 0.09, 0, 2400);
  tone({ frequency: 158, duration: 0.5, type: 'sine', gain: 0.24, delay: 0.52, endFrequency: 46 });
  noiseBurst(0.62, 0.26, 0.52, 720);
  tone({ frequency: 920, duration: 0.26, type: 'triangle', gain: 0.05, delay: 0.54 });
}

/** 答對蓋章：紙張拍擊的低頻＋清脆印章落下的金屬 tick */
export function playStampSound() {
  if (!soundEnabled) return;
  noiseBurst(0.045, 0.3, 0, 3400);
  tone({ frequency: 152, duration: 0.16, type: 'sine', gain: 0.22, endFrequency: 62 });
  tone({ frequency: 1240, duration: 0.05, type: 'triangle', gain: 0.12 });
  tone({ frequency: 1860, duration: 0.09, type: 'sine', gain: 0.055, delay: 0.012 });
  tone({ frequency: 523.25, duration: 0.26, type: 'triangle', gain: 0.07, delay: 0.09 });
}

/** 屋台買三色糰子的可愛音效 */
export function playDangoChime() {
  if (!soundEnabled) return;
  [659.25, 783.99, 1046.5].forEach((frequency, index) => {
    tone({ frequency, duration: 0.18, type: 'triangle', gain: 0.09, delay: index * 0.07 });
  });
}


/** 點擊 3D 島嶼／開啟預覽卡：清脆木琴雙音（C5 → G5 柔和泛音） */
export function playIslandTap() {
  if (!soundEnabled) return;
  tone({ frequency: 523.25, duration: 0.16, type: 'sine', gain: 0.1 });
  tone({ frequency: 523.25, duration: 0.12, type: 'triangle', gain: 0.05, delay: 0.01 });
  tone({ frequency: 783.99, duration: 0.26, type: 'sine', gain: 0.08, delay: 0.07 });
  tone({ frequency: 1567.98, duration: 0.18, type: 'sine', gain: 0.026, delay: 0.08 });
}

/** 港口傳送／登島漫遊切換：輕快的風鈴上揚滑音 */
export function playPortalWarp() {
  if (!soundEnabled) return;
  [659.25, 830.61, 987.77, 1318.51].forEach((frequency, index) => {
    tone({ frequency, duration: 0.3, type: 'sine', gain: 0.075, delay: index * 0.075 });
    tone({ frequency: frequency * 2, duration: 0.2, type: 'triangle', gain: 0.022, delay: index * 0.075 + 0.01 });
  });
  tone({ frequency: 392, duration: 0.45, type: 'sine', gain: 0.045, delay: 0.18, endFrequency: 1568 });
}

/** 景點打卡／獲得金幣：相機快門＋金幣雙音叮噹 */
export function playSpotCheckIn() {
  if (!soundEnabled) return;
  noiseBurst(0.05, 0.2, 0, 4200);
  noiseBurst(0.035, 0.12, 0.055, 3000);
  tone({ frequency: 1046.5, duration: 0.14, type: 'triangle', gain: 0.09, delay: 0.09 });
  tone({ frequency: 1318.51, duration: 0.22, type: 'sine', gain: 0.08, delay: 0.16 });
  tone({ frequency: 2093, duration: 0.16, type: 'sine', gain: 0.03, delay: 0.17 });
}

/** 神社參拜：五円投入賽錢箱的金屬叮噹＋木箱共鳴 */
export function playCoinDrop() {
  if (!soundEnabled) return;
  noiseBurst(0.04, 0.16, 0, 5200);
  tone({ frequency: 1760, duration: 0.1, type: 'triangle', gain: 0.11 });
  tone({ frequency: 2637, duration: 0.16, type: 'sine', gain: 0.07, delay: 0.03 });
  tone({ frequency: 1046.5, duration: 0.2, type: 'sine', gain: 0.08, delay: 0.12 });
  noiseBurst(0.18, 0.09, 0.14, 820);
}

/** 金色尋寶光點：清脆的三連音＋細碎金光沙沙聲 */
export function playTreasureChime() {
  if (!soundEnabled) return;
  noiseBurst(0.06, 0.12, 0, 6200);
  [1046.5, 1318.51, 1567.98, 2093].forEach((frequency, index) => {
    tone({ frequency, duration: 0.26, type: 'sine', gain: 0.085 - index * 0.012, delay: index * 0.055 });
  });
  tone({ frequency: 523.25, duration: 0.3, type: 'triangle', gain: 0.06, delay: 0.02 });
  noiseBurst(0.22, 0.06, 0.1, 7800);
}

/** 手水舍：竹勺舀水與水柱落在掌心的清澈水聲 */
export function playWaterPour() {
  if (!soundEnabled) return;
  noiseBurst(0.16, 0.14, 0, 2400);
  noiseBurst(0.24, 0.1, 0.06, 1500);
  tone({ frequency: 1320, duration: 0.18, type: 'sine', gain: 0.05, endFrequency: 720 });
  tone({ frequency: 880, duration: 0.26, type: 'sine', gain: 0.045, delay: 0.05, endFrequency: 520 });
  tone({ frequency: 1760, duration: 0.12, type: 'triangle', gain: 0.03, delay: 0.03 });
}

/** 神社參拜：清脆的木質拍手聲（兩掌相擊的高頻瞬態＋短木腔共鳴）。 */
export function playWoodClap(strength = 1) {
  if (!soundEnabled) return;
  const gain = 0.26 * Math.min(1.4, Math.max(0.6, strength));
  noiseBurst(0.04, gain, 0, 5600);
  noiseBurst(0.06, gain * 0.62, 0.012, 3400);
  tone({ frequency: 1240, duration: 0.07, type: 'triangle', gain: 0.15, endFrequency: 460 });
  tone({ frequency: 2480, duration: 0.05, type: 'square', gain: 0.045, delay: 0.004, endFrequency: 900 });
}

/** 神社參拜：搖響鈴緒的清脆鈴聲 */
export function playSuzuBell() {
  if (!soundEnabled) return;
  noiseBurst(0.2, 0.07, 0, 6200);
  [1568, 2093, 2637, 3136].forEach((frequency, index) => {
    tone({
      frequency,
      duration: 0.46 - index * 0.06,
      type: 'sine',
      gain: 0.055 - index * 0.008,
      delay: index * 0.022,
    });
  });
  tone({ frequency: 392, duration: 0.26, type: 'triangle', gain: 0.05, delay: 0.02 });
}

/** 按鈕點擊／分頁切換：極輕柔的木質按鍵聲 */
export function playUiClick() {
  if (!soundEnabled) return;
  noiseBurst(0.025, 0.07, 0, 2400);
  tone({ frequency: 640, duration: 0.06, type: 'triangle', gain: 0.045, endFrequency: 420 });
}

/** 卡拉 OK：唸對歌詞的清脆音符 */
export function playKaraokeNote(step = 0) {
  if (!soundEnabled) return;
  const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
  const frequency = scale[Math.min(scale.length - 1, Math.max(0, step % scale.length))];
  tone({ frequency, duration: 0.24, type: 'sine', gain: 0.1 });
  tone({ frequency: frequency * 2, duration: 0.16, type: 'triangle', gain: 0.03, delay: 0.01 });
}

/** 卡拉 OK 節奏模式：打拍子回饋 */
export function playBeatHit(combo = 1) {
  if (!soundEnabled) return;
  const lift = Math.min(4, Math.max(0, combo - 1));
  noiseBurst(0.03, 0.1, 0, 2600);
  tone({ frequency: 880 + lift * 60, duration: 0.09, type: 'square', gain: 0.05 });
}

/** 下落式單字音 Game：擊中單字卡的清脆打擊音（PERFECT 帶金屬泛音，GREAT 為柔和木音） */
export function playWordHit(combo = 1, perfect = true) {
  if (!soundEnabled) return;
  const lift = Math.min(6, Math.max(0, combo - 1));
  const base = perfect ? 1046.5 + lift * 28 : 783.99 + lift * 18;
  noiseBurst(perfect ? 0.045 : 0.03, perfect ? 0.14 : 0.09, 0, perfect ? 4200 : 2200);
  tone({ frequency: base, duration: 0.11, type: perfect ? 'triangle' : 'sine', gain: perfect ? 0.16 : 0.11 });
  tone({ frequency: base * 1.5, duration: 0.09, type: 'sine', gain: perfect ? 0.07 : 0.04, delay: 0.012 });
  if (perfect) tone({ frequency: base * 2, duration: 0.16, type: 'sine', gain: 0.03, delay: 0.03 });
}

/** 下落式單字音 Game：漏接單字卡的短促低音 */
export function playWordMiss() {
  if (!soundEnabled) return;
  tone({ frequency: 196, duration: 0.16, type: 'sine', gain: 0.1, endFrequency: 110 });
  noiseBurst(0.08, 0.06, 0, 700);
}

/** 下落式單字音 Game：整句單字全數擊中的行內獎勵音 */
export function playLineCleared() {
  if (!soundEnabled) return;
  [659.25, 880, 1046.5, 1318.51].forEach((frequency, index) => {
    tone({ frequency, duration: 0.24, type: 'triangle', gain: 0.075, delay: index * 0.06 });
    tone({ frequency: frequency * 2, duration: 0.14, type: 'sine', gain: 0.022, delay: index * 0.06 + 0.01 });
  });
}

/** 卡拉 OK 結算：紅白歌唱舞台的勝利號角 */
export function playKaraokeVictory() {
  if (!soundEnabled) return;
  [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((frequency, index) => {
    tone({ frequency, duration: 0.4, type: 'triangle', gain: 0.08, delay: index * 0.1 });
    tone({ frequency: frequency * 2, duration: 0.24, type: 'sine', gain: 0.025, delay: index * 0.1 + 0.02 });
  });
  noiseBurst(0.5, 0.08, 0.45, 6000);
}

/** 伊勢神宮玉砂利：踩在白色碎石上的沙沙聲 */
export function playGravelCrunch() {
  if (!soundEnabled) return;
  noiseBurst(0.09, 0.11, 0, 5200);
  noiseBurst(0.12, 0.08, 0.07, 3600);
  noiseBurst(0.08, 0.05, 0.15, 6400);
  tone({ frequency: 420, duration: 0.06, type: 'triangle', gain: 0.03, endFrequency: 260 });
}

/** 伊勢神宮古杉林：短促清亮的鳥鳴 */
export function playForestBirds() {
  if (!soundEnabled) return;
  tone({ frequency: 2350, duration: 0.1, type: 'sine', gain: 0.05, endFrequency: 3100 });
  tone({ frequency: 2850, duration: 0.09, type: 'sine', gain: 0.045, delay: 0.16, endFrequency: 2200 });
  tone({ frequency: 2600, duration: 0.12, type: 'sine', gain: 0.04, delay: 0.34, endFrequency: 3300 });
  noiseBurst(0.5, 0.02, 0, 1200);
}

/** 嚴島神社拍照：兩段式機械快門（反光鏡上升＋簾幕關閉）。 */
export function playCameraShutter() {
  if (!soundEnabled) return;
  unlockAudioContext();
  noiseBurst(0.028, 0.3, 0, 7200);
  noiseBurst(0.05, 0.16, 0.055, 4200);
  tone({ frequency: 320, duration: 0.045, type: 'square', gain: 0.08, endFrequency: 160 });
  tone({ frequency: 2100, duration: 0.03, type: 'triangle', gain: 0.05, delay: 0.006, endFrequency: 1300 });
}

/** 桜神宮結緣花帶：清爽的風鈴（複數金屬管錯開敲響）。 */
export function playWindChime() {
  if (!soundEnabled) return;
  const pipes = [2093, 2637, 3136, 3520];
  pipes.forEach((frequency, index) => {
    tone({
      frequency,
      duration: 0.62 - index * 0.07,
      type: 'sine',
      gain: 0.05 - index * 0.006,
      delay: index * 0.055,
    });
  });
  tone({ frequency: 1318.5, duration: 0.9, type: 'sine', gain: 0.03, delay: 0.02 });
  noiseBurst(0.34, 0.02, 0.02, 9000);
}

/** 靜心一禮：低沉的梵鐘殘響（基頻＋非整數泛音，模擬青銅鐘體）。 */
export function playTempleBell() {
  if (!soundEnabled) return;
  tone({ frequency: 146.83, duration: 2.0, type: 'sine', gain: 0.13, endFrequency: 132 });
  tone({ frequency: 220, duration: 1.5, type: 'sine', gain: 0.06, delay: 0.01 });
  tone({ frequency: 349.23, duration: 1.1, type: 'triangle', gain: 0.035, delay: 0.02 });
  tone({ frequency: 523.25, duration: 0.8, type: 'sine', gain: 0.022, delay: 0.04 });
  noiseBurst(0.22, 0.05, 0, 1800);
}

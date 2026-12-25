/**
 * 戀愛島 BGM 的音量與播放狀態純計算（不碰 window／Audio／React）。
 *
 * 三種讓位情境都在這裡定義，呼叫端只負責把狀態傳進來：
 * 1. 語音播放時 duck 到 30%。
 * 2. 心動劇場期間日常軌完全靜音，只留劇場曲。
 * 3. 星光 Live 演唱期間兩軌都靜音，讓 reina_theme.mp3 獨佔。
 */

export const LOVE_BGM_DUCK_RATIO = 0.3;

export type LoveBgmMixState = {
  volume: number;
  ducked: boolean;
  liveSilenced: boolean;
};

export type LoveBgmTrackMix = {
  /** 這一軌是否為島嶼日常 BGM。 */
  isIslandChannel: boolean;
  /** 劇場曲是否正在播放。 */
  eventStarted: boolean;
};

export function clampLoveBgmVolume(volume: number): number {
  if (!Number.isFinite(volume)) return 0;
  return Math.max(0, Math.min(1, volume));
}

/** 實際輸出音量：設定音量 ×（語音 duck 時 30%）。 */
export function loveBgmEffectiveVolume({ volume, ducked }: LoveBgmMixState): number {
  return clampLoveBgmVolume(volume) * (ducked ? LOVE_BGM_DUCK_RATIO : 1);
}

/** 音檔軌音量。 */
export function loveBgmChannelVolume(state: LoveBgmMixState, track: LoveBgmTrackMix): number {
  if (state.liveSilenced) return 0;
  return track.isIslandChannel && track.eventStarted ? 0 : loveBgmEffectiveVolume(state);
}

/** 合成軌音量：比音檔軌低約 28%，避免蓋過角色語音。 */
export function loveBgmSynthVolume(state: LoveBgmMixState, track: LoveBgmTrackMix): number {
  if (state.liveSilenced) return 0.0001;
  return track.isIslandChannel && track.eventStarted ? 0.0001 : loveBgmEffectiveVolume(state) * 0.72;
}

/** 切到背景／pagehide／失焦：仍在播放且尚未暫停時才需要暫停。 */
export function loveBgmShouldSuspend({ started, suspended }: { started: boolean; suspended: boolean }): boolean {
  return started && !suspended;
}

/** 回到前景：必須是「因切換分頁而暫停」、仍在島上且未靜音才續播。 */
export function loveBgmShouldResume({
  started,
  enabled,
  suspended,
}: { started: boolean; enabled: boolean; suspended: boolean }): boolean {
  return suspended && started && enabled;
}

/**
 * iOS Safari 尚未手勢解鎖時，`play()` 會以 NotAllowedError 拒絕，
 * 這種情況不能判定音檔損壞（不能切到合成軌），要等下一次觸控重試。
 */
export function isLoveBgmAutoplayBlocked(error: unknown): boolean {
  const name = (error as { name?: string } | null | undefined)?.name;
  return name === 'NotAllowedError' || name === 'InvalidStateError';
}

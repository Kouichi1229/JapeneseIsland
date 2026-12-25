/**
 * 音訊偏好（`jli-bgm-on`／`jli-sfx-on`／`jli-bgm-volume-v2`）的讀寫。
 *
 * 只保存三個純量，key 與格式維持原樣；讀取失敗（無痕模式、壞值）一律回退預設值。
 */

export const BGM_ENABLED_STORAGE_KEY = 'jli-bgm-on';
export const SFX_ENABLED_STORAGE_KEY = 'jli-sfx-on';
export const BGM_VOLUME_STORAGE_KEY = 'jli-bgm-volume-v2';

export interface AudioPreferencesStorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function getAudioPreferencesBrowserStorage(): AudioPreferencesStorageLike | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** 舊格式以 '1'／'0' 儲存開關；沒有紀錄時沿用呼叫端預設值。 */
export function readAudioFlag(
  key: string,
  fallback: boolean,
  storage: AudioPreferencesStorageLike | null | undefined = getAudioPreferencesBrowserStorage(),
): boolean {
  if (!storage) return fallback;
  try {
    const stored = storage.getItem(key);
    return stored === null ? fallback : stored === '1';
  } catch {
    return fallback;
  }
}

export function readBgmEnabled(
  fallback = true,
  storage: AudioPreferencesStorageLike | null | undefined = getAudioPreferencesBrowserStorage(),
): boolean {
  return readAudioFlag(BGM_ENABLED_STORAGE_KEY, fallback, storage);
}

export function readSfxEnabled(
  fallback = true,
  storage: AudioPreferencesStorageLike | null | undefined = getAudioPreferencesBrowserStorage(),
): boolean {
  return readAudioFlag(SFX_ENABLED_STORAGE_KEY, fallback, storage);
}

/** 音量只接受 (0, 1] 的有限數值，其餘回退預設音量。 */
export function readBgmVolume(
  fallback: number,
  storage: AudioPreferencesStorageLike | null | undefined = getAudioPreferencesBrowserStorage(),
): number {
  if (!storage) return fallback;
  try {
    const stored = Number(storage.getItem(BGM_VOLUME_STORAGE_KEY));
    return Number.isFinite(stored) && stored > 0 && stored <= 1 ? stored : fallback;
  } catch {
    return fallback;
  }
}

function writeValue(
  key: string,
  value: string,
  storage: AudioPreferencesStorageLike | null | undefined,
): void {
  if (!storage) return;
  try {
    storage.setItem(key, value);
  } catch {
    /* 私密瀏覽模式可能無法寫入，偏好僅在本次瀏覽有效 */
  }
}

export function writeBgmEnabled(
  enabled: boolean,
  storage: AudioPreferencesStorageLike | null | undefined = getAudioPreferencesBrowserStorage(),
): void {
  writeValue(BGM_ENABLED_STORAGE_KEY, enabled ? '1' : '0', storage);
}

export function writeSfxEnabled(
  enabled: boolean,
  storage: AudioPreferencesStorageLike | null | undefined = getAudioPreferencesBrowserStorage(),
): void {
  writeValue(SFX_ENABLED_STORAGE_KEY, enabled ? '1' : '0', storage);
}

export function writeBgmVolume(
  volume: number,
  storage: AudioPreferencesStorageLike | null | undefined = getAudioPreferencesBrowserStorage(),
): void {
  writeValue(BGM_VOLUME_STORAGE_KEY, String(volume), storage);
}

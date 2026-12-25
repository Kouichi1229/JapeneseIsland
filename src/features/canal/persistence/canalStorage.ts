/**
 * 秘境運河長島與新手導覽的旗標存檔（`jli-canal-island-unlocked`／`jli-onboarding-done`）。
 *
 * 兩者都只是 '1' 旗標，key 與格式維持原樣。
 */

import { ONBOARDING_STORAGE_KEY, SECRET_ISLAND_STORAGE_KEY } from '../constants';

export interface CanalStorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function getCanalBrowserStorage(): CanalStorageLike | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function readFlag(key: string, storage: CanalStorageLike | null | undefined): boolean {
  if (!storage) return false;
  try {
    return storage.getItem(key) === '1';
  } catch {
    return false;
  }
}

function writeFlag(key: string, storage: CanalStorageLike | null | undefined): void {
  if (!storage) return;
  try {
    storage.setItem(key, '1');
  } catch {
    /* ignore quota errors */
  }
}

export function readSecretIslandUnlocked(
  storage: CanalStorageLike | null | undefined = getCanalBrowserStorage(),
): boolean {
  return readFlag(SECRET_ISLAND_STORAGE_KEY, storage);
}

export function writeSecretIslandUnlocked(
  storage: CanalStorageLike | null | undefined = getCanalBrowserStorage(),
): void {
  writeFlag(SECRET_ISLAND_STORAGE_KEY, storage);
}

export function readOnboardingDone(
  storage: CanalStorageLike | null | undefined = getCanalBrowserStorage(),
): boolean {
  return readFlag(ONBOARDING_STORAGE_KEY, storage);
}

export function writeOnboardingDone(
  storage: CanalStorageLike | null | undefined = getCanalBrowserStorage(),
): void {
  writeFlag(ONBOARDING_STORAGE_KEY, storage);
}

/**
 * 換裝展示台背景色票的存檔（`jli-customizer-stage-theme`）。
 *
 * 色票本身是純資料，放在 `src/data/stageThemes.ts`；這裡只負責讀寫與壞值回退。
 */

import { STAGE_THEMES, type StageThemeId } from '../../../data/stageThemes';

export const STAGE_THEME_STORAGE_KEY = 'jli-customizer-stage-theme';
export const DEFAULT_STAGE_THEME: StageThemeId = 'warm';

export interface StageThemeStorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function getStageThemeBrowserStorage(): StageThemeStorageLike | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function isStageThemeId(value: unknown): value is StageThemeId {
  return STAGE_THEMES.some((theme) => theme.id === value);
}

export function readStageTheme(
  storage: StageThemeStorageLike | null | undefined = getStageThemeBrowserStorage(),
): StageThemeId {
  if (!storage) return DEFAULT_STAGE_THEME;
  try {
    const saved = storage.getItem(STAGE_THEME_STORAGE_KEY);
    return isStageThemeId(saved) ? saved : DEFAULT_STAGE_THEME;
  } catch {
    return DEFAULT_STAGE_THEME;
  }
}

export function writeStageTheme(
  id: StageThemeId,
  storage: StageThemeStorageLike | null | undefined = getStageThemeBrowserStorage(),
): void {
  if (!storage) return;
  try {
    storage.setItem(STAGE_THEME_STORAGE_KEY, id);
  } catch {
    // 私密瀏覽模式可能停用 localStorage，色票仍可在本次瀏覽中切換。
  }
}

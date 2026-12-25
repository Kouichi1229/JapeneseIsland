/**
 * 全站主題（`jli-site-theme`）的讀寫與事件名稱。
 *
 * 主題只有奶茶米／夜海兩種，未知值一律回退奶茶米；
 * key 與 `jli-theme-change` 事件名稱維持原樣，`app/page.tsx` 的監聽不受影響。
 */

export const SITE_THEME_STORAGE_KEY = 'jli-site-theme';
export const SITE_THEME_CHANGE_EVENT = 'jli-theme-change';

export type SiteTheme = 'milk-tea' | 'night-sea';

export const SITE_THEME_DEFAULT: SiteTheme = 'milk-tea';

export interface SiteThemeStorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function getSiteThemeBrowserStorage(): SiteThemeStorageLike | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function normalizeSiteTheme(value: unknown): SiteTheme {
  return value === 'night-sea' ? 'night-sea' : SITE_THEME_DEFAULT;
}

export function readSiteTheme(
  storage: SiteThemeStorageLike | null | undefined = getSiteThemeBrowserStorage(),
): SiteTheme {
  if (!storage) return SITE_THEME_DEFAULT;
  try {
    return normalizeSiteTheme(storage.getItem(SITE_THEME_STORAGE_KEY));
  } catch {
    return SITE_THEME_DEFAULT;
  }
}

export function writeSiteTheme(
  theme: SiteTheme,
  storage: SiteThemeStorageLike | null | undefined = getSiteThemeBrowserStorage(),
): void {
  if (!storage) return;
  try {
    storage.setItem(SITE_THEME_STORAGE_KEY, normalizeSiteTheme(theme));
  } catch {
    /* 私密瀏覽模式可能停用 localStorage，主題仍可在本次瀏覽中切換 */
  }
}

/**
 * 套用主題到 `<html data-theme>`；`notify` 為 true 時再廣播 `jli-theme-change`，
 * 讓首頁世界主題與其他監聽者跟著換。初次載入只需套用，不必重送事件。
 */
export function applySiteTheme(theme: SiteTheme, notify = true): void {
  if (typeof document !== 'undefined') document.documentElement.dataset.theme = theme;
  if (notify && typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SITE_THEME_CHANGE_EVENT, { detail: theme }));
  }
}

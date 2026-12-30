/**
 * 主人翁名片 `love_island_player_profile` 的 LocalStorage 讀寫。
 *
 * 與好感度存檔分離，避免命名卡影響既有 `jli-love-island` 存檔；
 * 所有錯誤（無痕模式、壞 JSON、quota）都回退到安全值。
 */
import {
  LOVE_NAME_SUFFIXES,
  type LoveNameSuffix,
  type LovePlayerProfile,
} from '../types';

export const LOVE_PROFILE_STORAGE_KEY = 'love_island_player_profile';
export const LOVE_PROFILE_UPDATED_EVENT = 'jli-love-profile-updated';
export const LOVE_PROFILE_NAME_MAX = 16;
export const LOVE_PROFILE_DEFAULT_NAME = '旅人';

export interface LoveProfileStorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export function getLoveProfileBrowserStorage(): LoveProfileStorageLike | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function normalizeName(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, LOVE_PROFILE_NAME_MAX);
}

function normalizeSuffix(value: unknown): LoveNameSuffix {
  return LOVE_NAME_SUFFIXES.includes(value as LoveNameSuffix) ? (value as LoveNameSuffix) : 'さん';
}

export function createLovePlayerProfile(name: string, suffix: LoveNameSuffix): LovePlayerProfile {
  return {
    version: 1,
    name: normalizeName(name),
    suffix: normalizeSuffix(suffix),
    updatedAt: new Date().toISOString(),
  };
}

export function normalizeLovePlayerProfile(raw: unknown): LovePlayerProfile | null {
  if (!raw || typeof raw !== 'object') return null;
  const source = raw as Partial<LovePlayerProfile> & Record<string, unknown>;
  const name = normalizeName(source.name);
  if (!name) return null;
  return {
    version: 1,
    name,
    suffix: normalizeSuffix(source.suffix),
    updatedAt: typeof source.updatedAt === 'string' ? source.updatedAt : new Date(0).toISOString(),
  };
}

export function readLovePlayerProfile(
  storage: LoveProfileStorageLike | null | undefined = getLoveProfileBrowserStorage(),
): LovePlayerProfile | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(LOVE_PROFILE_STORAGE_KEY);
    if (!raw) return null;
    return normalizeLovePlayerProfile(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function writeLovePlayerProfile(
  profile: LovePlayerProfile,
  storage: LoveProfileStorageLike | null | undefined = getLoveProfileBrowserStorage(),
): boolean {
  if (!storage) return false;
  const normalized = normalizeLovePlayerProfile(profile);
  if (!normalized) return false;
  try {
    storage.setItem(LOVE_PROFILE_STORAGE_KEY, JSON.stringify(normalized));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(LOVE_PROFILE_UPDATED_EVENT, { detail: normalized }));
    }
    return true;
  } catch {
    return false;
  }
}

export function clearLovePlayerProfile(
  storage: LoveProfileStorageLike | null | undefined = getLoveProfileBrowserStorage(),
): void {
  if (!storage) return;
  try {
    storage.removeItem(LOVE_PROFILE_STORAGE_KEY);
  } catch {
    /* ignore private mode / quota errors */
  }
}

/** 「名字＋後綴」，例如 ハル + ちゃん → ハルちゃん。 */
export function formatLovePlayerName(profile: LovePlayerProfile | null | undefined): string {
  if (!profile?.name) return `${LOVE_PROFILE_DEFAULT_NAME}さん`;
  return `${profile.name}${profile.suffix}`;
}

/** 對話文本的 `{playerName}` 佔位符替換。 */
export function resolveLovePlayerText(
  text: string,
  profile: LovePlayerProfile | null | undefined,
): string {
  // 存檔／劇本資料缺欄位時可能傳入 undefined；回空字串，避免整個島被錯誤邊界接管。
  if (typeof text !== 'string') return '';
  if (!text.includes('{playerName}')) return text;
  return text.replace(/\{playerName\}/g, formatLovePlayerName(profile));
}

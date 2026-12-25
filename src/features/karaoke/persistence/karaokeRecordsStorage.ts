/**
 * 卡啦 OK 島存檔：單曲紀錄、歌詞時間軸偏移與高低音標示開關。
 *
 * 三個 key（`jli-karaoke-records`／`jli-karaoke-offsets`／`jli-karaoke-pitch-accent`）
 * 與資料結構皆維持原樣，壞資料一律回退安全預設值。
 */

import {
  KARAOKE_OFFSET_KEY,
  KARAOKE_PITCH_ACCENT_KEY,
  KARAOKE_RECORD_KEY,
} from '../constants';

export interface KaraokeStorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export type KaraokeOffsetMap = Record<string, number>;

export type KaraokeRecord = {
  accuracy: number;
  title: string;
  coins: number;
  playedAt: string;
};

export type KaraokeRecordMap = Record<string, KaraokeRecord>;

export function getKaraokeBrowserStorage(): KaraokeStorageLike | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function readKaraokePitchAccent(
  storage: KaraokeStorageLike | null | undefined = getKaraokeBrowserStorage(),
): boolean {
  if (!storage) return true;
  try {
    return storage.getItem(KARAOKE_PITCH_ACCENT_KEY) !== 'off';
  } catch {
    return true;
  }
}

export function saveKaraokePitchAccent(
  enabled: boolean,
  storage: KaraokeStorageLike | null | undefined = getKaraokeBrowserStorage(),
): void {
  if (!storage) return;
  try {
    storage.setItem(KARAOKE_PITCH_ACCENT_KEY, enabled ? 'on' : 'off');
  } catch {
    /* ignore quota errors */
  }
}

/** 讀取每首歌的歌詞時間軸個人校準值（秒）。 */
export function readKaraokeOffsets(
  storage: KaraokeStorageLike | null | undefined = getKaraokeBrowserStorage(),
): KaraokeOffsetMap {
  if (!storage) return {};
  try {
    const raw = storage.getItem(KARAOKE_OFFSET_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as KaraokeOffsetMap;
    if (!parsed || typeof parsed !== 'object') return {};
    const cleaned: KaraokeOffsetMap = {};
    Object.entries(parsed).forEach(([key, value]) => {
      if (typeof value === 'number' && Number.isFinite(value)) cleaned[key] = value;
    });
    return cleaned;
  } catch {
    return {};
  }
}

export function readKaraokeOffset(
  songId: string,
  storage: KaraokeStorageLike | null | undefined = getKaraokeBrowserStorage(),
): number {
  return readKaraokeOffsets(storage)[songId] ?? 0;
}

/** 記住單曲的時間軸偏移，換裝置／重開瀏覽器仍會保留。 */
export function saveKaraokeOffset(
  songId: string,
  offset: number,
  storage: KaraokeStorageLike | null | undefined = getKaraokeBrowserStorage(),
): KaraokeOffsetMap {
  const next = { ...readKaraokeOffsets(storage) };
  if (offset === 0) delete next[songId];
  else next[songId] = Number(offset.toFixed(1));
  if (storage) {
    try {
      storage.setItem(KARAOKE_OFFSET_KEY, JSON.stringify(next));
    } catch {
      /* ignore quota errors */
    }
  }
  return next;
}

export function readKaraokeRecords(
  storage: KaraokeStorageLike | null | undefined = getKaraokeBrowserStorage(),
): KaraokeRecordMap {
  if (!storage) return {};
  try {
    const raw = storage.getItem(KARAOKE_RECORD_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as KaraokeRecordMap;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

/** 只保留最高分紀錄，並寫回 LocalStorage。 */
export function saveKaraokeRecord(
  songId: string,
  record: KaraokeRecord,
  storage: KaraokeStorageLike | null | undefined = getKaraokeBrowserStorage(),
): KaraokeRecordMap {
  const current = readKaraokeRecords(storage);
  const previous = current[songId];
  const next = { ...current, [songId]: previous && previous.accuracy >= record.accuracy ? previous : record };
  if (storage) {
    try {
      storage.setItem(KARAOKE_RECORD_KEY, JSON.stringify(next));
    } catch {
      /* ignore quota errors */
    }
  }
  return next;
}

export const KARAOKE_ISLAND_ID = 'karaoke-island';
export const KARAOKE_RECORD_KEY = 'jli-karaoke-records';

export const KARAOKE_OFFSET_KEY = 'jli-karaoke-offsets';

/** 高低音標示開關；新 key，不動既有存檔欄位。預設開啟。 */
export const KARAOKE_PITCH_ACCENT_KEY = 'jli-karaoke-pitch-accent';

export function readKaraokePitchAccent(): boolean {
  try {
    return localStorage.getItem(KARAOKE_PITCH_ACCENT_KEY) !== 'off';
  } catch {
    return true;
  }
}

export function saveKaraokePitchAccent(enabled: boolean): void {
  try {
    localStorage.setItem(KARAOKE_PITCH_ACCENT_KEY, enabled ? 'on' : 'off');
  } catch {
    /* ignore quota errors */
  }
}

export type KaraokeOffsetMap = Record<string, number>;

/** 讀取每首歌的歌詞時間軸個人校準值（秒） */
export function readKaraokeOffsets(): KaraokeOffsetMap {
  try {
    const raw = localStorage.getItem(KARAOKE_OFFSET_KEY);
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

export function readKaraokeOffset(songId: string): number {
  return readKaraokeOffsets()[songId] ?? 0;
}

/** 記住單曲的時間軸偏移，換裝置／重開瀏覽器仍會保留 */
export function saveKaraokeOffset(songId: string, offset: number): KaraokeOffsetMap {
  const next = { ...readKaraokeOffsets() };
  if (offset === 0) delete next[songId];
  else next[songId] = Number(offset.toFixed(1));
  try {
    localStorage.setItem(KARAOKE_OFFSET_KEY, JSON.stringify(next));
  } catch {
    /* ignore quota errors */
  }
  return next;
}
export type KaraokeRecord = {
  accuracy: number;
  title: string;
  coins: number;
  playedAt: string;
};

export type KaraokeRecordMap = Record<string, KaraokeRecord>;

export function readKaraokeRecords(): KaraokeRecordMap {
  try {
    const raw = localStorage.getItem(KARAOKE_RECORD_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as KaraokeRecordMap;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

/** 只保留最高分紀錄，並寫回 localStorage */
export function saveKaraokeRecord(songId: string, record: KaraokeRecord): KaraokeRecordMap {
  const current = readKaraokeRecords();
  const previous = current[songId];
  const next = { ...current, [songId]: previous && previous.accuracy >= record.accuracy ? previous : record };
  try {
    localStorage.setItem(KARAOKE_RECORD_KEY, JSON.stringify(next));
  } catch {
    /* ignore quota errors */
  }
  return next;
}

/** 依準確度與年代頒發歌姬／歌王稱號 */
export function karaokeTitle(accuracy: number, year: number): string {
  if (accuracy >= 92) {
    if (year >= 2020) return '令和 J-POP 歌姬／歌王';
    if (year >= 2000) return '平成國民金曲歌姬／歌王';
    return '昭和演歌之星';
  }
  if (accuracy >= 78) return '紅白歌合戰新人賞';
  if (accuracy >= 60) return '卡拉 OK 人氣歌手';
  if (accuracy >= 40) return '音痴救星・練習生';
  return '勇敢開唱的音痴勇者';
}

export function karaokeCoins(accuracy: number): number {
  return Math.max(5, Math.min(30, Math.round(accuracy / 4)));
}

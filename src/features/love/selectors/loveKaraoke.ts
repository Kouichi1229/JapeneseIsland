/**
 * 卡拉 OK 歌詞進度的純計算。
 *
 * 播放器只提供 `currentTime` 與 `duration`，本檔負責換算成 0～1 的播放比例、
 * 找出當前歌詞句，並回傳該句的霓虹填色比例（Karaoke Wipe）。
 * 不碰 React／window／Three.js，方便單元測試。
 */
import {
  LOVE_LIVE_SONG_FALLBACK_SECONDS,
  REINA_SONG_LYRICS,
  type LoveSongLyricLine,
} from '../../../data/love/reinaSongLyrics';

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

/** 播放比例：音檔長度未知（尚未載入或播放失敗）時退回估計長度。 */
export function resolveLoveSongRatio(currentTime: number, duration: number): number {
  const seconds = Number.isFinite(currentTime) && currentTime > 0 ? currentTime : 0;
  const total = Number.isFinite(duration) && duration > 1 ? duration : LOVE_LIVE_SONG_FALLBACK_SECONDS;
  return clamp01(seconds / total);
}

/** 依播放比例找出當前歌詞索引；超出範圍時夾在首句／末句。 */
export function loveSongLineIndexAt(ratio: number, lines: readonly LoveSongLyricLine[] = REINA_SONG_LYRICS): number {
  if (!lines.length) return -1;
  const value = clamp01(ratio);
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const isLast = index === lines.length - 1;
    if (value >= line.start && (value < line.end || (isLast && value <= line.end))) return index;
  }
  return value < lines[0].start ? 0 : lines.length - 1;
}

/** 當前句內的填色比例：0 = 還沒唱到，1 = 整句唱完。 */
export function loveSongLineWipe(ratio: number, line: LoveSongLyricLine): number {
  const span = line.end - line.start;
  if (!(span > 0)) return clamp01(ratio) >= line.end ? 1 : 0;
  return clamp01((clamp01(ratio) - line.start) / span);
}

export type LoveSongFrame = {
  index: number;
  line: LoveSongLyricLine;
  /** 整首歌的播放比例。 */
  ratio: number;
  /** 當前句的霓虹填色比例。 */
  wipe: number;
  /** 下一句（用於預告字幕），最後一句為 null。 */
  next: LoveSongLyricLine | null;
};

export function resolveLoveSongFrame(
  currentTime: number,
  duration: number,
  lines: readonly LoveSongLyricLine[] = REINA_SONG_LYRICS,
): LoveSongFrame {
  const ratio = resolveLoveSongRatio(currentTime, duration);
  const index = Math.max(0, loveSongLineIndexAt(ratio, lines));
  const line = lines[index];
  return {
    index,
    line,
    ratio,
    wipe: loveSongLineWipe(ratio, line),
    next: lines[index + 1] ?? null,
  };
}

/** 卡拉 OK 條的霓虹漸層：已唱段落是紫粉漸層，未唱段落維持淡紫白。 */
export function loveSongWipeGradient(wipe: number): string {
  const percent = Math.round(clamp01(wipe) * 100);
  return `linear-gradient(90deg, #ffd1ec 0%, #ff9de2 ${percent}%, #b98cff ${percent}%, #f3e9ff 100%)`;
}

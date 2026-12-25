/**
 * 卡拉 OK 歌詞進度的純計算。
 *
 * 歌詞時間軸（`data/love/reinaSongLyrics`）是實際打軸測得的音檔秒數，因此本檔直接把
 * 播放器的 `currentTime`（加上玩家手動微調的 `offsetSec`）對照每句的
 * `[startTime, endTime)`，再以 `(currentTime - startTime) / (endTime - startTime)`
 * 算出該句由左至右的霓虹填色比例（Karaoke Wipe）。全程不依 `audio.duration` 縮放。
 * 不碰 React／window／Three.js，方便單元測試。
 */
import {
  LOVE_LIVE_SONG_TOTAL_SECONDS,
  REINA_SONG_LYRICS,
  type LoveSongLyricLine,
} from '../../../data/love/reinaSongLyrics';

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return value < min ? min : value > max ? max : value;
}

/** 實際播放秒數（含玩家手動偏移），夾在 0～全曲長度之間。 */
export function resolveLoveSongSeconds(currentTime: number, offsetSec = 0): number {
  const seconds = Number.isFinite(currentTime) ? currentTime : 0;
  const offset = Number.isFinite(offsetSec) ? offsetSec : 0;
  return clamp(seconds + offset, 0, LOVE_LIVE_SONG_TOTAL_SECONDS);
}

/** 全曲播放比例（0～1），只以打軸長度換算，不依 `audio.duration`。 */
export function loveSongProgress(seconds: number): number {
  return clamp(seconds / LOVE_LIVE_SONG_TOTAL_SECONDS, 0, 1);
}

/** 依實際秒數找出當前歌詞索引；超出範圍時夾在首句／末句。 */
export function loveSongLineIndexAt(seconds: number, lines: readonly LoveSongLyricLine[] = REINA_SONG_LYRICS): number {
  if (!lines.length) return -1;
  const time = Number.isFinite(seconds) ? seconds : 0;
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const isLast = index === lines.length - 1;
    if (time >= line.startTime && (time < line.endTime || (isLast && time <= line.endTime))) return index;
  }
  return time < lines[0].startTime ? 0 : lines.length - 1;
}

/** 當前句內的填色比例：0 = 還沒唱到，1 = 整句唱完。 */
export function loveSongLineWipe(seconds: number, line: LoveSongLyricLine): number {
  const time = Number.isFinite(seconds) ? seconds : 0;
  const span = line.endTime - line.startTime;
  if (!(span > 0)) return time >= line.endTime ? 1 : 0;
  return clamp((time - line.startTime) / span, 0, 1);
}

export type LoveSongFrame = {
  index: number;
  line: LoveSongLyricLine;
  /** 目前對照的實際播放秒數（已含手動偏移）。 */
  seconds: number;
  /** 整首歌的播放比例（0～1）。 */
  ratio: number;
  /** 當前句的霓虹填色比例。 */
  wipe: number;
  /** 下一句（用於預告字幕），最後一句為 null。 */
  next: LoveSongLyricLine | null;
};

export function resolveLoveSongFrame(
  currentTime: number,
  offsetSec = 0,
  lines: readonly LoveSongLyricLine[] = REINA_SONG_LYRICS,
): LoveSongFrame {
  const seconds = resolveLoveSongSeconds(currentTime, offsetSec);
  const index = Math.max(0, loveSongLineIndexAt(seconds, lines));
  const line = lines[index];
  return {
    index,
    line,
    seconds,
    ratio: loveSongProgress(seconds),
    wipe: loveSongLineWipe(seconds, line),
    next: lines[index + 1] ?? null,
  };
}

/** 卡拉 OK 條的霓虹漸層：已唱段落是紫粉漸層，未唱段落維持淡紫白。 */
export function loveSongWipeGradient(wipe: number): string {
  const percent = Math.round(clamp(wipe, 0, 1) * 100);
  return `linear-gradient(90deg, #ffd1ec 0%, #ff9de2 ${percent}%, #b98cff ${percent}%, #f3e9ff 100%)`;
}

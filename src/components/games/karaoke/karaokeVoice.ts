/**
 * 朗讀（發音比對）模式的常數與純函式。
 *
 * 語音辨識結果的正規化與模糊比對都在這裡；不依賴瀏覽器 API，
 * 也不改變原本的 65% 過關門檻。
 */

import { parseFurigana, toHiragana, type KaraokeLine } from '../../../data/karaokeSongs';
import { clamp } from './karaokeChart';

export const VOICE_PASS_THRESHOLD = 0.65;
/** 跟讀最短秒數；長句會依歌詞長度自動加長（見 followSecondsFor） */
export const FOLLOW_SECONDS = 6;
export const FOLLOW_MAX_SECONDS = 11;
/** 尾音容許時間：句尾多留一點原唱尾韻，不讓最後一個音被硬切 */
export const VOICE_TAIL_SECONDS = 0.3;
/** 朗讀模式定位鎖：seekTo 後等播放器真的落在目標秒數，才開始判斷句尾 */
export const VOICE_SEEK_TOLERANCE = 0.45;
export const VOICE_SEEK_RETRY_MS = 1200;
export const VOICE_SEEK_MAX_ATTEMPTS = 3;
/**
 * 煞車點與下一句之間至少保留的秒數，避免句間 gap 太短時煞車落在下一句開唱後。
 * 插值時鐘錨在 YouTube getCurrentTime 的舊值上（該值每 250～500ms 才更新，
 * 整體比實際聲音慢約 0.3～0.5 秒），加上 rAF 輪詢與 pauseVideo 延遲，
 * 實測 0.7 秒仍會溢出到下一句開頭幾個詞；字幕對齊優先於尾韻完整。
 */
export const VOICE_BRAKE_GAP = 1.1;
/**
 * 煞車判定的時鐘領先補償。插值時鐘錨在 getCurrentTime 的舊值上，判定時間整體
 * 比實際聲音慢半拍；把判定用的時間提前這麼多秒，煞車才會真的落在目標點。
 * 僅供煞車判定使用，歌詞推進、判定與下落卡仍用原本的 adjusted。
 */
export const VOICE_CLOCK_LEAD_SECONDS = 0.6;

/**
 * 朗讀模式的煞車秒數：句尾（含尾音餘裕）與「下一句開唱前 1.1 秒」取較早者。
 * 各曲句間 gap 常只有 0～0.4 秒，若只等 endTime + 尾音，煞車必然拖到下一句已開唱；
 * 最後一句沒有下一句，維持 endTime + 尾音。
 */
export function brakeTimeFor(line: KaraokeLine, nextLine?: KaraokeLine | null) {
  const tail = line.endTime + VOICE_TAIL_SECONDS;
  if (!nextLine) return tail;
  return Math.min(tail, nextLine.startTime - VOICE_BRAKE_GAP);
}

/** 跟讀秒數隨句子長度增加，長句可從容唱完尾音；短句至少 6 秒。 */
export function followSecondsFor(line?: KaraokeLine | null) {
  const span = line ? line.endTime - line.startTime : 0;
  return clamp(span + 3, FOLLOW_SECONDS, FOLLOW_MAX_SECONDS);
}

export function levenshtein(a: string, b: string) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i];
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      current[j] = Math.min(current[j - 1] + 1, previous[j] + 1, previous[j - 1] + cost);
    }
    previous = current;
  }
  return previous[b.length];
}

/** 平假名模糊比對：0～1，容忍漏字、增字與同音誤判 */
export function hiraganaSimilarity(heard: string, expected: string) {
  if (!heard || !expected) return 0;
  if (heard === expected || heard.includes(expected)) return 1;
  if (expected.includes(heard)) return heard.length / expected.length;
  let best = 1 - levenshtein(heard, expected) / Math.max(heard.length, expected.length);
  const target = expected.length;
  for (let start = 0; start + target <= heard.length; start += 1) {
    best = Math.max(best, 1 - levenshtein(heard.slice(start, start + target), expected) / target);
  }
  return Math.max(0, best);
}

/** 把辨識結果中的正確漢字換成該句振假名，讓漢字輸出也能比對讀音 */
export function normalizeHeard(raw: string, line: KaraokeLine) {
  let text = raw.replace(/[。、！？!?,.・\s「」『』]/g, '');
  const pairs = parseFurigana(line.jp)
    .filter((segment) => Boolean(segment.ruby))
    .map((segment) => ({ jp: segment.text, kana: segment.ruby as string }));
  pairs.sort((a, b) => b.jp.length - a.jp.length);
  for (const pair of pairs) {
    text = text.split(pair.jp).join(pair.kana);
  }
  return toHiragana(text);
}

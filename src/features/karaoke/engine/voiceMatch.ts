/**
 * 跟讀／朗讀比對的純函式（不依賴瀏覽器 API，也不引入 React）。
 *
 * 卡拉 OK 朗讀模式與沖繩島跟讀共用這一套比對：辨識結果正規化與平假名模糊比對。
 */
import { parseFurigana, toHiragana } from '../../../data/karaokeSongs';

/** `normalizeHeard` 只需要歌詞的日文表記（含振假名標記）。 */
export interface KaraokeLineLike {
  jp: string;
}

/** 麥克風狀態：`error` 代表裝置或網路問題，`denied` 代表權限被拒。 */
export type MicStatus = 'idle' | 'listening' | 'denied' | 'unsupported' | 'error';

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
export function normalizeHeard(raw: string, line: KaraokeLineLike) {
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

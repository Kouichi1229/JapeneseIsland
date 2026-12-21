/**
 * 選項／題目亂數。
 *
 * 純函式，不碰 React 或瀏覽器 API。兩種策略並存，呼叫端必須明確選擇：
 * - `deterministicShuffle`：以 seed 決定順序，同一份題目每次重整都一樣（題庫卡、複習頁）。
 * - `shuffleRandom`：每次呼叫都重新洗牌（全站測驗抽題）。
 */

/**
 * 以字串 seed 產生可重現的 Fisher-Yates 洗牌。
 * 演算法與雜湊常數沿用既有實作，不可更動，否則同一 seed 的題目順序會改變。
 */
export function deterministicShuffle<T>(items: readonly T[], seed: string): T[] {
  const result = [...items];
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const nextRand = () => {
    h = (h + 0x6d2b79f5) >>> 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** 以 Math.random 洗牌；不改變傳入陣列。 */
export function shuffleRandom<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

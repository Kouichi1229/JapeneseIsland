/**
 * 每日金色尋寶光點：以「日期 + 島嶼 ID」產生確定性隨機種子，
 * 讓同一天重新整理時光點位置與獎勵保持不變，隔日自動換到全新地點。
 */

export type TreasureReward =
  | { kind: 'coins'; amount: number }
  | { kind: 'souvenir' }
  | { kind: 'cosmetic' };

export type DailyTreasureSpot = {
  id: string;
  islandId: string;
  x: number;
  z: number;
  reward: TreasureReward;
};

export type TreasureCandidate = { x: number; z: number };

/** 以本地時區產生 YYYY-MM-DD，跨日時尋寶進度會自然重新開始。 */
export function localDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function hashSeed(input: string): number {
  let hash = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function mulberry32(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function rollReward(random: () => number): TreasureReward {
  const roll = random();
  if (roll < 0.7) return { kind: 'coins', amount: 15 + Math.floor(random() * 21) };
  if (roll < 0.9) return { kind: 'souvenir' };
  return { kind: 'cosmetic' };
}

/**
 * 從候選座標中挑出 2～3 個彼此保持距離、且未被 blocked 排除的光點。
 * 候選順序會先經確定性洗牌，因此相同日期與島嶼永遠得到相同結果。
 */
export function buildDailyTreasureSpots({
  islandId,
  date,
  candidates,
  blocked,
  count,
  minGap = 2.4,
}: {
  islandId: string;
  date: string;
  candidates: TreasureCandidate[];
  blocked?: (x: number, z: number) => boolean;
  count?: number;
  minGap?: number;
}): DailyTreasureSpot[] {
  if (!islandId || !date || !candidates.length) return [];
  const random = mulberry32(hashSeed(`${islandId}:${date}:treasure`));
  const pool = candidates.filter((candidate) => !blocked?.(candidate.x, candidate.z));
  if (!pool.length) return [];

  for (let index = pool.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [pool[index], pool[swap]] = [pool[swap], pool[index]];
  }

  const wanted = Math.max(1, Math.min(count ?? 2 + Math.floor(random() * 2), pool.length));
  const picked: TreasureCandidate[] = [];
  for (const candidate of pool) {
    if (picked.length >= wanted) break;
    if (picked.every((spot) => Math.hypot(spot.x - candidate.x, spot.z - candidate.z) >= minGap)) {
      picked.push(candidate);
    }
  }
  for (const candidate of pool) {
    if (picked.length >= wanted) break;
    if (!picked.includes(candidate)) picked.push(candidate);
  }

  return picked.map((candidate, index) => ({
    id: `treasure-${islandId}-${date}-${index}`,
    islandId,
    x: candidate.x,
    z: candidate.z,
    reward: rollReward(random),
  }));
}

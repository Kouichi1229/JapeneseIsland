/**
 * 進關隨機種子：每次進入關卡都取一組新的 seed，
 * 讓同一關重打時題目順序與選項排列都不同（題庫本身仍為純資料）。
 */
export function createRunSeed(
  stageId: string,
  random: () => number = Math.random,
  now: number = Date.now(),
): string {
  return `${stageId}:${Math.floor(now).toString(36)}:${Math.floor(random() * 0x100000000).toString(36)}`;
}

/**
 * 「換個話題」的輪替抽題（純函式）。
 *
 * 需求：每次抽出的句子保證不與上一句相同；句數為 1 時只能回傳同一句。
 * 隨機函式可注入，測試可固定種子。
 */
export function nextCasualChatIndex(
  lineCount: number,
  previousIndex: number | null,
  random: () => number = Math.random,
): number {
  if (lineCount <= 0) return 0;
  if (lineCount === 1) return 0;
  const safePrevious = previousIndex !== null && previousIndex >= 0 && previousIndex < lineCount
    ? previousIndex
    : null;
  if (safePrevious === null) return Math.min(lineCount - 1, Math.floor(random() * lineCount));
  // 從「上句以外」的 lineCount - 1 句中挑一句，往後位移確保永遠不等於上句。
  const offset = Math.min(lineCount - 2, Math.floor(random() * (lineCount - 1)));
  return (safePrevious + 1 + offset) % lineCount;
}

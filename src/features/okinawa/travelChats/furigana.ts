/**
 * 沖繩自由對話資料的振り仮名切分（純計算）。
 *
 * 資料以「漢字(かな)」標註讀音，畫面必須改用 <ruby> 呈現，不能留下括號。
 * 讀音對應的是括號前「最後一段含漢字的詞」，例如：
 *   マンゴーを使っています(つかっています) → マンゴーを＋使っています〔つかっています〕
 *   ご飯(ごはん) → ご飯〔ごはん〕（お／ご 這類前綴要一起包進 ruby）
 * 本檔禁止引入 React／three／瀏覽器 API。
 */

export interface OkinawaFuriganaSegment {
  text: string;
  /** 有讀音時以 <ruby> 呈現；沒有讀音則是純文字。 */
  reading?: string;
}

const KANJI = /[\u4e00-\u9fff々]/;
const HIRAGANA = /[\u3041-\u3096]/;
const READING_MARK = /[（(]([\u3041-\u3096\u30fc]+)[）)]/g;

/** 把「漢字(かな)」字串切成純文字與 ruby 片段。 */
export function splitOkinawaFurigana(source: string): OkinawaFuriganaSegment[] {
  const segments: OkinawaFuriganaSegment[] = [];
  let cursor = 0;
  READING_MARK.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = READING_MARK.exec(source)) !== null) {
    const plain = source.slice(cursor, match.index);
    const reading = match[1];
    const runEnd = lastKanjiRunEnd(plain);
    if (runEnd < 0) {
      if (plain) segments.push({ text: plain });
      cursor = READING_MARK.lastIndex;
      continue;
    }
    let runStart = runEnd - 1;
    while (runStart > 0 && KANJI.test(plain[runStart - 1])) runStart -= 1;
    // お席／ご飯 這類前綴是單字的一部分，讀音也涵蓋它。
    if (runStart > 0 && HIRAGANA.test(plain[runStart - 1]) && reading.startsWith(plain[runStart - 1])) {
      runStart -= 1;
    }
    const before = plain.slice(0, runStart);
    if (before) segments.push({ text: before });
    segments.push({ text: plain.slice(runStart), reading });
    cursor = READING_MARK.lastIndex;
  }
  if (cursor < source.length) segments.push({ text: source.slice(cursor) });
  return segments;
}

function lastKanjiRunEnd(plain: string): number {
  for (let index = plain.length - 1; index >= 0; index -= 1) {
    if (KANJI.test(plain[index])) return index + 1;
  }
  return -1;
}

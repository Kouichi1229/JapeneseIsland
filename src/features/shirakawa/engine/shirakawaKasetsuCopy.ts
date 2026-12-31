/**
 * 白川鄉冬夜・假設句型對話的純查詢與字串切分。
 *
 * 浮層只負責把這裡算好的結果畫出來：`{playerName}` 換成玩家角色名、
 * 語音代號換成 `public/audio/shirakawa/` 的實際路徑、公式卡的【】切成
 * 一般片段與高亮片段。缺音檔時回傳路徑仍成立，播放器會靜默略過。
 */

export interface ShirakawaFormulaSegment {
  text: string;
  highlighted: boolean;
}

/** 台詞裡的 `{playerName}` 換成玩家角色名。 */
export function resolveShirakawaName(text: string, playerName: string): string {
  return text.replace(/\{playerName\}/g, playerName);
}

/** 語音代號 → `public/audio/shirakawa/{id}.mp3`。 */
export function shirakawaVoiceSrc(voiceId: string): string {
  return `/audio/shirakawa/${voiceId}.mp3`;
}

/** 把 `着い【たら】、写真を撮ります。` 切成一般片段與高亮片段。 */
export function splitShirakawaFormula(text: string): ShirakawaFormulaSegment[] {
  const segments: ShirakawaFormulaSegment[] = [];
  for (const part of text.split(/(【[^】]*】)/)) {
    if (!part) continue;
    if (part.startsWith('【') && part.endsWith('】')) {
      segments.push({ text: part.slice(1, -1), highlighted: true });
    } else {
      segments.push({ text: part, highlighted: false });
    }
  }
  return segments;
}

/** 把 `{current}`／`{total}` 之類的樣板字串補好。 */
export function fillShirakawaTemplate(
  template: string,
  values: Record<string, string | number>,
): string {
  return Object.entries(values).reduce(
    (text, [key, value]) => text.replace(new RegExp(`\\{${key}\\}`, 'g'), String(value)),
    template,
  );
}

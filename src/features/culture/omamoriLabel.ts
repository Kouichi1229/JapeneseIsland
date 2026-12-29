export interface OmamoriLabelLayout {
  lines: string[];
  fontSize: number;
  /** SVG baseline for each line, inside the pouch name band (y 112–134). */
  baselines: number[];
}

const BAND_INNER_WIDTH = 44;
const LATIN_GLYPH_RATIO = 0.6;
const LATIN_LINE_MAX = 10;
const MAX_LINES = 3;
const BAND_HEIGHT = 20;
const MIN_FONT_SIZE = 5.4;

/**
 * 御守袋面品名排版：中日文維持單行，英文依單字斷成最多三行，
 * 字級縮到袋面白帶（寬 52、高 22）內，避免英文溢出袋面。
 */
export function omamoriLabelLayout(label: string, latin: boolean): OmamoriLabelLayout {
  const text = label.trim();
  if (!latin) return { lines: [text], fontSize: 10.5, baselines: [127] };

  const lines: string[] = [];
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const last = lines[lines.length - 1];
    if (last && `${last} ${word}`.length <= LATIN_LINE_MAX) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  if (!lines.length) return { lines: [text], fontSize: 10.5, baselines: [127] };
  while (lines.length > MAX_LINES) lines.splice(MAX_LINES - 2, 2, `${lines[MAX_LINES - 2]} ${lines[MAX_LINES - 1]}`);

  const longest = Math.max(...lines.map((line) => line.length));
  const widthFit = BAND_INNER_WIDTH / (LATIN_GLYPH_RATIO * longest);
  const fontSize = Math.min(widthFit, Math.max(BAND_HEIGHT / lines.length, MIN_FONT_SIZE), lines.length === 1 ? 10.5 : 9.2);
  const gap = fontSize + 1.2;
  const start = 127 - ((lines.length - 1) * gap) / 2;
  return {
    lines,
    fontSize,
    baselines: lines.map((_, index) => start + index * gap),
  };
}

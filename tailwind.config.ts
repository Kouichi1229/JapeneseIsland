import type {Config} from 'tailwindcss';

/**
 * 繁中缺字（如「檔」）會逐字 fallback，因此 TC 黑體必須排在日文字型之前或緊接其後，
 * 避免落到系統預設明朝體。字型鏈與 globals.css 的 --font-sans / --font-hand 保持同步。
 */
const CJK_SANS = [
  'JLI TC Hei Hint',
  'JLI TC Hei Glyph',
  'Noto Sans TC',
  'var(--font-noto-tc)',
  'PingFang TC',
  'Microsoft JhengHei',
  'Hiragino Sans TC',
  'Noto Sans CJK TC',
  'Source Han Sans TC',
  'Hiragino Sans',
  'Yu Gothic',
  'Hiragino Kaku Gothic ProN',
  'system-ui',
  'Arial',
  'sans-serif',
];

const JP_SANS = [
  'Noto Sans JP',
  'Hiragino Kaku Gothic ProN',
  'Yu Gothic',
  'Hiragino Sans',
  'JLI TC Hei Hint',
  'JLI TC Hei Glyph',
  'Noto Sans TC',
  'var(--font-noto-tc)',
  'PingFang TC',
  'Microsoft JhengHei',
  'Noto Sans CJK JP',
  'system-ui',
  'Arial',
  'sans-serif',
];

const HAND_FONT = [
  'JLI TC Hei Glyph',
  'JLI TC Hei Hint',
  'Noto Sans TC',
  'var(--font-noto-tc)',
  'PingFang TC',
  'Microsoft JhengHei',
  'Heiti TC',
  'Noto Sans CJK TC',
  'Source Han Sans TC',
  'Klee One',
  'Yomogi',
  'Zen Kurenaido',
  'Hiragino Maru Gothic ProN',
  'Yu Gothic',
  'cursive',
];

const WAFU_SERIF = [
  'Shippori Mincho',
  'var(--font-goshuin)',
  'Noto Serif JP',
  'Noto Serif TC',
  'Yu Mincho',
  'Hiragino Mincho ProN',
  'Songti TC',
  'Noto Serif CJK TC',
  'serif',
];

export default {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: { extend: { fontFamily: { sans: CJK_SANS, tc: CJK_SANS, jp: JP_SANS, hand: HAND_FONT, serif: WAFU_SERIF } } },
  plugins: [],
} satisfies Config;

import type {Config} from 'tailwindcss';

/**
 * 繁中缺字（如「檔」）會逐字 fallback，因此 TC 黑體必須排在日文字型之前或緊接其後，
 * 避免落到系統預設明朝體。字型鏈與 globals.css 的 --font-sans / --font-hand 保持同步。
 */
const CJK_SANS = [
  'Noto Sans TC',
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

const HAND_FONT = [
  'Klee One',
  'Yomogi',
  'Zen Kurenaido',
  'Hiragino Maru Gothic ProN',
  'Noto Sans TC',
  'PingFang TC',
  'Microsoft JhengHei',
  'Heiti TC',
  'Noto Sans CJK TC',
  'Source Han Sans TC',
  'Yu Gothic',
  'cursive',
];

export default {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: { extend: { fontFamily: { sans: CJK_SANS, hand: HAND_FONT } } },
  plugins: [],
} satisfies Config;

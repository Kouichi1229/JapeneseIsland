/**
 * 換裝展示台的背景色票（純資料，不含 React 與瀏覽器 API）。
 *
 * 存檔讀寫在 `src/features/wardrobe/persistence/stageThemeStorage.ts`。
 */
export const STAGE_THEMES = [
  {
    id: 'warm',
    label: '暖米杏色',
    base: '#efe7d6',
    glow: '#fdf7e8',
    rim: '#dccbb2',
    scene: '#efe7d6',
    fog: '#f7f0e2',
  },
  {
    id: 'sakura',
    label: '櫻花粉霧',
    base: '#fce7f3',
    glow: '#fff5fa',
    rim: '#f3c9dd',
    scene: '#fce7f3',
    fog: '#fdeff6',
  },
  {
    id: 'matcha',
    label: '抹茶新綠',
    base: '#dcfce7',
    glow: '#f2fff7',
    rim: '#bfeccd',
    scene: '#dcfce7',
    fog: '#eafbf0',
  },
  {
    id: 'sky',
    label: '晴空水藍',
    base: '#e0f2fe',
    glow: '#f4fbff',
    rim: '#bfe3f7',
    scene: '#e0f2fe',
    fog: '#eff9ff',
  },
] as const;

export type StageThemeId = (typeof STAGE_THEMES)[number]['id'];

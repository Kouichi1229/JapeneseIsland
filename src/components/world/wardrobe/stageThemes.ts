/**
 * 換裝展示台的背景色票與儲存（`jli-customizer-stage-theme`）。
 *
 * 單純的設定資料與 localStorage 讀寫，不含 React 與 Three.js。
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

const STAGE_THEME_STORAGE_KEY = 'jli-customizer-stage-theme';

function isStageThemeId(value: string | null): value is StageThemeId {
  return STAGE_THEMES.some((theme) => theme.id === value);
}

export function readStageTheme(): StageThemeId {
  try {
    const saved = window.localStorage.getItem(STAGE_THEME_STORAGE_KEY);
    return isStageThemeId(saved) ? saved : 'warm';
  } catch {
    return 'warm';
  }
}

export function writeStageTheme(id: StageThemeId) {
  try {
    window.localStorage.setItem(STAGE_THEME_STORAGE_KEY, id);
  } catch {
    // 私密瀏覽模式可能停用 localStorage，色票仍可在本次瀏覽中切換。
  }
}

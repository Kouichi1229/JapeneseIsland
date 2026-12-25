/**
 * 換裝展示台色票的對外入口：資料來自 `data/`，存檔來自 `persistence/`。
 *
 * 元件一律從這裡取用，避免 `components/` 直接碰 localStorage。
 */
export { STAGE_THEMES, type StageThemeId } from '../../data/stageThemes';
export {
  DEFAULT_STAGE_THEME,
  STAGE_THEME_STORAGE_KEY,
  isStageThemeId,
  readStageTheme,
  writeStageTheme,
} from './persistence/stageThemeStorage';

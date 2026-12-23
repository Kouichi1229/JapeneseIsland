import type { TranslationVars } from '../../i18n/types';

/** 單字冒險島元件的文案查詢函式（由頁面注入，測試可直接餵 en 字典）。 */
export type VrpgT = (key: string, vars?: TranslationVars) => string;

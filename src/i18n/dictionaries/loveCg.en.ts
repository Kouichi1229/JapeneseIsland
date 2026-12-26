import type { TranslationDictionary } from '../types';

/**
 * 心動劇場 CG 疊層的英文標籤（無裝飾 emoji）。
 *
 * `en.ts` 已超過 400 行上限，新字串改放這個小檔，再由 `translate.ts` 併入
 * 主字典；鍵仍是中文原文，維持與其他 UI 字串一致的查表方式。
 */
export const loveCgEn: TranslationDictionary = {
  'CG 回憶 {number}': 'CG memory {number}',
  '隱藏字幕純賞圖': 'Hide subtitles (view only)',
  '顯示字幕': 'Show subtitles',
};

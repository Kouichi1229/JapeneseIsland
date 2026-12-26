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
  '選擇最心動的回應即可解鎖專屬事件 CG': 'Choose the most heart-fluttering reply to unlock this event CG.',
  '🌸 選最心動的回應即可收藏該階段 CG': 'Pick the most heart-fluttering reply to collect this stage CG.',
  '重新挑戰解鎖 CG': 'Retry to unlock CG',
  '重新挑戰 {title} 解鎖 CG': 'Retry {title} to unlock its CG',
  '🔒 親密度 Lv.5 開放點歌 Live': '🔒 Live request unlocks at affection Lv.5',
  '需與レイナ達到 Lv.5 親密度才會為你舉辦專屬演唱會':
    'Reina will hold a private live for you only after your affection reaches Lv.5.',
};

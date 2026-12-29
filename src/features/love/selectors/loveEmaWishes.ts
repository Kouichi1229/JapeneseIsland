/**
 * 繪馬願望的中文副行查詢（純計算）。
 *
 * 存檔只寫入玩家看到的日文心願，中文不進存檔；顯示時才由範本反查，
 * 因此掛上牆的繪馬永遠維持日文，中文僅作為小字副行。
 */
import { LOVE_EMA_TEMPLATES } from '../../../data/love/ema';

export function loveEmaWishSubtitleZh(text: string): string {
  const normalized = text.trim();
  if (!normalized) return '';
  return LOVE_EMA_TEMPLATES.find((template) => template.textJa === normalized)?.textZh ?? '';
}

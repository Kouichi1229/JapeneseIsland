/**
 * 左上角 HUD「🏯 切換古剎」快速選擇器的中英雙語文案（純資料）。
 *
 * `.tsx` 不得留下任何中文常值：按鈕、選單與御朱印狀態一律讀這張表。
 */
import type { ActiveLocale } from '../../i18n/types';

export interface TempleSwitchCopy {
  /** 按鈕上的動詞（後面接目前古剎名稱）。 */
  entry: string;
  /** 按鈕的無障礙名稱。 */
  aria: string;
  /** 選單標題。 */
  menuTitle: string;
  /** 這座古剎的御朱印已收集。 */
  collected: string;
  /** 尚未收集御朱印。 */
  notCollected: string;
  /** 目前參拜的這座。 */
  current: string;
  /** 關閉選單（點黑幕用）。 */
  close: string;
}

const ZH: TempleSwitchCopy = {
  entry: '切換古剎',
  aria: '切換目前參拜的古剎',
  menuTitle: '四大古剎',
  collected: '御朱印已收集',
  notCollected: '尚未收集御朱印',
  current: '目前參拜',
  close: '關閉選單',
};

const EN: TempleSwitchCopy = {
  entry: 'Switch temple',
  aria: 'Switch the temple you are visiting',
  menuTitle: 'The four temples',
  collected: 'Goshuin collected',
  notCollected: 'Goshuin not collected yet',
  current: 'Visiting now',
  close: 'Close the temple menu',
};

const TEMPLE_SWITCH_COPY: Record<ActiveLocale, TempleSwitchCopy> = {
  'zh-TW': ZH,
  en: EN,
};

export function templeSwitchCopy(locale: ActiveLocale): TempleSwitchCopy {
  return TEMPLE_SWITCH_COPY[locale] ?? TEMPLE_SWITCH_COPY['zh-TW'];
}

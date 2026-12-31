/**
 * 金澤茶街・店員日常寒暄與未解鎖引導句（純資料）。
 *
 * 已完成本站見習的店員只聊家常，不會重跑題目；還沒輪到的店員請玩家先回上一站。
 */
import type { KeigoStationId } from './types';

export interface KeigoShopChatLine {
  ja: string;
  zh: string;
  en: string;
}

export const KEIGO_SHOP_GREETINGS: Record<KeigoStationId, KeigoShopChatLine> = {
  wagashi: {
    ja: 'いらっしゃいませ。見習いの続きは、お茶屋さんで待っていますよ。',
    zh: '歡迎光臨。見習的下一段，茶屋那邊已經在等您了。',
    en: 'Welcome in. The tea house is waiting for the next part of your apprenticeship.',
  },
  'tea-house': {
    ja: 'お茶をどうぞ。支度ができたら、町家のお宿へどうぞ。',
    zh: '請用茶。準備好了就往町家旅館去吧。',
    en: 'Please, have some tea. When you are ready, the machiya inn is next.',
  },
  inn: {
    ja: 'お帰りなさいませ。お部屋の支度はできております。',
    zh: '您回來了。房間已經替您準備好了。',
    en: 'Welcome back. Your room is ready whenever you are.',
  },
  meeting: {
    ja: 'いいご挨拶でした。川岸の掲示板にも寄っていってください。',
    zh: '您的招呼打得真好。也請到河岸佈告欄看看吧。',
    en: 'That was a lovely greeting. Do stop by the riverside board as well.',
  },
  board: {
    ja: 'また会えてうれしいよ。今日はゆっくりしていってね。',
    zh: '又見到你真開心。今天慢慢逛吧。',
    en: 'Good to see you again. Take your time today.',
  },
};

export const KEIGO_SHOP_GUIDE = {
  /** 還沒輪到這一站：先回前一站完成見習。 */
  locked: (shopJa: string, shopZh: string, shopEn: string): KeigoShopChatLine => ({
    ja: `先に${shopJa}で見習いを済ませてから、また来てくださいね。`,
    zh: `請先到${shopZh}完成見習，再過來找我喔！`,
    en: `Please finish your apprenticeship at the ${shopEn} first, then come back to me.`,
  }),
  /** 五站都完成了。 */
  allDone: {
    ja: '見習いは全部済みましたね。川岸の掲示板をご覧ください。',
    zh: '五站見習都完成了，請到河岸佈告欄看看公告。',
    en: 'Your apprenticeship at all five stops is complete. Please look at the riverside board.',
  },
};

import type { ActiveLocale } from '../../../../i18n/types';

/** 瀬長島刨冰攤位的中日英介面文案。 */
export interface OkinawaShavedIceCopy {
  standTitle: string;
  standSubtitle: string;
  coinsLabel: (coins: number) => string;
  priceLabel: (coins: number) => string;
  buy: string;
  close: string;
  insufficient: string;
  backToIslands: string;
  purchased: (nameZh: string) => string;
  heldTitle: string;
  heldBody: (nameZh: string) => string;
  finish: string;
  change: string;
  openPrompt: string;
  achievementTitle: string;
  achievementDesc: string;
}

const zh: OkinawaShavedIceCopy = {
  standTitle: 'かき氷・冷たいジュース',
  standSubtitle: '瀬長島海風刨冰攤：六種沖繩特色口味，買完可以拿在手上邊走邊逛。',
  coinsLabel: (coins) => `旅行金幣 ${coins}`,
  priceLabel: (coins) => `${coins} 金幣`,
  buy: '買這杯',
  close: '收起菜單',
  insufficient: '旅行金幣不足！快前往單字冒險島、戀愛心動島或每日簽到學習日文賺取金幣再來品嘗吧！',
  backToIslands: '回群島地圖賺金幣',
  purchased: (nameZh) => `已買到${nameZh}，拿在手上一起逛瀬長島吧！`,
  heldTitle: '手上的沖繩刨冰',
  heldBody: (nameZh) => `正拿著${nameZh}在海風裡散步。`,
  finish: '享用完畢',
  change: '換個口味',
  openPrompt: '買刨冰・選口味',
  achievementTitle: '沖繩味覺冒險家',
  achievementDesc: '連沖繩苦瓜都敢放進冰飲裡品嘗！這份好奇心與勇氣，值得一座海島味覺冒險家徽章。',
};

const en: OkinawaShavedIceCopy = {
  standTitle: 'Shaved Ice & Cold Juice',
  standSubtitle: 'The Senagajima sea-breeze stand: six Okinawan flavours you can carry around the island.',
  coinsLabel: (coins) => `Travel coins ${coins}`,
  priceLabel: (coins) => `${coins} coins`,
  buy: 'Buy this one',
  close: 'Close menu',
  insufficient: 'Not enough travel coins yet! Visit the Vocabulary Adventure Island, Love Island or the daily check-in to earn coins, then come back for a treat.',
  backToIslands: 'Back to the island map',
  purchased: (nameZh) => `You bought ${nameZh}! Carry it around Senagajima.`,
  heldTitle: 'Shaved ice in hand',
  heldBody: (nameZh) => `You are walking through the sea breeze with ${nameZh}.`,
  finish: 'Finished',
  change: 'Change flavour',
  openPrompt: 'Buy shaved ice',
  achievementTitle: 'Okinawa Taste Adventurer',
  achievementDesc: 'You dared to put Okinawan bitter melon into an icy drink! This curiosity and courage deserve an island taste-adventurer badge.',
};

export function getOkinawaShavedIceCopy(locale: ActiveLocale): OkinawaShavedIceCopy {
  return locale === 'en' ? en : zh;
}

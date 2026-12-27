import type { ActiveLocale } from '../../../../i18n/types';

/** 瀬長島接駁巴士的中英文介面文案（日文站名屬於語言學習內容）。 */
export interface OkinawaShuttleBusCopy {
  title: string;
  subtitle: string;
  prompt: string;
  stopLabel: string;
  panelTitle: string;
  fareLabel: string;
  fareCoins: (coins: number) => string;
  coinsLabel: (coins: number) => string;
  buy: string;
  close: string;
  boarding: string;
  rideBadge: string;
  skip: string;
  phraseLabel: string;
  freePassNotice: string;
  destinationLabel: string;
}

const zh: OkinawaShuttleBusCopy = {
  title: '瀬長島接駁巴士',
  subtitle: '海風小巴停在廣場入口，可直達牧志駅、那霸空港駅與首里駅。',
  prompt: '搭接駁巴士',
  stopLabel: '乘車處',
  panelTitle: '瀬長島接駁巴士 目的地',
  fareLabel: '票價',
  fareCoins: (coins) => `${coins} 金幣`,
  coinsLabel: (coins) => `旅行金幣 ${coins}`,
  buy: '上車出發',
  close: '關閉目的地',
  boarding: '車門即將關閉，請小心月台間隙，坐穩後出發囉。',
  rideBadge: '接駁巴士車內廣播',
  skip: '略過動畫',
  phraseLabel: '上車實用句型',
  freePassNotice: '金幣不足，已為您啟用【新手免費觀光體驗券】免費搭乘。',
  destinationLabel: '目的地',
};

const en: OkinawaShuttleBusCopy = {
  title: 'Senagajima Shuttle Bus',
  subtitle: 'The sea-breeze minibus waits at the plaza entrance and runs to Makishi, Naha Airport and Shuri stations.',
  prompt: 'Board the shuttle bus',
  stopLabel: 'Bus stop',
  panelTitle: 'Senagajima Shuttle Bus destinations',
  fareLabel: 'Fare',
  fareCoins: (coins) => `${coins} coins`,
  coinsLabel: (coins) => `Travel coins ${coins}`,
  buy: 'Board and depart',
  close: 'Close destinations',
  boarding: 'The doors are closing. Please mind the gap and take your seat.',
  rideBadge: 'Shuttle bus announcement',
  skip: 'Skip the ride',
  phraseLabel: 'Useful boarding phrase',
  freePassNotice: 'Not enough coins. The beginner free sightseeing pass has been activated — ride for free.',
  destinationLabel: 'Destination',
};

export function getOkinawaShuttleBusCopy(locale: ActiveLocale): OkinawaShuttleBusCopy {
  return locale === 'en' ? en : zh;
}

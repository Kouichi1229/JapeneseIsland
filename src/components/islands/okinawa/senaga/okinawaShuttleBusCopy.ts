import type { ActiveLocale } from '../../../../i18n/types';

/** 瀬長島接駁巴士的中英文介面文案（日文站名屬於語言學習內容）。 */
export interface OkinawaShuttleBusCopy {
  title: string;
  subtitle: string;
  prompt: string;
  stopLabel: string;
  panelTitle: string;
  panelSub: string;
  fareLabel: string;
  fare: string;
  freePass: string;
  fareCoins: (coins: number) => string;
  coinsLabel: (coins: number) => string;
  buy: string;
  close: string;
  boarding: string;
  cruise: string;
  arriving: string;
  rideBadge: string;
  skip: string;
  phraseLabel: string;
  freePassNotice: string;
  destinationLabel: string;
}

const zh: OkinawaShuttleBusCopy = {
  title: '瀬長島接駁巴士',
  subtitle: '海風小巴往返那霸空港駅、牧志駅（國際通）與瀬長島；首里沒有接駁，請先搭單軌轉乘。',
  prompt: '搭接駁巴士',
  stopLabel: '乘車處',
  panelTitle: '瀬長島接駁巴士 目的地',
  panelSub: '選擇目的地，巴士會直接送你到站牌旁。',
  fareLabel: '票價',
  fare: '票價 {n} 金幣',
  freePass: '金幣不足，將使用新手免費觀光體驗券免費搭乘。',
  fareCoins: (coins) => `${coins} 金幣`,
  coinsLabel: (coins) => `旅行金幣 ${coins}`,
  buy: '上車出發',
  close: '關閉目的地',
  boarding: '車門即將關閉，請小心月台間隙，坐穩後出發囉。',
  cruise: '沿著海岸公路前行，窗外是流動的沖繩海景。',
  arriving: '即將到站，請準備下車。',
  rideBadge: '接駁巴士車內廣播',
  skip: '略過動畫',
  phraseLabel: '上車實用句型',
  freePassNotice: '金幣不足，已為您啟用【新手免費觀光體驗券】免費搭乘。',
  destinationLabel: '目的地',
};

const en: OkinawaShuttleBusCopy = {
  title: 'Senagajima Shuttle Bus',
  subtitle: 'The sea-breeze minibus links Naha Airport, Makishi (Kokusai-dori) and Senagajima. Shuri has no shuttle; transfer by monorail first.',
  prompt: 'Board the shuttle bus',
  stopLabel: 'Bus stop',
  panelTitle: 'Senagajima Shuttle Bus destinations',
  panelSub: 'Choose a destination and the bus will drop you right by the stop.',
  fareLabel: 'Fare',
  fare: 'Fare: {n} coins',
  freePass: 'Not enough coins. The beginner free sightseeing pass will be used for a free ride.',
  fareCoins: (coins) => `${coins} coins`,
  coinsLabel: (coins) => `Travel coins ${coins}`,
  buy: 'Board and depart',
  close: 'Close destinations',
  boarding: 'The doors are closing. Please mind the gap and take your seat.',
  cruise: 'The bus follows the coastal road while Okinawan scenery rolls past the windows.',
  arriving: 'Arriving soon. Please get ready to step off.',
  rideBadge: 'Shuttle bus announcement',
  skip: 'Skip the ride',
  phraseLabel: 'Useful boarding phrase',
  freePassNotice: 'Not enough coins. The beginner free sightseeing pass has been activated — ride for free.',
  destinationLabel: 'Destination',
};

export function getOkinawaShuttleBusCopy(locale: ActiveLocale): OkinawaShuttleBusCopy {
  return locale === 'en' ? en : zh;
}

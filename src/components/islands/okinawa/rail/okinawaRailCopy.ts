import type { ActiveLocale } from '../../../../i18n/types';

/**
 * ゆいレール 乘車系統的介面文案（與 `okinawaCopy` 分開，避免單檔超過 400 行）。
 *
 * 站名、假名、票價與車內廣播原文屬於語言學習內容，一律保留日文；
 * 這裡只放按鈕、標籤與提示句。
 */
export interface OkinawaRailCopy {
  prompt: string;
  panelTitle: string;
  panelSubtitle: string;
  current: string;
  fareLabel: string;
  fare: (yen: number) => string;
  fareCoins: (coins: number) => string;
  realFareNote: (yen: number) => string;
  freePassNotice: string;
  boardingJa: string;
  phraseLabel: string;
  buy: string;
  close: string;
  boarding: string;
  skip: string;
  arrived: (nameJa: string) => string;
  levelHint: string;
  goAttendant: string;
  dismiss: string;
  rideBadge: string;
  shuttleTitle: string;
  shuttleBody: string;
  shuttleCta: string;
  shuttleBadge: string;
  shuttleAnnouncementJa: string;
  shuttleAnnouncementZh: string;
  shuttleAnnouncementEn: string;
  shuttleNameJa: string;
  shuttleNameZh: string;
  shuttleNameEn: string;
  /** 乘車字幕卡的「重聽廣播」按鈕。 */
  replayBroadcast: string;
  /** 尚未放入站員 MP3 時的親切降級提示。 */
  audioMissingNotice: string;
  /** Autoplay 被瀏覽器擋下時的提示。 */
  audioBlockedNotice: string;
}

const zh: OkinawaRailCopy = {
  prompt: '搭乘ゆいレール',
  panelTitle: 'ゆいレール 沖繩都市單軌電車路線圖',
  panelSubtitle: '那霸空港 ── 牧志（國際通） ── 首里（古街民宿），三座真實車站。',
  current: '目前所在站',
  fareLabel: '票價',
  fare: (yen) => `${yen} 円`,
  fareCoins: (coins) => `${coins} 金幣`,
  realFareNote: (yen) => `真實票價約 ${yen} 円（語言學習參考）`,
  freePassNotice: '持有金幣不足，已為您啟用【新手免費觀光體驗券】免費搭乘。',
  boardingJa: 'ドアが閉まります。ご注意ください。',
  phraseLabel: '售票機實用句型',
  buy: '購票上車',
  close: '關閉路線圖',
  boarding: '車門即將關閉，請注意月台間隙。',
  skip: '略過演出',
  arrived: (nameJa) => `抵達${nameJa}，月台出口就在階梯前方，慢慢逛吧。`,
  levelHint: '第 2 關「搭乘電車」還沒完成嗎？月台旁的站務員在等你，跟讀一次就能蓋章。',
  goAttendant: '去找站務員',
  dismiss: '知道了',
  rideBadge: '車內廣播',
  shuttleTitle: '瀬長島接駁巴士',
  shuttleBody: '先搭ゆいレール到牧志站或那霸空港站，再轉乘接駁巴士沿跨海木橋前往瀬長島露台與星砂海灘。',
  shuttleCta: '搭接駁前往瀬長島',
  shuttleBadge: '接駁車內廣播',
  shuttleAnnouncementJa: 'まもなく、瀬長島、ウミカジテラスです。海風の白い階段をお楽しみください。',
  shuttleAnnouncementZh: '即將抵達瀬長島海景露台，請慢慢享受海風與白色階梯。',
  shuttleAnnouncementEn: 'We are arriving at Senagajima Umikaji Terrace. Please enjoy the sea breeze and the white stairs.',
  shuttleNameJa: '瀬長島・ウミカジテラス',
  shuttleNameZh: '瀬長島海景露台',
  shuttleNameEn: 'Senagajima Terrace',
  replayBroadcast: '重聽廣播',
  audioMissingNotice: '尚未放入站員語音檔，目前顯示雙語字幕。',
  audioBlockedNotice: '瀏覽器暫時擋下自動播放，點「重聽廣播」即可再聽一次。',
};

const en: OkinawaRailCopy = {
  prompt: 'Ride the Yui Rail',
  panelTitle: 'Yui Rail · Okinawa Urban Monorail route map',
  panelSubtitle: 'Naha Airport ── Makishi (Kokusai-dori) ── Shuri (old town guesthouses): three real stations.',
  current: 'You are here',
  fareLabel: 'Fare',
  fare: (yen) => `${yen} ¥`,
  fareCoins: (coins) => `${coins} coins`,
  realFareNote: (yen) => `Real fare about ¥${yen} (learning reference)`,
  freePassNotice: 'Not enough coins. The beginner free sightseeing pass has been activated — ride for free.',
  boardingJa: 'ドアが閉まります。ご注意ください。',
  phraseLabel: 'Useful ticket-machine phrase',
  buy: 'Buy a ticket and board',
  close: 'Close the route map',
  boarding: 'The doors are closing. Please mind the gap.',
  skip: 'Skip the ride',
  arrived: (nameJa) => `Arrived at ${nameJa}. The exit stairs are right ahead — take your time.`,
  levelHint: 'Level 2 “Ride the monorail” is still open: the station attendant beside the platform is waiting for one follow-along try.',
  goAttendant: 'Find the attendant',
  dismiss: 'Got it',
  rideBadge: 'In-car announcement',
  shuttleTitle: 'Senagajima shuttle bus',
  shuttleBody: 'Ride the Yui Rail to Makishi or Naha Airport station, then transfer to the shuttle bus across the wooden sea bridge to the Senagajima terrace and Star Sand Beach.',
  shuttleCta: 'Take the shuttle to Senagajima',
  shuttleBadge: 'Shuttle announcement',
  shuttleAnnouncementJa: 'まもなく、瀬長島、ウミカジテラスです。海風の白い階段をお楽しみください。',
  shuttleAnnouncementZh: '即將抵達瀬長島海景露台，請慢慢享受海風與白色階梯。',
  shuttleAnnouncementEn: 'We are arriving at Senagajima Umikaji Terrace. Please enjoy the sea breeze and the white stairs.',
  shuttleNameJa: '瀬長島・ウミカジテラス',
  shuttleNameZh: '瀬長島海景露台',
  shuttleNameEn: 'Senagajima Terrace',
  replayBroadcast: 'Replay announcement',
  audioMissingNotice: 'The station voice file is not installed yet, so bilingual subtitles are shown.',
  audioBlockedNotice: 'The browser blocked autoplay. Tap “Replay announcement” to listen again.',
};

export function getOkinawaRailCopy(locale: ActiveLocale): OkinawaRailCopy {
  return locale === 'en' ? en : zh;
}

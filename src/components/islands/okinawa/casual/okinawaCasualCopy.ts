import type { ActiveLocale } from '../../../../i18n/types';

export interface OkinawaCasualCopy {
  talk: string;
  pressTalk: string;
  changeTopic: string;
  note: string;
  close: string;
  lineCounter: (index: number, total: number) => string;
  grandmaQuestion: string;
  helpChoice: string;
  declineChoice: string;
  achievementUnlocked: string;
  achievementHud: string;
  achievementsTitle: string;
  achievementsBody: string;
  achievementsEmpty: string;
  reward: string;
  talkAgain: string;
  retry: string;
  unlocked: string;
  locked: string;
  grandmaOngoing: string;
  grandmaHint: string;
}

const ZH: OkinawaCasualCopy = {
  talk: '聊聊天',
  pressTalk: '按「聊聊天」開始對話',
  changeTopic: '換個話題',
  note: '旅遊小知識／句型筆記',
  close: '關閉',
  lineCounter: (index, total) => `第 ${index} / ${total} 句`,
  grandmaQuestion: '慢步老奶奶好像有話想問你…',
  helpChoice: '停下腳步溫柔教她',
  declineChoice: '禮貌婉拒',
  achievementUnlocked: '隱藏成就解鎖',
  achievementHud: '成就',
  achievementsTitle: '沖繩隱藏成就小卡',
  achievementsBody: '在旅行島上與在地旅人慢慢聊天，就會遇見藏在街角的溫柔彩蛋。',
  achievementsEmpty: '還沒有解鎖任何隱藏成就。多和國際通的老奶奶聊聊吧。',
  reward: '獲得',
  talkAgain: '再聊一次',
  retry: '再試一次',
  unlocked: '已解鎖',
  locked: '尚未解鎖',
  grandmaOngoing: '老奶奶開心地炫耀今天抓到的新精靈',
  grandmaHint: '慢步老奶奶正低頭滑著《ポカポカGO》',
};

const EN: OkinawaCasualCopy = {
  talk: 'Chat',
  pressTalk: 'Press "Chat" to start talking',
  changeTopic: 'Another topic',
  note: 'Travel note & phrase tip',
  close: 'Close',
  lineCounter: (index, total) => `Line ${index} / ${total}`,
  grandmaQuestion: 'The slow-walking grandma seems to have a question…',
  helpChoice: 'Stop and kindly teach her',
  declineChoice: 'Politely decline',
  achievementUnlocked: 'Hidden achievement unlocked',
  achievementHud: 'Achievements',
  achievementsTitle: 'Okinawa Hidden Achievements',
  achievementsBody: 'Chat slowly with local travellers on the travel island and gentle surprises hidden around the streets will find you.',
  achievementsEmpty: 'No hidden achievements yet. Try talking with the grandma on Kokusai-dori.',
  reward: 'Reward',
  talkAgain: 'Talk again',
  retry: 'Try again',
  unlocked: 'Unlocked',
  locked: 'Locked',
  grandmaOngoing: 'Grandma happily shows off the new creature she caught today',
  grandmaHint: 'The grandma is looking down at her Pokapoka GO',
};

export function getOkinawaCasualCopy(locale: ActiveLocale): OkinawaCasualCopy {
  return locale === 'en' ? EN : ZH;
}

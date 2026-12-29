import type { OkinawaCasualNpcId } from './types';

/** 老奶奶彩蛋的對話腳本（純資料層）。 */
export type OkinawaGrandmaChoice = 'help' | 'decline';

export interface OkinawaCasualScriptLine {
  jp: string;
  kana: string;
  zh: string;
  en: string;
}

export interface OkinawaGrandmaEncounter {
  npcId: OkinawaCasualNpcId;
  achievementId: string;
  question: OkinawaCasualScriptLine;
  choices: Record<OkinawaGrandmaChoice, OkinawaCasualScriptLine>;
  helpEnding: OkinawaCasualScriptLine;
  declineReply: OkinawaCasualScriptLine;
  achievement: {
    id: string;
    nameJa: string;
    nameZh: string;
    nameEn: string;
    descriptionZh: string;
    descriptionEn: string;
    rewardZh: string;
    rewardEn: string;
  };
}

export const OKINAWA_GRANDMA_ENCOUNTER: OkinawaGrandmaEncounter = {
  npcId: 'pokago-grandma',
  achievementId: 'pokago-friend',
  question: {
    jp: 'あら……旅の方(たびのかた)かしら？　ちょっと聞いて(きいて)もいい？　この『ポカポカGO』のボール、どうやって投げれば(なげれば)いいの？',
    kana: 'あら……たびのかたかしら？　ちょっときいてもいい？　この「ぽかぽかごー」のぼーる、どうやってなげればいいの？',
    zh: '哎呀……你是來旅行的嗎？可以稍微問你一下嗎？這個《ポカポカGO》的波卡球，到底該怎麼丟出去呀？',
    en: 'Oh my… are you a traveler? May I ask you something? How do you throw the ball in this "Pokapoka GO"?',
  },
  choices: {
    help: {
      jp: '急いで(いそいで)いないので大丈夫(だいじょうぶ)ですよ！　指(ゆび)でまっすぐ上(うえ)にスワイプすれば投げられます(なげられます)よ。',
      kana: 'いそいでいないのでだいじょうぶですよ！　ゆびでまっすぐうえにすわいぷすればなげられますよ。',
      zh: '我不趕時間，沒問題的！用手指筆直往上滑就能丟出去囉。',
      en: 'I am not in a hurry, so it is fine! Swipe straight up with your finger and you can throw it.',
    },
    decline: {
      jp: 'すみません、今(いま)ちょっと急いで(いそいで)いて……また後で(あとで)ですね！',
      kana: 'すみません、いまちょっといそいでいて……またあとでですね！',
      zh: '不好意思，我現在稍微有點趕時間……晚點再聊喔！',
      en: 'Sorry, I am in a bit of a hurry right now… maybe later!',
    },
  },
  helpEnding: {
    jp: 'わあ、本当(ほんとう)に捕まえられた(つかまえられた)！　ありがとうね、若い人(わかいひと)は親切(しんせつ)だねぇ。……はい、これお礼(おれい)の黒糖(こくとう)アメ！',
    kana: 'わあ、ほんとうにつかまえられた！　ありがとうね、わかいひとはしんせつだねぇ。……はい、これおれいのこくとうあめ！',
    zh: '哇，真的抓到了！謝謝你呀，年輕人真親切呢。……來，這是謝禮的黑糖糖果！',
    en: 'Wow, I really caught it! Thank you, young people are so kind. …Here, some brown-sugar candy as a thank-you!',
  },
  declineReply: {
    jp: 'あら、そうなの。ごめんね、引き止めて(ひきとめて)しまって。気(き)をつけて旅(たび)を楽しんで(たのしんで)ね。',
    kana: 'あら、そうなの。ごめんね、ひきとめてしまって。きをつけてたびをたのしんでね。',
    zh: '哎呀，這樣呀。抱歉留住你了，旅途小心、玩得開心喔。',
    en: 'Oh, I see. Sorry for keeping you. Take care and enjoy your trip.',
  },
  achievement: {
    id: 'pokago-friend',
    nameJa: 'ポカGOの友',
    nameZh: '波卡GO之友',
    nameEn: 'Pokapoka GO Friend',
    descriptionZh: '在國際通停下腳步，教會慢步老奶奶怎麼丟波卡球，成為她的《ポカポカGO》夥伴。',
    descriptionEn: 'You stopped on Kokusai-dori to teach the slow-walking grandma how to throw a ball, becoming her Pokapoka GO friend.',
    rewardZh: '沖繩黑糖糖果',
    rewardEn: 'Okinawan brown-sugar candy',
  },
};

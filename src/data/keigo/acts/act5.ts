import type { KeigoAct } from '../types';

export const KEIGO_ACT_5: KeigoAct = {
  id: 5,
  stationId: 'board',
  titleJa: '川岸の掲示板',
  titleZh: '河岸佈告板',
  titleEn: 'Riverside Board',
  emoji: '🪧',
  questions: [
    {
      id: 'keigo-5-1',
      npcVoice: 'keigo-npc-5-0',
      npcLineJa: '見習も今日で終わりですね。店頭に貼る感謝の公告を、一緒に仕上げましょう。',
      npcLineZh: '見習到今天結束。一起完成要貼在店門口的感謝公告吧。',
      npcLineEn: 'Your apprenticeship ends today. Let us finish the thank-you notice for the shopfront.',
      answerVoice: 'keigo-announce-5-1',
      promptZh: '公告第一句：開店から今日に＿＿、多くのお客様に支えられてまいりました。',
      promptEn: 'First line of the notice: 開店から今日に＿＿、多くのお客様に支えられてまいりました。',
      blankJa: '開店から今日に{answer}、多くのお客様に支えられてまいりました。',
      blankZh: '從開店到今天{answer}，我們一直受到許多客人的支持。',
      blankEn: 'From our opening {answer} today, we have been supported by many customers.',
      options: [
        { id: 'keigo-5-1-a', kind: 'correct', labelJa: '至るまで', labelZh: '直到', labelEn: 'up to / until', emoji: '🙂‍↕️' },
        { id: 'keigo-5-1-b', kind: 'wrong', labelJa: '至って', labelZh: '非常', labelEn: 'extremely', emoji: '😳', hintZh: '「至って」是「非常」，接不起來。', hintEn: '至って means “extremely” and cannot connect here.' },
        { id: 'keigo-5-1-c', kind: 'wrong', labelJa: '至れば', labelZh: '如果到達', labelEn: 'if it reaches', emoji: '🤔', hintZh: '「至れば」是假設語氣，公告不能假設。', hintEn: '至れば is hypothetical; a notice cannot be hypothetical.' },
      ],
    },
    {
      id: 'keigo-5-2',
      npcVoice: 'keigo-npc-5-1',
      npcLineJa: '次は締めの一文です。',
      npcLineZh: '接下來是收尾的一句。',
      npcLineEn: 'Next is the closing sentence.',
      answerVoice: 'keigo-announce-5-2',
      promptZh: '公告第二句：本日を＿＿、今年の営業を終了いたします。',
      promptEn: 'Second line of the notice: 本日を＿＿、今年の営業を終了いたします。',
      blankJa: '本日を{answer}、今年の営業を終了いたします。',
      blankZh: '以今天{answer}，今年的營業到此結束。',
      blankEn: 'We close this year’s business {answer} today.',
      options: [
        { id: 'keigo-5-2-a', kind: 'correct', labelJa: 'もって', labelZh: '以…為界', labelEn: 'with / as of', emoji: '🙂‍↕️' },
        { id: 'keigo-5-2-b', kind: 'wrong', labelJa: '持って', labelZh: '拿著', labelEn: 'holding', emoji: '😳', hintZh: '「持って」是拿著今天，店長會笑出來。', hintEn: '持って means holding today; the manager will laugh.' },
        { id: 'keigo-5-2-c', kind: 'knowledge', labelJa: 'もちまして', labelZh: '謹以…為界', labelEn: 'with (more formal)', emoji: '🙂‍↕️', knowledgeZh: '也正確，更鄭重；公告用「をもって」，致詞用「をもちまして」。', knowledgeEn: 'Also correct and more formal; use をもって in notices and をもちまして in speeches.' },
      ],
    },
    {
      id: 'keigo-5-3',
      npcVoice: 'keigo-npc-5-2',
      npcLineJa: '最後に、茶屋へお礼を伝えに行きましょう。',
      npcLineZh: '最後，去茶屋道謝吧。',
      npcLineEn: 'Finally, let us go thank the tea house.',
      promptZh: '公告第三句（你親自去茶屋道謝）：お礼＿＿、ご挨拶に伺いました。',
      promptEn: 'Third line (you visit the tea house to thank them): お礼＿＿、ご挨拶に伺いました。',
      blankJa: 'お礼{answer}、ご挨拶に伺いました。',
      blankZh: '為了道謝{answer}，我來打聲招呼。',
      blankEn: 'I came to greet you {answer} to thank you.',
      options: [
        { id: 'keigo-5-3-a', kind: 'correct', labelJa: 'かたがた', labelZh: '順便兼做', labelEn: 'while also (formal)', emoji: '🙂‍↕️' },
        { id: 'keigo-5-3-b', kind: 'wrong', labelJa: 'がてら', labelZh: '順便', labelEn: 'while (casual)', emoji: '😅', hintZh: '「がてら」是口語版，正式場合用「かたがた」。', hintEn: 'がてら is the casual version; formal settings use かたがた.' },
        { id: 'keigo-5-3-c', kind: 'wrong', labelJa: 'ついでに', labelZh: '順便', labelEn: 'by the way', emoji: '🤔', hintZh: '「ついでに」太隨便，主人會挑眉。', hintEn: 'ついでに is too casual; the owner will raise an eyebrow.' },
      ],
    },
  ],
};

export const KEIGO_FRIEND_ENDING = {
  voice: 'keigo-friend-end',
  lineJa: '終わった？じゃあ兼六園行こう！',
  lineZh: '結束了嗎？那我們去兼六園吧！',
  lineEn: 'All done? Then let’s go to Kenrokuen!',
} as const;

import type { ShirakawaLesson } from './types';

/** 第三站：和田家・圍爐裏 〜と。 */
export const SHIRAKAWA_STATION_3: ShirakawaLesson = {
  id: 'station-3',
  station: 3,
  npcId: 'b-wada-hostess',
  titleJa: '和田家の囲炉裏・〜と',
  titleZh: '和田家・圍爐・〜と',
  titleEn: 'Wada House · Irori Hearth · 〜と',
  emoji: '🔥',
  questions: [
    {
      id: 'shirakawa-3-1',
      npcVoice: 'shirakawa-npc-3-1',
      npcLineJa: 'いらっしゃいませ。中に入ると、囲炉裏の匂いがしますでしょう。温かいお茶をどうぞ。',
      npcLineZh: '歡迎光臨。進到裡面，就聞得到圍爐的味道吧。請用熱茶。',
      npcLineEn: 'Welcome. When you come inside, you can smell the hearth, can’t you? Please have some warm tea.',
      promptZh: '怎麼回應女將？',
      promptEn: 'How do you respond to the hostess?',
      options: [
        {
          id: 'shirakawa-3-1-a',
          kind: 'correct',
          labelJa: '火を見ると、心が落ち着きます。',
          labelZh: '一看著火，心就靜下來了。',
          labelEn: 'When I look at the fire, my heart calms down.',
          emoji: '🙂‍↕️',
        },
        {
          id: 'shirakawa-3-1-b',
          kind: 'nearMiss',
          labelJa: 'お茶を飲むと、写真を撮りたいです。',
          labelZh: '一喝茶，就想拍照。',
          labelEn: 'When I drink tea, I want to take photos.',
          emoji: '🤔',
          motion: 'tiltHead',
          reactionJa: '〜と の後ろに「〜たい」は来ませんよ。',
          reactionZh: '〜と 後面不能接「〜たい」這種意志表現喔。',
          reactionEn: '〜と cannot be followed by a volitional like 〜たい.',
          reactionVoice: 'shirakawa-npc-3-2',
        },
        {
          id: 'shirakawa-3-1-c',
          kind: 'joke',
          labelJa: '囲炉裏に入ると、焼き芋になります。',
          labelZh: '進到圍爐裡，就變烤地瓜了。',
          labelEn: 'If I get in the hearth, I’ll become a roasted sweet potato.',
          emoji: '😳',
          motion: 'stepBack',
          reactionJa: '焼き芋は別に焼きますから！',
          reactionZh: '烤地瓜我們另外烤啦！',
          reactionEn: 'We roast the sweet potatoes separately, thank you!',
        }
      ],
      successJa: 'ゆっくりしていってくださいね。',
      successZh: '請慢慢坐，好好休息。',
      successEn: 'Please take your time and relax.',
      successEmoji: '🙂‍↕️',
      knowledgeZh: '〜と＝自然而然的結果／一 A 就 B，後面不能接意志、命令、請求。',
      knowledgeEn: '〜と = natural consequence, “as soon as A, B”, and never takes volition, commands or requests.',
      context: {
        partnerZh: '和田家女將（端著熱茶的招待方）',
        partnerEn: 'Wada House hostess (offering you warm tea)',
        goalZh: '回應圍爐裏的火帶來的自然感受',
        goalEn: 'Respond to the natural feeling the hearth gives you',
      },
      formula: {
        exampleJa: '火を見【ると】、心が落ち着きます。',
        exampleZh: '一看著火，心就靜下來了。',
        exampleEn: 'When I look at the fire, my heart calms down.',
        patternZh: '動詞辞書形 ＋ と ＝ 〜と（一 A 就自然 B；後接無意志表現）',
        patternEn: 'dictionary form + と = 〜と (as soon as A, B follows naturally; no volition after it)',
      },
    }
  ],
};

import type { ShirakawaLesson } from './types';

/** 第五站：白川八幡神社 〜さえ〜ば。 */
export const SHIRAKAWA_STATION_5: ShirakawaLesson = {
  id: 'station-5',
  station: 5,
  npcId: 'c-shrine-miko',
  titleJa: '白川八幡神社・〜さえ〜ば',
  titleZh: '白川八幡神社・〜さえ〜ば',
  titleEn: 'Shirakawa Hachiman Shrine · 〜さえ〜ば',
  emoji: '⛩️',
  questions: [
    {
      id: 'shirakawa-5-1',
      npcVoice: 'shirakawa-npc-5-1',
      npcLineJa: '願い事さえすれば、神様が聞いてくださいますよ。絵馬に書いてみませんか。',
      npcLineZh: '只要許願，神明就會聽見喔。要不要寫在繪馬上呢？',
      npcLineEn: 'As long as you make a wish, the gods will hear you. Would you like to write an ema?',
      promptZh: '怎麼回應巫女？',
      promptEn: 'How do you respond to the shrine maiden?',
      options: [
        {
          id: 'shirakawa-5-1-a',
          kind: 'correct',
          labelJa: '健康でさえあれば、それで十分です。',
          labelZh: '只要健康，那就足夠了。',
          labelEn: 'As long as I’m healthy, that’s enough.',
          emoji: '🙂‍↕️',
        },
        {
          id: 'shirakawa-5-1-b',
          kind: 'nearMiss',
          labelJa: 'さえ健康であれば、それで十分です。',
          labelZh: '只要健康，那就足夠了。',
          labelEn: 'As long as I’m healthy, that’s enough.',
          emoji: '🤔',
          motion: 'tiltHead',
          reactionJa: '「さえ」は名詞の後ろに置きますよ。',
          reactionZh: '「さえ」要放在名詞後面喔。',
          reactionEn: 'さえ attaches after the noun, not before it.',
          reactionVoice: 'shirakawa-npc-5-2',
        },
        {
          id: 'shirakawa-5-1-c',
          kind: 'joke',
          labelJa: 'お金さえあれば、村を買います。',
          labelZh: '只要有錢，我就把村子買下來。',
          labelEn: 'As long as I have money, I’ll buy the village.',
          emoji: '😳',
          motion: 'stepBack',
          reactionJa: '村は売り物じゃありません…',
          reactionZh: '村子可不是拿來賣的…',
          reactionEn: 'The village is not for sale…',
        }
      ],
      successJa: '素敵な願いですね。',
      successZh: '真是美好的願望呢。',
      successEn: 'What a lovely wish.',
      successEmoji: '🙂‍↕️',
      knowledgeZh: '〜さえ〜ば＝「只要 A 就夠了」，強調唯一必要條件。',
      knowledgeEn: '〜さえ〜ば = “as long as A, that alone is enough”, stressing the single necessary condition.',
      context: {
        partnerZh: '神社巫女（溫柔的祈願引導者）',
        partnerEn: 'Shrine maiden (gentle guide to the wish)',
        goalZh: '說出自己唯一的必要條件當作願望',
        goalEn: 'Name the one condition that would be enough for you',
      },
      formula: {
        exampleJa: '健康で【さえあれ】ば、それで十分です。',
        exampleZh: '只要健康，那就足夠了。',
        exampleEn: 'As long as I’m healthy, that’s enough.',
        patternZh: '名詞 ＋ さえ ＋ ば形 ＝ 〜さえ〜ば（只要 A 就夠了）',
        patternEn: 'noun + さえ + ba-form = 〜さえ〜ば (as long as A, and nothing more)',
      },
    }
  ],
};

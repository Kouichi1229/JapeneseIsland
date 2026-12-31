import type { ShirakawaLesson } from './types';

/** 第二站：荻町城跡展望台 〜ば。 */
export const SHIRAKAWA_STATION_2: ShirakawaLesson = {
  id: 'station-2',
  station: 2,
  npcId: 'a-observatory-elder',
  titleJa: '城跡展望台・〜ば',
  titleZh: '荻町城跡展望台・〜ば',
  titleEn: 'Castle Ruins Observatory · 〜ば',
  emoji: '🔭',
  questions: [
    {
      id: 'shirakawa-2-1',
      npcVoice: 'shirakawa-npc-2-1',
      npcLineJa: 'ここから見れば、村が全部見えるんじゃ。合掌造りの屋根は、雪に強い形なんじゃよ。',
      npcLineZh: '從這裡看的話，整個村子都看得見喔。合掌造的屋頂，是很耐雪的形狀呢。',
      npcLineEn: 'From here, you can see the whole village. The gassho roofs are shaped to withstand the snow.',
      promptZh: '怎麼接老爺爺的話？',
      promptEn: 'How do you pick up the grandfather’s words?',
      options: [
        {
          id: 'shirakawa-2-1-a',
          kind: 'correct',
          labelJa: '雪が降れば、村はもっと白くなりますね。',
          labelZh: '如果下雪，村子會變得更白呢。',
          labelEn: 'If it snows, the village will turn even whiter.',
          emoji: '🙂‍↕️',
        },
        {
          id: 'shirakawa-2-1-b',
          kind: 'nearMiss',
          labelJa: '雪が降ったら、村はいつも白いです。',
          labelZh: '下了雪之後，村子總是白的。',
          labelEn: 'When it snows, the village is always white.',
          emoji: '🤔',
          motion: 'tiltHead',
          reactionJa: 'いつも成り立つことには 〜ば じゃよ。',
          reactionZh: '講「總是成立的事」要用 〜ば 喔。',
          reactionEn: 'For things that always hold true, 〜ば is the natural choice.',
          reactionVoice: 'shirakawa-npc-2-2',
        },
        {
          id: 'shirakawa-2-1-c',
          kind: 'joke',
          labelJa: '屋根に登れば、滑って楽しいです。',
          labelZh: '爬上屋頂的話，滑下來很好玩。',
          labelEn: 'If I climb the roof, sliding down will be fun.',
          emoji: '😳',
          motion: 'stepBack',
          reactionJa: '屋根は登るもんじゃない！',
          reactionZh: '屋頂可不是拿來爬的！',
          reactionEn: 'The roof is not something you climb!',
          reactionVoice: 'shirakawa-npc-7-wrong',
        }
      ],
      successVoice: 'shirakawa-npc-7-correct',
      successJa: 'その通りじゃ。',
      successZh: '一點也沒錯。',
      successEn: 'Exactly right.',
      successEmoji: '🙂‍↕️',
      knowledgeZh: '〜ば＝一般條件／恆常真理，「只要 A，就 B」。',
      knowledgeEn: '〜ば = general condition or constant truth: “whenever A, then B”.',
      context: {
        partnerZh: '展望台老爺爺（村裡的活字典）',
        partnerEn: 'Observatory grandfather (the village’s walking encyclopedia)',
        goalZh: '接住「下雪就會…」這種一般條件的話題',
        goalEn: 'Pick up the general “whenever it snows…” topic',
      },
      formula: {
        exampleJa: '雪が降れ【ば】、村はもっと白くなりますね。',
        exampleZh: '如果下雪，村子會變得更白呢。',
        exampleEn: 'If it snows, the village will turn even whiter.',
        patternZh: '動詞ば形 ＝ 〜ば（只要 A 成立，就 B；常用於一般條件）',
        patternEn: 'verb ba-form = 〜ば (whenever A holds, B follows; general conditions)',
      },
    }
  ],
};

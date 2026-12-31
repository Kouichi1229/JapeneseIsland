import type { ShirakawaLesson } from './types';

/** 第六站：相逢橋・點燈結尾 〜ものなら。 */
export const SHIRAKAWA_STATION_6: ShirakawaLesson = {
  id: 'station-6',
  station: 6,
  npcId: 'd-bridge-friend',
  titleJa: '逢運橋のライトアップ・〜ものなら',
  titleZh: '相逢橋・點燈結尾・〜ものなら',
  titleEn: 'Deai Bridge · Light-up Finale · 〜ものなら',
  emoji: '🌉',
  questions: [
    {
      id: 'shirakawa-6-1',
      npcVoice: 'shirakawa-npc-6-1',
      npcLineJa: '見て、{playerName}！ライトアップが始まったよ。もう一度来れるものなら、来年も一緒に来たいね。',
      npcLineZh: '你看，{playerName}！點燈開始了。如果能再來的話，明年也想一起來呢。',
      npcLineEn: 'Look, {playerName}! The light-up has started. If we could come again, I’d love to come together next year too.',
      promptZh: '怎麼回應朋友？',
      promptEn: 'How do you respond to your friend?',
      options: [
        {
          id: 'shirakawa-6-1-a',
          kind: 'correct',
          labelJa: '時間が戻せるものなら、この夜をもう一度味わいたい。',
          labelZh: '如果能讓時間倒流，我想再體會一次這個夜晚。',
          labelEn: 'If I could turn back time, I’d relive this night once more.',
          emoji: '🙂‍↕️',
        },
        {
          id: 'shirakawa-6-1-b',
          kind: 'nearMiss',
          labelJa: 'コンビニに行けるものなら、パンを買いたい。',
          labelZh: '如果能去便利商店，想買麵包。',
          labelEn: 'If I could go to the convenience store, I’d buy bread.',
          emoji: '🤔',
          motion: 'tiltHead',
          reactionJa: '〜ものなら は難しい願いに使うんだよ。',
          reactionZh: '〜ものなら 要用在很難實現的願望喔。',
          reactionEn: '〜ものなら is for wishes that are hard to make come true.',
          reactionVoice: 'shirakawa-npc-6-2',
        },
        {
          id: 'shirakawa-6-1-c',
          kind: 'joke',
          labelJa: '雪が食べられるものなら、村中食べ尽くしたい。',
          labelZh: '如果雪能吃，我想把全村的雪吃光。',
          labelEn: 'If snow were edible, I’d eat all the snow in the village.',
          emoji: '😳',
          motion: 'stepBack',
          reactionJa: 'お腹壊すよ！',
          reactionZh: '會吃壞肚子啦！',
          reactionEn: 'You would wreck your stomach!',
        }
      ],
      successJa: 'あったかいお茶、どうぞ。来年も一緒に来ようね。',
      successZh: '熱茶給你。明年也一起來吧。',
      successEn: 'Here’s a warm tea. Let’s come together again next year.',
      successEmoji: '🙂‍↕️',
      knowledgeZh: '〜ものなら＝「如果能 A 的話（但很難）」，用於難以實現的願望。',
      knowledgeEn: '〜ものなら = “if only A were possible” for wishes that are nearly impossible.',
      context: {
        partnerZh: '橋邊朋友（一起看點燈的旅伴）',
        partnerEn: 'Bridge friend (watching the light-up with you)',
        goalZh: '接住「如果還能再來」的難實現願望',
        goalEn: 'Pick up the hard-to-realise “if we could come again” wish',
      },
      formula: {
        exampleJa: '時間が戻せる【ものなら】、この夜をもう一度味わいたい。',
        exampleZh: '如果能讓時間倒流，我想再體會一次這個夜晚。',
        exampleEn: 'If I could turn back time, I’d relive this night once more.',
        patternZh: '動詞可能形 ＋ ものなら ＝ 〜ものなら（要是能 A 的話就好了）',
        patternEn: 'potential form + ものなら = 〜ものなら (if only I could A)',
      },
    }
  ],
};

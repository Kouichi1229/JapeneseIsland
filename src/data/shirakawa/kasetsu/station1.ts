import type { ShirakawaLesson } from './types';

/** 第一站：雪夜巴士站 〜たら。 */
export const SHIRAKAWA_STATION_1: ShirakawaLesson = {
  id: 'station-1',
  station: 1,
  npcId: 'a-bus-attendant',
  titleJa: 'バス停・〜たら',
  titleZh: '巴士站下車・〜たら',
  titleEn: 'Arriving at the Bus Stop · 〜たら',
  emoji: '🚌',
  questions: [
    {
      id: 'shirakawa-1-1',
      npcVoice: 'shirakawa-npc-1-1',
      npcLineJa: 'こんばんは、{playerName}さん。今夜は年に一度のライトアップですよ。村に着いたら、まず展望台へどうぞ。',
      npcLineZh: '晚安，{playerName}。今晚是一年一度的點燈喔。到了村裡，先去展望台吧。',
      npcLineEn: 'Good evening, {playerName}. Tonight is the once-a-year light-up. When you arrive in the village, head to the observatory first.',
      promptZh: '怎麼回應站員的建議？',
      promptEn: 'How do you respond to the attendant’s suggestion?',
      options: [
        {
          id: 'shirakawa-1-1-a',
          kind: 'correct',
          labelJa: '展望台に着いたら、写真を撮ります。',
          labelZh: '到了展望台，我要拍照。',
          labelEn: 'When I get to the observatory, I’ll take photos.',
          emoji: '🙂‍↕️',
        },
        {
          id: 'shirakawa-1-1-b',
          kind: 'nearMiss',
          labelJa: '展望台に着けば、写真を撮ります。',
          labelZh: '只要到展望台，就拍照。',
          labelEn: 'If I arrive at the observatory, I take photos.',
          emoji: '🤔',
          motion: 'tiltHead',
          reactionJa: '〜ば は一般条件。着いた後のことは 〜たら ですよ。',
          reactionZh: '〜ば 是一般條件；「到了之後做某事」要用 〜たら 喔。',
          reactionEn: '〜ば marks a general condition. For “once I arrive, then…”, use 〜たら.',
          reactionVoice: 'shirakawa-npc-1-2',
        },
        {
          id: 'shirakawa-1-1-c',
          kind: 'joke',
          labelJa: 'バスに乗ったら、寝ます。おやすみなさい。',
          labelZh: '上了巴士我就睡。晚安。',
          labelEn: 'When I get on the bus, I’ll sleep. Good night.',
          emoji: '😳',
          motion: 'stepBack',
          reactionJa: 'えっ、もう帰るんですか！？',
          reactionZh: '咦，這麼快就要回去了嗎！？',
          reactionEn: 'Wait, you are heading back already?!',
        }
      ],
      successJa: 'いい写真が撮れますように！',
      successZh: '希望你能拍到好照片！',
      successEn: 'I hope you get some lovely photos!',
      successEmoji: '🙂‍↕️',
      knowledgeZh: '〜たら＝「做了 A 之後，發生 B」，用於一次性、確定會發生的先後順序。',
      knowledgeEn: '〜たら = “after A happens, B follows”, used for a one-off, definite sequence.',
      context: {
        partnerZh: '巴士站站員（親切的站務員）',
        partnerEn: 'Bus station attendant (friendly, helpful)',
        goalZh: '回應「到了村裡之後」的行程安排',
        goalEn: 'Answer what you will do once you arrive in the village',
      },
      formula: {
        exampleJa: '展望台に着い【たら】、写真を撮ります。',
        exampleZh: '到了展望台，我要拍照。',
        exampleEn: 'When I get to the observatory, I’ll take photos.',
        patternZh: '動詞た形 ＋ ら ＝ 〜たら（假定某事發生後…）',
        patternEn: 'verb ta-form + ら = 〜たら (once A happens, then B)',
      },
    }
  ],
};

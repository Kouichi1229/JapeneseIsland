import type { ShirakawaLesson } from './types';

/** 第四站：三小屋拍照點 〜なら。 */
export const SHIRAKAWA_STATION_4: ShirakawaLesson = {
  id: 'station-4',
  station: 4,
  npcId: 'c-photographer',
  titleJa: '三小屋の撮影スポット・〜なら',
  titleZh: '三小屋拍照點・〜なら',
  titleEn: 'Three Houses Photo Spot · 〜なら',
  emoji: '📷',
  questions: [
    {
      id: 'shirakawa-4-1',
      npcVoice: 'shirakawa-npc-4-1',
      npcLineJa: '写真なら、ここが一番だよ。三つの合掌造りが並ぶ景色は、ここだけさ。',
      npcLineZh: '要拍照的話，這裡是最好的。三棟合掌屋並排的景色，只有這裡有。',
      npcLineEn: 'For photos, this is the best spot. Three gassho houses in a row — only here.',
      promptZh: '怎麼向大叔請教？',
      promptEn: 'How do you ask the photographer for advice?',
      options: [
        {
          id: 'shirakawa-4-1-a',
          kind: 'correct',
          labelJa: '夜景なら、どの設定がいいですか。',
          labelZh: '如果是夜景，什麼設定好呢？',
          labelEn: 'For night scenes, what settings do you recommend?',
          emoji: '🙂‍↕️',
        },
        {
          id: 'shirakawa-4-1-b',
          kind: 'nearMiss',
          labelJa: '私は撮るなら、もう撮りました。',
          labelZh: '如果我要拍，已經拍了。',
          labelEn: 'If I take photos, I already took them.',
          emoji: '🤔',
          motion: 'tiltHead',
          reactionJa: '〜なら は相手の話を受けて使うんだよ。',
          reactionZh: '〜なら 要接對方的話題來用喔。',
          reactionEn: '〜なら works when you take up what the other person just said.',
          reactionVoice: 'shirakawa-npc-4-2',
        },
        {
          id: 'shirakawa-4-1-c',
          kind: 'joke',
          labelJa: '雪だるまなら、私が一番です。',
          labelZh: '要比雪人的話，我是最厲害的。',
          labelEn: 'When it comes to snowmen, I’m number one.',
          emoji: '😳',
          motion: 'stepBack',
          reactionJa: '雪だるま選手権じゃないよ！',
          reactionZh: '這可不是雪人比賽喔！',
          reactionEn: 'This is not a snowman contest!',
        }
      ],
      successJa: 'いい顔してるね！',
      successZh: '表情很棒呢！',
      successEn: 'You look great!',
      successEmoji: '🙂‍↕️',
      knowledgeZh: '〜なら＝針對對方提出的話題給建議／判斷，「如果是 A 的話…」。',
      knowledgeEn: '〜なら = gives advice or judgement on the topic the other person raised: “if it’s A, then…”',
      context: {
        partnerZh: '攝影師大叔（在地的拍照達人）',
        partnerEn: 'Photographer uncle (local photo expert)',
        goalZh: '順著「拍照」這個話題請教夜景設定',
        goalEn: 'Stay on the photo topic and ask about night settings',
      },
      formula: {
        exampleJa: '夜景【なら】、どの設定がいいですか。',
        exampleZh: '如果是夜景，什麼設定好呢？',
        exampleEn: 'For night scenes, what settings do you recommend?',
        patternZh: '名詞 ＋ なら ＝ 〜なら（承接對方話題，「如果是 A 的話」）',
        patternEn: 'noun + なら = 〜なら (picks up the other person’s topic: “if it’s A”)',
      },
    }
  ],
};

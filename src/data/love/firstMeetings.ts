/**
 * 六位角色「初次見面」自我介紹（純資料層）。
 *
 * 玩家第一次點擊尚未 `metCharacters` 的角色時，會先播完整段自我介紹，
 * 之後才進入 `dialogues.ts` 的日常情境對話。每句都有獨立語音播放鍵
 * `/audio/love/{npcId}/{id}.mp3`，由 `scripts/generate-love-voice.mts` 生成。
 */
import type { LoveEmotion, LoveNpcId } from '../../features/love/types';

export type LoveFirstMeetingLine = {
  id: string;
  emotion: LoveEmotion;
  ja: string;
  zh: string;
  en: string;
};

export const LOVE_FIRST_MEETINGS: Record<LoveNpcId, readonly LoveFirstMeetingLine[]> = {
  haru: [
    {
      id: 'first-meeting-1',
      emotion: 'surprise',
      ja: 'はじめまして、{playerName}。僕はハル、この花畑のそばでハーブティーを淹れているんだ。',
      zh: '初次見面，{playerName}。我是 Haru，在這片花田旁泡花草茶的。',
      en: "Nice to meet you, {playerName}. I'm Haru — I brew herbal tea beside this flower field.",
    },
    {
      id: 'first-meeting-2',
      emotion: 'normal',
      ja: '新しく島へ来た旅人さんだって噂を聞いていたよ。ようこそ、ときめき恋の島へ！',
      zh: '我聽說有位新來到島上的旅人呢。歡迎來到戀愛心動島！',
      en: 'I heard that a new traveller had come to the island. Welcome to Tokimeki Love Island!',
    },
    {
      id: 'first-meeting-3',
      emotion: 'normal',
      ja: '自然がいっぱいで、とても穏やかな場所だからきっとすぐ気に入ると思うな。',
      zh: '這裡充滿大自然、是個非常平靜的地方，我想你一定很快就會喜歡上的。',
      en: "It's full of nature and very peaceful here, so I'm sure you will like it right away.",
    },
    {
      id: 'first-meeting-4',
      emotion: 'blush',
      ja: 'これからよろしくね、{playerName}。いつでもお茶を飲みに来てよ。',
      zh: '今後請多指教喔，{playerName}。隨時歡迎來喝茶。',
      en: 'I look forward to getting to know you, {playerName}. Come by for tea whenever you like.',
    },
  ],
  momo: [
    {
      id: 'first-meeting-1',
      emotion: 'surprise',
      ja: 'わぁっ！あなたが新しい旅人の{playerName}だね！初めまして、あたしはMOMOだよー！',
      zh: '哇！你就是新來的旅人 {playerName} 對吧！初次見面，我是 MOMO 喔——！',
      en: "Whoa! You must be the new traveller, {playerName}! Nice to meet you — I'm MOMO!",
    },
    {
      id: 'first-meeting-2',
      emotion: 'normal',
      ja: 'この島で一番元気な案内役をやってるの！カフェも橋も、どこでも案内しちゃうよっ！',
      zh: '我是這座島上最有元氣的小導遊！不管是咖啡廳還是紅橋，哪裡都能帶你去逛喔！',
      en: "I'm the most energetic guide on this island! Café, bridge — I'll show you anywhere at all!",
    },
    {
      id: 'first-meeting-3',
      emotion: 'blush',
      ja: '会えてすっごく嬉しいな！今日から一緒に楽しい思い出をいっぱい作ろうね！',
      zh: '能見到你真的超級開心！從今天起一起創造好多快樂的回憶吧！',
      en: "I'm super happy to meet you! Let's make lots of happy memories together from today on!",
    },
    {
      id: 'first-meeting-4',
      emotion: 'normal',
      ja: 'MOMOの名前、ちゃんと覚えておいてよね、{playerName}っ！',
      zh: '要把 MOMO 的名字好好記住喔，{playerName}！',
      en: "Make sure you remember MOMO's name, {playerName}!",
    },
  ],
  ren: [
    {
      id: 'first-meeting-1',
      emotion: 'surprise',
      ja: 'おう、見慣れない顔だな。お前が噂の{playerName}か？俺はレン、ここでガラス風鈴を作ってる職人だ。',
      zh: '喔，是張沒見過的面孔呢。你就是傳說中的 {playerName} 嗎？我是 Ren，在這裡製作玻璃風鈴的工匠。',
      en: "Oh, a face I don't know. Are you the {playerName} everyone talks about? I'm Ren, the craftsman who makes glass wind chimes here.",
    },
    {
      id: 'first-meeting-2',
      emotion: 'normal',
      ja: 'まあ、見ての通り口下手で不器用だが、風鈴の腕前だけは誰にも負けないつもりだぜ。',
      zh: '嘛，如你所見我這人笨嘴拙舌的，但只有做風鈴的手藝我可不打算輸給任何人。',
      en: "Well, as you can see I'm clumsy with words, but when it comes to wind chimes I don't intend to lose to anyone.",
    },
    {
      id: 'first-meeting-3',
      emotion: 'normal',
      ja: '島で何か困ったことがあったら、遠慮なく俺の工房に声をかけろよ。',
      zh: '在島上有什麼困難的話，別客氣儘管來我工坊喊一聲。',
      en: 'If you run into trouble on the island, just call out at my workshop — no need to hold back.',
    },
    {
      id: 'first-meeting-4',
      emotion: 'blush',
      ja: 'これからよろしくな、{playerName}。',
      zh: '今後請多指教啦，{playerName}。',
      en: 'Looking forward to it, {playerName}.',
    },
  ],
  kotoha: [
    {
      id: 'first-meeting-1',
      emotion: 'surprise',
      ja: '初めまして、{playerName}。私は紅結神社の見習い巫女を務めております、コトハと申します。',
      zh: '初次見面，{playerName}。我是擔任紅結神社見習巫女的 Kotoha。',
      en: 'Nice to meet you, {playerName}. I am Kotoha, a trainee shrine maiden serving at Kurenai Musubi Shrine.',
    },
    {
      id: 'first-meeting-2',
      emotion: 'normal',
      ja: '夜の灯籠に導かれて、この神社までお越しくださったのですね。これも何かのご縁でしょう。',
      zh: '您是被夜晚的燈籠引導著來到這座神社的吧，這想必也是某種美好的緣分呢。',
      en: 'The lanterns of the night guided you to this shrine, did they not? Surely this too is a precious connection.',
    },
    {
      id: 'first-meeting-3',
      emotion: 'normal',
      ja: '旅の安全と、素敵な出会いが訪れますよう、神様にお祈りしておきますね。',
      zh: '我會向神明大人祈禱，祝願您旅途平安並迎來美好的邂逅。',
      en: 'I will pray to the gods for your safe journey and for wonderful encounters to come your way.',
    },
    {
      id: 'first-meeting-4',
      emotion: 'blush',
      ja: 'どうぞ、これからよろしくお願いいたしますね、{playerName}。',
      zh: '今後還請多多指教喔，{playerName}。',
      en: 'Please treat me kindly from now on, {playerName}.',
    },
  ],
  reina: [
    {
      id: 'first-meeting-1',
      emotion: 'surprise',
      ja: '……あら、新しい顔ね。あなたが{playerName}？私はレイナ、夜の海辺ステージで歌っているわ。',
      zh: '……哎呀，是新面孔呢。你就是 {playerName}？我是 Reina，在夜晚的海邊舞台唱歌的歌手。',
      en: '...Oh my, a new face. Are you {playerName}? I am Reina — I sing on the night seaside stage.',
    },
    {
      id: 'first-meeting-2',
      emotion: 'normal',
      ja: 'この島の夜風と星空は、私の歌声を一番美しく響かせてくれる大切な場所なの。',
      zh: '這座島的夜風與星空，是能讓我歌聲最動聽地迴盪的重要地方。',
      en: 'The night breeze and the starry sky here are precious to me; they make my voice ring out most beautifully.',
    },
    {
      id: 'first-meeting-3',
      emotion: 'normal',
      ja: 'あなたも音楽が好きなら、気が合うかもしれないわね。……まあ、これからお手並み拝見よ。',
      zh: '如果你也喜歡音樂的話，說不定我們會很合得來呢。……嘛，今後就讓我看看你的表現吧。',
      en: 'If you like music too, we might get along. ...Well then, let us see what you have got.',
    },
    {
      id: 'first-meeting-4',
      emotion: 'blush',
      ja: 'よろしく頼むわよ、{playerName}。',
      zh: '請多指教囉，{playerName}。',
      en: 'I will be counting on you, {playerName}.',
    },
  ],
  shion: [
    {
      id: 'first-meeting-1',
      emotion: 'surprise',
      ja: '初めまして、{playerName}。僕はシオン。こうして夜の灯籠の下で本を読むのが日課なんだ。',
      zh: '初次見面，{playerName}。我是 Shion。像這樣在夜晚的燈籠下看書是我的日常習慣。',
      en: "Nice to meet you, {playerName}. I'm Shion. Reading under the night lanterns like this is part of my daily routine.",
    },
    {
      id: 'first-meeting-2',
      emotion: 'normal',
      ja: '新しい旅人が来ると、この島の物語にもまた新しいページが加わるようでワクワクするよ。',
      zh: '只要有新的旅人來到，就覺得這座島的故事又翻開了新的一頁，讓人滿懷期待呢。',
      en: 'Whenever a new traveller arrives, it feels like a new page is added to this island story — it makes me excited.',
    },
    {
      id: 'first-meeting-3',
      emotion: 'normal',
      ja: '静かな夜に誰かと語り合うのも悪くない。いつでも気軽に話しかけてくれ。',
      zh: '在寧靜的夜晚與人暢談也不賴，隨時輕鬆地來找我聊天吧。',
      en: 'Talking with someone on a quiet night is not bad at all. Feel free to come and chat any time.',
    },
    {
      id: 'first-meeting-4',
      emotion: 'blush',
      ja: 'これからよろしくね、{playerName}。',
      zh: '今後請多指教呢，{playerName}。',
      en: 'I look forward to getting to know you, {playerName}.',
    },
  ],
};

export function loveFirstMeetingFor(npcId: LoveNpcId): readonly LoveFirstMeetingLine[] {
  return LOVE_FIRST_MEETINGS[npcId] ?? [];
}

/**
 * 戀愛心動島靠近氣泡框的台詞池（純資料層）。
 *
 * 依遊戲內晝夜模式抽出對應問候語，再與角色專屬語錄混合；
 * 每次進入 4.0 單位感應圈時由 UI 隨機抽取一句，`{playerName}` 由名片稱呼替換。
 */
import type { LoveNpcId } from '../../features/love/types';
import type { LoveNpcSchedule } from './npcs';

export type LoveNpcBubbleLine = {
  id: string;
  ja: string;
  zh: string;
  en: string;
};

export const LOVE_BUBBLE_GREETINGS: Record<LoveNpcSchedule, readonly LoveNpcBubbleLine[]> = {
  day: [
    {
      id: 'greeting-day-1',
      ja: 'おはよう、{playerName}！今日の太陽島は最高の天気だね！',
      zh: '早安，{playerName}！今天的太陽島天氣真棒呢！',
      en: 'Good morning, {playerName}! The sun island has perfect weather today!',
    },
    {
      id: 'greeting-day-2',
      ja: 'こんにちは、{playerName}！日差しが暖かくて気持ちいいよ。',
      zh: '你好，{playerName}！陽光暖洋洋的好舒服喔。',
      en: 'Hello, {playerName}! The sunlight is warm and lovely.',
    },
  ],
  night: [
    {
      id: 'greeting-night-1',
      ja: 'こんばんは、{playerName}。夜海の灯籠、すごく綺麗だろう？',
      zh: '晚上好，{playerName}。夜海的燈籠非常漂亮對吧？',
      en: "Good evening, {playerName}. The lanterns on the night sea are beautiful, aren't they?",
    },
    {
      id: 'greeting-night-2',
      ja: 'こんな時間に会えるなんて嬉しいよ、{playerName}。夜の潮風は心地いいね。',
      zh: '能在這個時間見到你真開心，{playerName}。夜晚的海風真舒服呢。',
      en: "I'm so glad to see you at this hour, {playerName}. The night sea breeze feels wonderful.",
    },
  ],
};

export const LOVE_NPC_BUBBLE_QUOTES: Record<LoveNpcId, readonly LoveNpcBubbleLine[]> = {
  haru: [
    {
      id: 'haru-bubble-1',
      ja: 'ハーブティー、一杯いかがですか？{playerName}の心まで温められたら嬉しいな。',
      zh: '要來杯花草茶嗎？如果連你的心都能一起溫暖到的話我會很開心。',
      en: "Would you like a cup of herbal tea? I'd be happy if it could warm your heart too, {playerName}.",
    },
    {
      id: 'haru-bubble-2',
      ja: '君の笑顔を見ていると、どんな疲れも吹き飛んでしまうよ。',
      zh: '只要看著你的笑容，再怎麼疲憊都會煙消雲散呢。',
      en: 'Whenever I see your smile, all my tiredness just flies away.',
    },
  ],
  momo: [
    {
      id: 'momo-bubble-1',
      ja: 'MOMOはいつでも元気いっぱいだよ！{playerName}にも元気を分けてあげるっ！',
      zh: 'MOMO 一直都非常有元氣喔！也把滿滿的元氣分給你！',
      en: "MOMO is always full of energy! I'll share some with you too, {playerName}!",
    },
    {
      id: 'momo-bubble-2',
      ja: 'えへへ、{playerName}と一緒だと毎日がキラキラして見えるの！',
      zh: '嘿嘿，只要和你在這座島上，每天看起來都閃閃發亮呢！',
      en: "Hehe, every day sparkles when I'm with you, {playerName}!",
    },
  ],
  ren: [
    {
      id: 'ren-bubble-1',
      ja: 'おっ、この風鈴の音色に興味があるのか？俺が魂を込めて作った自信作なんだ！',
      zh: '喔，對這風鈴的音色有興趣嗎？這可是我傾注靈魂打造的得意之作！',
      en: "Oh, are you interested in the sound of this wind chime? It's a piece I poured my soul into!",
    },
    {
      id: 'ren-bubble-2',
      ja: '風が吹くたびにいい音が鳴るだろ？{playerName}のためにもっとすごい作品を作ってみせるぜ！',
      zh: '每次微風吹過都會響起很棒的聲音吧？我一定會為你做出更厲害的作品！',
      en: "It makes a lovely sound every time the wind blows, right? I'll make an even better piece for you, {playerName}!",
    },
  ],
  kotoha: [
    {
      id: 'kotoha-bubble-1',
      ja: 'ふふっ、いらっしゃいませ。よろしければ、{playerName}の今日の恋愛運を占ってみましょうか？',
      zh: '呵呵，歡迎來到神社。如果方便的話，要我幫你占占看今天的感情運嗎？',
      en: "Hehe, welcome. If you'd like, shall I read your love fortune for today, {playerName}?",
    },
    {
      id: 'kotoha-bubble-2',
      ja: '神様もきっと、{playerName}との素敵なご縁を見守ってくださっていますわ。',
      zh: '神明大人一定也正守護著與你之間的這份美好緣分呢。',
      en: "I'm sure the gods are watching over the wonderful bond you share, {playerName}.",
    },
  ],
  reina: [
    {
      id: 'reina-bubble-1',
      ja: '私の歌声で、いつか世界中の人の心を動かしてみせるわ。……あなたにも、一番近くで聴いてほしいの。',
      zh: '我要用歌聲打動全世界！……也希望你能在離我最近的地方聆聽。',
      en: "One day I'll move the hearts of people all over the world with my singing... And I want you to be the closest one listening.",
    },
    {
      id: 'reina-bubble-2',
      ja: '次のステージの新曲、まだ誰にも聴かせていないけれど……{playerName}なら特別よ。',
      zh: '下一場演出的新歌，還沒唱給任何人聽過……但如果是你的話就破例吧。',
      en: "I haven't let anyone hear the new song for my next stage yet... but I'll make an exception for you, {playerName}.",
    },
  ],
  shion: [
    {
      id: 'shion-bubble-1',
      ja: 'この本には「運命の恋は突然訪れる」と書いてある。……君に出会った今の僕のようにね、{playerName}。',
      zh: '這本書上寫著「命定的戀愛總在不經意間降臨」……就像現在遇見你的我一樣。',
      en: 'This book says “destined love arrives without warning.” ...Just like the moment I met you, {playerName}.',
    },
    {
      id: 'shion-bubble-2',
      ja: 'ページをめくるより、今は{playerName}の横顔を見ている方がずっと物語を感じるよ。',
      zh: '比起翻閱書頁，現在看著你的側臉更讓我感受到動人的故事呢。',
      en: 'Rather than turning the pages, watching your profile right now feels far more like a story, {playerName}.',
    },
  ],
};

/** 當前模式的問候語＋角色專屬語錄；回傳新陣列，避免呼叫端改動資料。 */
export function loveNpcBubblePool(
  npcId: LoveNpcId,
  mode: LoveNpcSchedule,
): readonly LoveNpcBubbleLine[] {
  return [...LOVE_BUBBLE_GREETINGS[mode], ...LOVE_NPC_BUBBLE_QUOTES[npcId]];
}

/** 每次靠近隨機抽一句；`random` 可注入固定值方便測試。 */
export function pickLoveNpcBubbleLine(
  npcId: LoveNpcId,
  mode: LoveNpcSchedule,
  random: () => number = Math.random,
): LoveNpcBubbleLine {
  const pool = loveNpcBubblePool(npcId, mode);
  const index = Math.min(pool.length - 1, Math.floor(random() * pool.length));
  return pool[index];
}

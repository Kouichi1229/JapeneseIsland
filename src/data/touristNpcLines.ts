/**
 * 探索版觀光 NPC 的台詞池（純資料層）。
 *
 * 台詞依「島嶼專屬 → 所屬區域 → 全站通用招呼」分池：
 * - 島嶼專屬池只給該島使用，例如沖繩的海、首里城與ゴーヤー。
 * - 富士山台詞只放在 `n1-challenge-island`（富士山線），不得混入其他池。
 * - 通用招呼池保留給沒有專屬／區域台詞的島嶼。
 *
 * 本檔不得引入 React、瀏覽器 API 或 Three.js。
 */

export type TouristLineRegion = 'foundation' | 'semantic' | 'culture' | 'secret';

export interface TouristLine {
  ja: string;
  zh: string;
  en: string;
}

/** 全站通用招呼：不綁定任何地名，作為最後一道台詞池。 */
export const COMMON_TOURIST_LINES: TouristLine[] = [
  {
    ja: 'こんにちは！いい天気ですね！',
    zh: '你好！天氣真好呢！',
    en: 'Hello! Lovely weather today!',
  },
  {
    ja: 'この島、歩くだけでも楽しいね！',
    zh: '這座島光是散步就很開心呢！',
    en: 'Just walking around this island is fun!',
  },
  {
    ja: '写真、撮ってもいいですか？',
    zh: '可以幫我拍張照嗎？',
    en: 'Would you mind taking a photo for me?',
  },
  {
    ja: 'おすすめの甘味はありますか？',
    zh: '有推薦的甜點嗎？',
    en: 'Do you know any good sweets around here?',
  },
  {
    ja: 'ここの名物、もう買いましたか？',
    zh: '這裡的名產，你已經買了嗎？',
    en: 'Have you bought the local specialty yet?',
  },
];

/** 區域池：同一海域的島嶼共用氛圍，但不出現特定島嶼地名。 */
export const TOURIST_REGION_LINES: Record<TouristLineRegion, TouristLine[]> = {
  foundation: [
    {
      ja: '石畳の道を歩くと、歴史を感じますね。',
      zh: '走在石板路上，能感受到歷史呢。',
      en: 'Walking on these stone-paved lanes feels like stepping into history.',
    },
    {
      ja: 'この景色、写真に残したいな。',
      zh: '真想把這景色拍下來。',
      en: 'I want to capture this view in a photo.',
    },
  ],
  semantic: [
    {
      ja: '海風が気持ちいい！ゆっくりしていこう。',
      zh: '海風好舒服！慢慢逛吧。',
      en: 'The sea breeze feels great. Let us take our time.',
    },
    {
      ja: 'この辺り、散歩にぴったりだね。',
      zh: '這一帶很適合散步呢。',
      en: 'This area is perfect for a stroll.',
    },
  ],
  culture: [
    {
      ja: '日本の文化に触れると、発見がいっぱいですね。',
      zh: '接觸日本文化，總是有很多新發現呢。',
      en: 'There is so much to discover when you experience Japanese culture.',
    },
    {
      ja: '伝統の技って、本当にすごいですね。',
      zh: '傳統技藝真的很厲害呢。',
      en: 'Traditional craftsmanship is truly amazing.',
    },
  ],
  secret: [
    {
      ja: 'ここはちょっと秘密の場所みたいで、わくわくするね。',
      zh: '這裡有點像秘密景點，讓人好興奮呢。',
      en: 'This place feels like a secret spot. How exciting!',
    },
    {
      ja: 'のんびりした時間が流れていますね。',
      zh: '這裡的時間流動得好悠閒呢。',
      en: 'Time seems to slow down here.',
    },
  ],
};

/**
 * 島嶼專屬池：優先於區域池與通用池。
 * 富士山台詞只允許出現在 `n1-challenge-island`。
 */
export const TOURIST_ISLAND_LINES: Record<string, TouristLine[]> = {
  'n1-challenge-island': [
    {
      ja: '富士山がすごく綺麗！',
      zh: '富士山真的好美！',
      en: 'Mount Fuji looks absolutely beautiful!',
    },
    {
      ja: '富士山の頂上は、雲の上みたいだね。',
      zh: '富士山山頂就像在雲端一樣呢。',
      en: 'The summit of Mount Fuji feels like it is above the clouds.',
    },
    {
      ja: '雪をかぶった富士山、絵はがきみたい！',
      zh: '覆蓋白雪的富士山，就像明信片一樣！',
      en: 'Snow-capped Mount Fuji looks just like a postcard!',
    },
    {
      ja: '富士山に登ったら、御来光が見られるかな？',
      zh: '爬上富士山的話，能看到御來光嗎？',
      en: 'If I climb Mount Fuji, will I get to see the sunrise?',
    },
    {
      ja: '富士山の麓は空気が澄んでいて気持ちいいね。',
      zh: '富士山山腳下空氣清新，很舒服呢。',
      en: 'The air at the foot of Mount Fuji is clear and refreshing.',
    },
  ],
  'okinawa-island': [
    {
      ja: 'めんそーれ！沖縄へようこそ！',
      zh: 'めんそーれ！歡迎來到沖繩！',
      en: 'Menso-re! Welcome to Okinawa!',
    },
    {
      ja: '海がきれい！ここで泳ぎたいな〜',
      zh: '海好漂亮！好想在這裡游泳～',
      en: 'The sea is gorgeous! I want to swim here!',
    },
    {
      ja: '首里城は、琉球王国の歴史が感じられるね。',
      zh: '首里城讓人感受到琉球王國的歷史呢。',
      en: 'Shuri Castle really brings the Ryukyu Kingdom history to life.',
    },
    {
      ja: 'ゴーヤーチャンプルー、食べてみた？',
      zh: '你吃過苦瓜炒豆腐了嗎？',
      en: 'Have you tried goya champuru yet?',
    },
    {
      ja: '三線の音って、心が落ち着くね。',
      zh: '三線的聲音讓人心情平靜呢。',
      en: 'The sound of the sanshin is so soothing.',
    },
    {
      ja: '海風が気持ちいい！ゆっくりしていこう。',
      zh: '海風好舒服！慢慢逛吧。',
      en: 'The sea breeze feels wonderful. Let us take it slow.',
    },
    {
      ja: '星の砂、見つけられるといいね。',
      zh: '希望能找到星砂呢。',
      en: 'I hope we can find some star sand.',
    },
    {
      ja: 'サーターアンダーギー、揚げたては最高！',
      zh: '現炸的沖繩甜甜圈最棒了！',
      en: 'Freshly fried sata andagi is the best!',
    },
    {
      ja: '首里城の赤いお城、迫力があったよ。',
      zh: '首里城的紅色城堡很有氣勢呢。',
      en: 'The red walls of Shuri Castle were so impressive.',
    },
    {
      ja: '海の青が本当にきれいだね。',
      zh: '海的藍色真的好美呢。',
      en: 'The blue of the ocean is truly beautiful.',
    },
  ],
};

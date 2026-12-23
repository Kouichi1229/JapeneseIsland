/**
 * 結緣神社的「戀愛御神籤」資料（純資料層）。
 *
 * 同一天抽到的籤詩、幸運色與穿搭建議固定不變（以日期雜湊決定），
 * 讓玩家能安心離線後再回來看；籤詩皆為本站原創，不宣稱真實運勢。
 */

export type LoveFortuneId = 'daikichi' | 'nakakichi' | 'shokichi' | 'kichi' | 'suekichi';

export type LoveFortune = {
  id: LoveFortuneId;
  labelJa: string;
  labelZh: string;
  labelEn: string;
  weight: number;
  color: string;
  messageJa: string;
  messageZh: string;
  messageEn: string;
  outfitJa: string;
  outfitZh: string;
  outfitEn: string;
};

export const LOVE_FORTUNES: LoveFortune[] = [
  {
    id: 'daikichi',
    labelJa: '大吉',
    labelZh: '大吉',
    labelEn: 'Great Blessing',
    weight: 18,
    color: '#c8464f',
    messageJa: '心の扉が開く日。素直な一言が、いちばん遠くまで届きます。',
    messageZh: '心門大開的一天，一句坦率的話能傳得最遠。',
    messageEn: 'A day when your heart opens. One honest sentence travels the farthest.',
    outfitJa: '今日の幸運色を主役に、生成りの帯で明るくまとめて。',
    outfitZh: '以今日幸運色為主色，搭配米白腰帶，讓整體像春日一樣明亮。',
    outfitEn: 'Make today’s lucky colour the star and tie it with a cream sash for a bright spring look.',
  },
  {
    id: 'nakakichi',
    labelJa: '中吉',
    labelZh: '中吉',
    labelEn: 'Good Blessing',
    weight: 22,
    color: '#e08a9b',
    messageJa: '小さな勇気が実を結ぶ日。まずは笑顔で挨拶から。',
    messageZh: '小小的勇氣會結果，先從一個笑容和招呼開始。',
    messageEn: 'Small courage bears fruit today. Start with a smile and a greeting.',
    outfitJa: '幸運色の小物を一つだけ足してみて。控えめでも印象に残るよ。',
    outfitZh: '在穿搭裡加一件幸運色小物，低調又討喜。',
    outfitEn: 'Add a single accessory in today’s lucky colour for a subtle, likable touch.',
  },
  {
    id: 'shokichi',
    labelJa: '小吉',
    labelZh: '小吉',
    labelEn: 'Small Blessing',
    weight: 24,
    color: '#8aa860',
    messageJa: 'ゆっくり進むほど、縁は長く続きます。焦らずに。',
    messageZh: '慢慢走，緣分反而更長；今天不必著急。',
    messageEn: 'The slower you go, the longer the bond lasts. No need to rush today.',
    outfitJa: '幸運色のストールで、気持ちを落ち着けて。',
    outfitZh: '披上幸運色圍巾，讓心情像茶香一樣沉穩。',
    outfitEn: 'A stole in today’s lucky colour keeps your mood as calm as fresh tea.',
  },
  {
    id: 'kichi',
    labelJa: '吉',
    labelZh: '吉',
    labelEn: 'Blessing',
    weight: 22,
    color: '#d9a066',
    messageJa: 'いつもの道に、新しい出会いが隠れています。顔を上げて。',
    messageZh: '熟悉的路上藏著新的相遇，記得抬起頭。',
    messageEn: 'A new encounter hides on a familiar path. Keep your chin up.',
    outfitJa: '幸運色のコートで、やわらかい印象に。',
    outfitZh: '幸運色外套能讓整體印象更柔和，適合今天主動搭話。',
    outfitEn: 'A coat in today’s lucky colour softens your impression and makes starting a chat easier.',
  },
  {
    id: 'suekichi',
    labelJa: '末吉',
    labelZh: '末吉',
    labelEn: 'Blessing to Come',
    weight: 14,
    color: '#6f84b8',
    messageJa: '今は準備の時。言葉を磨けば、後から芽が出ます。',
    messageZh: '現在是準備期；把話語磨好，之後自然會發芽。',
    messageEn: 'This is preparation time. Polish your words, and they will sprout later.',
    outfitJa: '幸運色の小物で、落ち着いた雰囲気に。ゆっくりで大丈夫。',
    outfitZh: '用幸運色的小配件營造沉穩氣質，慢慢來也很美。',
    outfitEn: 'Accessories in today’s lucky colour give a composed look; slow and steady is lovely too.',
  },
];

export const LOVE_FORTUNE_BY_ID = new Map<string, LoveFortune>(
  LOVE_FORTUNES.map((fortune) => [fortune.id, fortune]),
);

export function isLoveFortuneId(value: unknown): value is LoveFortuneId {
  return typeof value === 'string' && LOVE_FORTUNE_BY_ID.has(value);
}

export type LoveLuckyColor = {
  id: string;
  hex: string;
  nameJa: string;
  nameZh: string;
  nameEn: string;
};

export const LOVE_LUCKY_COLORS: LoveLuckyColor[] = [
  { id: 'sakura', hex: '#f2a9bd', nameJa: '桜色', nameZh: '櫻花粉', nameEn: 'Sakura pink' },
  { id: 'matcha', hex: '#8aa860', nameJa: '抹茶色', nameZh: '抹茶綠', nameEn: 'Matcha green' },
  { id: 'milk-tea', hex: '#c9a27e', nameJa: 'ミルクティー色', nameZh: '奶茶米', nameEn: 'Milk-tea beige' },
  { id: 'sunset', hex: '#e08a5f', nameJa: '夕焼け色', nameZh: '夕陽橘', nameEn: 'Sunset orange' },
  { id: 'night-sea', hex: '#3f5a91', nameJa: '夜海色', nameZh: '夜海藍', nameEn: 'Night-sea blue' },
  { id: 'pearl', hex: '#f6f1e4', nameJa: '真珠色', nameZh: '珍珠白', nameEn: 'Pearl white' },
];

/** 以本地日期字串產生穩定雜湊，確保同一天抽到同一支籤。 */
export function hashLoveDate(date: string): number {
  let hash = 2166136261;
  for (let index = 0; index < date.length; index += 1) {
    hash ^= date.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

export function drawLoveFortuneForDate(date: string): LoveFortune {
  const total = LOVE_FORTUNES.reduce((sum, fortune) => sum + fortune.weight, 0);
  let ticket = hashLoveDate(date) % total;
  for (const fortune of LOVE_FORTUNES) {
    if (ticket < fortune.weight) return fortune;
    ticket -= fortune.weight;
  }
  return LOVE_FORTUNES[LOVE_FORTUNES.length - 1];
}

export function loveLuckyColorForDate(date: string): LoveLuckyColor {
  return LOVE_LUCKY_COLORS[hashLoveDate(`color:${date}`) % LOVE_LUCKY_COLORS.length];
}

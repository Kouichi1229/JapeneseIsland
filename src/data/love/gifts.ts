/**
 * 戀愛心動島的伴手禮系統資料（純資料層）。
 *
 * 送禮清單直接連動玩家已解鎖的日本特產：既有 14 座島嶼的伴手禮（`jli-progress`）
 * 與沖繩旅行島的紀念品（`jli-okinawa`）。每位 NPC 有偏好的縣市／特產關鍵字，
 * 送出偏好特產會觸發額外加成與臉紅感謝台詞。
 */
import { islandShops } from '../islandShops';
import { OKINAWA_PASSPORT_CARDS, OKINAWA_SOUVENIRS } from '../okinawa';
import {
  LOVE_GIFT_BONUS,
  LOVE_GIFT_DEFAULT_BONUS,
  type LoveNpcId,
} from '../../features/love/types';

export type LoveGiftSource = 'shop' | 'okinawa';

export type LoveGift = {
  id: string;
  nameJa: string;
  nameZh: string;
  nameEn: string;
  kana: string;
  prefecture: string;
  prefectureEn: string;
  emoji: string;
  source: LoveGiftSource;
};

export type LoveGiftPreference = {
  keywords: string[];
  reply: { ja: string; zh: string; en: string };
};

export const LOVE_GIFT_PREFERENCES: Record<LoveNpcId, LoveGiftPreference> = {
  haru: {
    keywords: ['靜岡', '抹茶', '乳製品', '霜淇淋', '冰淇淋', '哈密瓜', '牛奶'],
    reply: {
      ja: 'これ、ずっと探してたんだ。……ありがとう。君と食べると、きっと倍おいしいね。',
      zh: '這個我找了好久。……謝謝你。和你一起吃，一定會加倍好吃。',
      en: 'I have been looking for this. …Thank you. Sharing it with you will make it twice as good.',
    },
  },
  momo: {
    keywords: ['草莓', '甜點', '和菓子', '銅鑼燒', '羊羹', '布丁', '糰子', '仙貝', '霜淇淋', '冰淇淋', '天婦羅'],
    reply: {
      ja: 'わあっ、甘いものだ！……えへへ、わたしのこと、ちゃんと分かってくれてるんだね。',
      zh: '哇，是甜點！……嘿嘿，你真的很懂我呢。',
      en: 'Whoa, sweets! …Hehe, you really do understand me.',
    },
  },
  ren: {
    keywords: ['大阪', '工藝', '模型', '大飯勺', '水晶球', '煎餅', '丼', '烤', '玻璃'],
    reply: {
      ja: 'いい趣味してるね。……この旅の記念に、僕の工房にも飾らせて。',
      zh: '你眼光真好。……讓我把它也擺在工坊裡，當作這趟旅行的紀念。',
      en: 'You have good taste. …Let me display this in my workshop as a memory of this trip.',
    },
  },
  kotoha: {
    keywords: ['宇治', '抹茶', '御守', '金箔', '茶'],
    reply: {
      ja: '神様より先に、わたしが嬉しくなってしまいました。……大切に、お供えしますね。',
      zh: '在神明之前，我先開心得不得了了。……我會好好供奉的。',
      en: 'I am happier than the gods are. …I will offer it with care.',
    },
  },
  shion: {
    keywords: ['京都', '和菓子', '咖啡', '珈琲', '羊羹', '布丁', '茶', '糰子'],
    reply: {
      ja: 'この香り、今宵のお茶席にぴったりですね。……あなたの選び方、好きです。',
      zh: '這個香氣，正好適合今晚的茶席。……我喜歡你的挑選眼光。',
      en: 'This aroma suits tonight’s tea seat perfectly. …I like the way you choose things.',
    },
  },
  reina: {
    keywords: ['沖繩', '飲品', '徽章', '冰淇淋', '霜淇淋', '三線', '黑糖', '天婦羅', '模型'],
    reply: {
      ja: 'やった、沖縄のやつだ！ステージの楽屋に飾るね。……ほんと、気が利くんだから。',
      zh: '太棒了，是沖繩的東西！我要擺在舞台休息室。……你真的很貼心。',
      en: 'Yes, something from Okinawa! I will put it in the stage dressing room. …You are so thoughtful.',
    },
  },
};

const PREFECTURE_EN: Record<string, string> = {
  '京都府・伏見': 'Kyoto · Fushimi',
  '廣島縣・宮島': 'Hiroshima · Miyajima',
  '兵庫縣・姬路': 'Hyogo · Himeji',
  '北海道・富良野': 'Hokkaido · Furano',
  '福井縣・勝山': 'Fukui · Katsuyama',
  '奈良縣・奈良市': 'Nara · Nara City',
  '埼玉縣・川越': 'Saitama · Kawagoe',
  '岐阜縣・白川鄉': 'Gifu · Shirakawa-go',
  '東京都・台場': 'Tokyo · Odaiba',
  '富山縣・立山黑部': 'Toyama · Tateyama Kurobe',
  '大分縣・別府': 'Oita · Beppu',
  '神奈川縣・箱根': 'Kanagawa · Hakone',
  '石川縣・金澤': 'Ishikawa · Kanazawa',
  '靜岡縣・富士山': 'Shizuoka · Mount Fuji',
  '沖繩縣・那霸': 'Okinawa · Naha',
};

function prefectureEn(prefecture: string): string {
  return PREFECTURE_EN[prefecture] ?? prefecture;
}

/**
 * 依已解鎖的伴手禮組出送禮清單；順序固定（既有島嶼 → 沖繩），方便測試。
 * 傳入的 ID 不在收藏內時直接忽略。
 */
export function buildLoveGiftList(
  purchasedSouvenirIds: readonly string[],
  okinawaSouvenirIds: readonly string[] = [],
): LoveGift[] {
  const owned = new Set(purchasedSouvenirIds);
  const gifts: LoveGift[] = [];
  for (const shop of islandShops) {
    if (!owned.has(shop.souvenir.id)) continue;
    gifts.push({
      id: shop.souvenir.id,
      nameJa: shop.souvenir.name,
      nameZh: shop.souvenir.chineseName,
      nameEn: shop.souvenir.name,
      kana: shop.souvenir.kana,
      prefecture: shop.prefecture,
      prefectureEn: prefectureEn(shop.prefecture),
      emoji: shop.souvenir.emoji,
      source: 'shop',
    });
  }

  const okinawaOwned = new Set(okinawaSouvenirIds);
  for (const souvenir of OKINAWA_SOUVENIRS) {
    if (!okinawaOwned.has(souvenir.id)) continue;
    gifts.push({
      id: souvenir.id,
      nameJa: souvenir.nameJa,
      nameZh: souvenir.nameZh,
      nameEn: souvenir.nameEn,
      kana: souvenir.kana,
      prefecture: '沖繩縣・那霸',
      prefectureEn: prefectureEn('沖繩縣・那霸'),
      emoji: '🏝️',
      source: 'okinawa',
    });
  }
  for (const card of OKINAWA_PASSPORT_CARDS) {
    if (!okinawaOwned.has(card.id)) continue;
    gifts.push({
      id: card.id,
      nameJa: card.nameJa,
      nameZh: card.nameZh,
      nameEn: card.nameEn,
      kana: card.kana,
      prefecture: '沖繩縣・那霸',
      prefectureEn: prefectureEn('沖繩縣・那霸'),
      emoji: '🎴',
      source: 'okinawa',
    });
  }
  return gifts;
}

export function isLoveGiftPreferred(npcId: LoveNpcId, gift: LoveGift): boolean {
  const preference = LOVE_GIFT_PREFERENCES[npcId];
  if (!preference) return false;
  const haystack = `${gift.id} ${gift.nameJa} ${gift.nameZh} ${gift.prefecture}`.toLowerCase();
  return preference.keywords.some((keyword) => haystack.includes(keyword.toLowerCase()));
}

export function loveGiftAffection(npcId: LoveNpcId, gift: LoveGift): number {
  return isLoveGiftPreferred(npcId, gift) ? LOVE_GIFT_BONUS : LOVE_GIFT_DEFAULT_BONUS;
}

export function loveGiftReply(npcId: LoveNpcId): { ja: string; zh: string; en: string } {
  return LOVE_GIFT_PREFERENCES[npcId].reply;
}

/** 非偏好特產的通用感謝台詞。 */
export const LOVE_GIFT_PLAIN_REPLY = {
  ja: 'ありがとう。旅の思い出、ちゃんと受け取りました。',
  zh: '謝謝你。這份旅行的回憶，我確實收到了。',
  en: 'Thank you. I have truly received a memory from your travels.',
};

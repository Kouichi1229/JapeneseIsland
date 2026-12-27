/**
 * 瀬長島「かき氷・冷たいジュース」攤位的六種沖繩特色口味（純資料層）。
 *
 * 售價、日文／繁體中文名稱、風味短評與 3D 冰山色票都集中在這裡，
 * 購買規則在 `features/okinawa/engine/shavedIcePurchase.ts` 以純函式驗證。
 * 本檔禁止引入 React／Three.js／瀏覽器 API。
 */

export type OkinawaShavedIceFlavorId =
  | 'kokutou-kinako'
  | 'mango-passion'
  | 'churaumi-soda'
  | 'shikwasa'
  | 'beniimo-gelato'
  | 'goya-special';

/** 刨冰杯（かき氷）或義式冰淇淋甜筒（ジェラート）。 */
export type OkinawaShavedIceKind = 'bowl' | 'cone';

export interface OkinawaShavedIceFlavor {
  id: OkinawaShavedIceFlavorId;
  nameJa: string;
  nameZh: string;
  nameEn: string;
  /** 風味短評（菜單卡片用）。 */
  noteZh: string;
  noteEn: string;
  /** 旅行金幣售價；購買時嚴格扣款，不足額直接拒絕。 */
  price: number;
  kind: OkinawaShavedIceKind;
  /** 冰山主體、淋醬與裝飾（小湯匙／小紙傘／果片）色票。 */
  iceColor: string;
  syrupColor: string;
  garnishColor: string;
  /** 限定口味的「勇者嘗鮮推薦！」徽章。 */
  badgeZh?: string;
  badgeEn?: string;
  /** 首次購買時解鎖隱藏成就（苦瓜鳳梨特調限定）。 */
  unlockAchievement?: boolean;
}

/** 六種口味：售價 15～25 金幣，第 6 種為隱藏成就限定特調。 */
export const OKINAWA_SHAVED_ICE_FLAVORS: readonly OkinawaShavedIceFlavor[] = [
  {
    id: 'kokutou-kinako',
    nameJa: '沖縄黒糖きなこかき氷',
    nameZh: '沖繩黑糖黃豆粉刨冰',
    nameEn: 'Okinawa Brown Sugar Kinako Shaved Ice',
    noteZh: '沖繩黑糖蜜淋上香濃黃豆粉，甜香溫潤、像海風裡的暖陽。',
    noteEn: 'Okinawan brown-sugar syrup over roasted soybean powder: mellow, warm and sweet.',
    price: 15,
    kind: 'bowl',
    iceColor: '#e7d3ae',
    syrupColor: '#6b4226',
    garnishColor: '#f4e3c1',
  },
  {
    id: 'mango-passion',
    nameJa: 'マンゴーパッションかき氷',
    nameZh: '芒果百香果刨冰',
    nameEn: 'Mango Passion Fruit Shaved Ice',
    noteZh: '完熟芒果與百香果酸香交疊，一口就是南國盛夏。',
    noteEn: 'Ripe mango layered with tart passion fruit: a bite of tropical midsummer.',
    price: 18,
    kind: 'bowl',
    iceColor: '#ffd072',
    syrupColor: '#ef8a45',
    garnishColor: '#e7b300',
  },
  {
    id: 'churaumi-soda',
    nameJa: '美ら海塩ソーダかき氷',
    nameZh: '藍海鹽蘇打刨冰',
    nameEn: 'Churaumi Sea-Salt Soda Shaved Ice',
    noteZh: '蔚藍蘇打沁著一點海鹽，像把瀬長島的海一口喝下。',
    noteEn: 'Azure soda with a hint of sea salt: the Senagajima ocean in one spoonful.',
    price: 18,
    kind: 'bowl',
    iceColor: '#a8dcf1',
    syrupColor: '#2f8fd0',
    garnishColor: '#fdfaf1',
  },
  {
    id: 'shikwasa',
    nameJa: 'シークヮーサーかき氷',
    nameZh: '沖繩香檬翠綠刨冰',
    nameEn: 'Shikwasa Citrus Shaved Ice',
    noteZh: '沖繩香檬的清爽酸香，酸甜回甘、最適合烈日午後。',
    noteEn: 'Refreshing shikwasa citrus: tart, sweet and perfect for a blazing afternoon.',
    price: 18,
    kind: 'bowl',
    iceColor: '#d5eaa2',
    syrupColor: '#6faa2e',
    garnishColor: '#fdfaf1',
  },
  {
    id: 'beniimo-gelato',
    nameJa: '紅芋ジェラート',
    nameZh: '紅芋義式冰淇淋',
    nameEn: 'Beni-imo Purple Sweet Potato Gelato',
    noteZh: '紫心地瓜打成的濃郁冰淇淋，綿密香甜、拍照也好看。',
    noteEn: 'Creamy gelato made from purple beni-imo: rich, smooth and photogenic.',
    price: 20,
    kind: 'cone',
    iceColor: '#bd93cc',
    syrupColor: '#8e3f7a',
    garnishColor: '#f4e3c1',
  },
  {
    id: 'goya-special',
    nameJa: 'ゴーヤーパインスペシャル',
    nameZh: '【限定特調】苦瓜鳳梨特調',
    nameEn: 'Goya Pineapple Special',
    noteZh: '沖繩苦瓜與甜鳳梨的特調組合，微苦回甘、勇者才懂的滋味。',
    noteEn: 'Bitter goya blended with sweet pineapple: a slightly bitter, brave summertime sip.',
    price: 25,
    kind: 'bowl',
    iceColor: '#c7e29a',
    syrupColor: '#d9b33a',
    garnishColor: '#f0c75e',
    badgeZh: '勇者嘗鮮推薦！',
    badgeEn: 'For brave tasters!',
    unlockAchievement: true,
  },
];

export const OKINAWA_SHAVED_ICE_FLAVOR_IDS: readonly OkinawaShavedIceFlavorId[] =
  OKINAWA_SHAVED_ICE_FLAVORS.map((flavor) => flavor.id);

const FLAVOR_BY_ID = new Map<string, OkinawaShavedIceFlavor>(
  OKINAWA_SHAVED_ICE_FLAVORS.map((flavor) => [flavor.id, flavor]),
);

export function isOkinawaShavedIceFlavorId(value: unknown): value is OkinawaShavedIceFlavorId {
  return typeof value === 'string' && FLAVOR_BY_ID.has(value);
}

export function findOkinawaShavedIceFlavor(flavorId: string | null | undefined): OkinawaShavedIceFlavor | null {
  if (!flavorId) return null;
  return FLAVOR_BY_ID.get(flavorId) ?? null;
}

/** 隱藏成就「沖繩味覺冒險家」：首次購買苦瓜鳳梨特調時解鎖。 */
export const OKINAWA_GOYA_ACHIEVEMENT_ID = 'goya-challenger' as const;

export interface OkinawaShavedIceAchievement {
  id: typeof OKINAWA_GOYA_ACHIEVEMENT_ID;
  nameJa: string;
  nameZh: string;
  nameEn: string;
  descriptionZh: string;
  descriptionEn: string;
}

export const OKINAWA_GOYA_ACHIEVEMENT: OkinawaShavedIceAchievement = {
  id: OKINAWA_GOYA_ACHIEVEMENT_ID,
  nameJa: 'ゴーヤーチャレンジャー',
  nameZh: '沖繩味覺冒險家',
  nameEn: 'Okinawa Taste Adventurer',
  descriptionZh: '連沖繩苦瓜都敢放進冰飲裡品嘗！這份好奇心與勇氣，值得一座海島味覺冒險家徽章。',
  descriptionEn: 'You dared to put Okinawan bitter melon into an icy drink! This curiosity and courage deserve an island taste-adventurer badge.',
};

/** 金幣不足時顯示的親切提示（不提供任何免費優待）。 */
export const OKINAWA_SHAVED_ICE_INSUFFICIENT_NOTICE_ZH =
  '旅行金幣不足！快前往單字冒險島、戀愛心動島或每日簽到學習日文賺取金幣再來品嘗吧！';
export const OKINAWA_SHAVED_ICE_INSUFFICIENT_NOTICE_EN =
  'Not enough travel coins yet! Visit the Vocabulary Adventure Island, Love Island or the daily check-in to earn coins, then come back for a treat.';

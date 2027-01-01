/**
 * 「四大古剎圖鑑」與五款原創御朱印的純資料（施工單 3/3）。
 *
 * 四座古剎沿用全站合規紅線：以日本知名古寺意象致敬的原創名稱，
 * 不是任何寺院的官方授權商品；第五款「除夜百八鐘・心願成就」是完成
 * 弁天山鐘樓 108 除夜鐘後的特別紀念印。
 *
 * 御朱印視覺 100% 對齊 `specs/temple-goshuin-design.md` 的 SVG 路徑與配色，
 * 實際繪製在 `src/components/culture/templeGoshuin/`；本檔只放資料，
 * 不得引入 React、Three.js 或瀏覽器 API。
 */
import type { GoshuinSvgStyle } from '../../features/culture/types';

export type TempleGoshuinId =
  | 'asakusa-kinryu'
  | 'kyoto-otowa'
  | 'nara-daibutsu'
  | 'kamakura-hase'
  | 'joya-108-bell';

export interface TempleGoshuinItem {
  id: TempleGoshuinId;
  /** 古剎名（日文漢字，沿用設計稿的寫法）。 */
  nameJa: string;
  reading: string;
  nameZh: string;
  nameEn: string;
  locationJa: string;
  locationZh: string;
  locationEn: string;
  /** 圖鑑卡片的一行看點。 */
  landmarkZh: string;
  landmarkEn: string;
  /** 圖鑑詳情的文化小知識。 */
  triviaZh: string;
  triviaEn: string;
  /** 御朱印名稱（印面中央的直書四字）。 */
  sealZh: string;
  sealEn: string;
  /** 特別紀念印（不在四大古剎的 4 座名額內）。 */
  special: boolean;
  /** 通用御朱印繪製器（護照縮圖備援）用的樣式摘要。 */
  goshuinStyle: GoshuinSvgStyle;
}

const KINRYU: TempleGoshuinItem = {
  id: 'asakusa-kinryu',
  nameJa: '浅草・金龍古寺',
  reading: 'あさくさ・きんりゅうこじ',
  nameZh: '淺草・金龍古寺',
  nameEn: 'Asakusa Kinryu Temple',
  locationJa: '東京都台東区',
  locationZh: '東京・台東區',
  locationEn: 'Taito, Tokyo',
  landmarkZh: '風雷山門與 108 除夜鐘',
  landmarkEn: 'The Furai gate and the 108 New Year bells',
  triviaZh: '朱紅山門下懸掛巨型燈籠，跨過門檻（敷居）時要輕輕一禮；除夕夜的 108 下鐘聲把煩惱一一送走。',
  triviaEn: 'A giant lantern hangs beneath the vermilion gate. Bow slightly as you step over the threshold, and on New Year\'s Eve 108 bell strokes carry the year\'s worries away.',
  sealZh: '金龍古寺',
  sealEn: 'Kinryu Temple',
  special: false,
  goshuinStyle: {
    stampShape: 'crest',
    primaryColor: '#B83228',
    secondaryColor: '#1F1916',
    calligraphyText: '金龍古寺',
    sealText: '納経',
    motif: '朱紅蓮花輪印與金龍山方印',
  },
};

const OTOWA: TempleGoshuinItem = {
  id: 'kyoto-otowa',
  nameJa: '京都・音羽古寺',
  reading: 'きょうと・おとわこじ',
  nameZh: '京都・音羽古寺',
  nameEn: 'Kyoto Otowa Temple',
  locationJa: '京都府京都市',
  locationZh: '京都・京都市',
  locationEn: 'Kyoto City, Kyoto',
  landmarkZh: '懸空木舞台與音羽三泉',
  landmarkEn: 'The suspended wooden stage and the Otowa springs',
  triviaZh: '本堂前的木舞台以「懸造」工法架在山崖上，舞台下方就是音羽三泉，據說三道泉水各有不同功德。',
  triviaEn: 'The main hall stage is built out over the cliff in the kake-zukuri style, with the three Otowa springs flowing below, each said to grant a different blessing.',
  sealZh: '音羽古寺',
  sealEn: 'Otowa Temple',
  special: false,
  goshuinStyle: {
    stampShape: 'wave',
    primaryColor: '#B83228',
    secondaryColor: '#1F1916',
    calligraphyText: '音羽古寺',
    sealText: '慈悲',
    motif: '朱紅三重波紋印與音羽山方印',
  },
};

const DAIBUTSU: TempleGoshuinItem = {
  id: 'nara-daibutsu',
  nameJa: '奈良・大佛古寺',
  reading: 'なら・だいぶつこじ',
  nameZh: '奈良・大佛古寺',
  nameEn: 'Nara Daibutsu Temple',
  locationJa: '奈良県奈良市',
  locationZh: '奈良・奈良市',
  locationEn: 'Nara City, Nara',
  landmarkZh: '南大門與盧舍那大佛殿',
  landmarkEn: 'The south gate and the great Buddha hall',
  triviaZh: '南大門的仁王像鎮守入口，走進大佛殿就會遇見巨大的盧舍那佛像；殿內木柱的洞據說能帶來平安。',
  triviaEn: 'Guardian statues watch over the south gate, and the vast hall beyond holds a monumental Buddha. Passing through the pillar opening inside is said to bring good fortune.',
  sealZh: '大佛古寺',
  sealEn: 'Daibutsu Temple',
  special: false,
  goshuinStyle: {
    stampShape: 'square',
    primaryColor: '#B83228',
    secondaryColor: '#1F1916',
    calligraphyText: '大佛古寺',
    sealText: '蓮華',
    motif: '朱紅八瓣蓮華寶印與南都大方印',
  },
};

const HASE: TempleGoshuinItem = {
  id: 'kamakura-hase',
  nameJa: '鎌倉・長谷古寺',
  reading: 'かまくら・はせこじ',
  nameZh: '鎌倉・長谷古寺',
  nameEn: 'Kamakura Hase Temple',
  locationJa: '神奈川県鎌倉市',
  locationZh: '鎌倉・鎌倉市',
  locationEn: 'Kamakura City, Kanagawa',
  landmarkZh: '露天青銅大佛與紫陽花參道',
  landmarkEn: 'The open-air bronze Buddha and the hydrangea path',
  triviaZh: '露天青銅大佛坐在戶外，六月紫陽花沿參道盛開；長谷觀音的十一面觀音立像也是著名的參拜對象。',
  triviaEn: 'The open-air bronze Buddha sits under the sky, and hydrangeas line the path every June. The eleven-faced Kannon statue inside is equally beloved.',
  sealZh: '長谷古寺',
  sealEn: 'Hase Temple',
  special: false,
  goshuinStyle: {
    stampShape: 'circle',
    primaryColor: '#B83228',
    secondaryColor: '#1F1916',
    calligraphyText: '長谷古寺',
    sealText: '佛光',
    motif: '朱紅雙圓佛光印與海光山方印',
  },
};

const JOYA: TempleGoshuinItem = {
  id: 'joya-108-bell',
  nameJa: '除夜百八鐘・心願成就',
  reading: 'じょやひゃくはちかね',
  nameZh: '除夜百八鐘・心願成就',
  nameEn: 'Joya 108 Bells — Wishes Fulfilled',
  locationJa: '弁天山鐘楼',
  locationZh: '弁天山鐘樓・特別紀念印',
  locationEn: 'Benzaiten Bell Tower special seal',
  landmarkZh: '完成 108 除夜鐘後解鎖的特別紀念印',
  landmarkEn: 'Unlocked after you finish all 108 New Year bell strokes',
  triviaZh: '除夜鐘敲滿 108 下，象徵一百零八煩惱盡淨；這枚紀念印只在鐘樓特別頒授。',
  triviaEn: 'Ringing all 108 New Year bells purifies the 108 worldly worries, and this commemorative seal is issued only at the bell tower.',
  sealZh: '心願成就',
  sealEn: 'Wishes fulfilled',
  special: true,
  goshuinStyle: {
    stampShape: 'circle',
    primaryColor: '#B83228',
    secondaryColor: '#C88A3B',
    calligraphyText: '心願成就',
    sealText: '百八',
    motif: '朱紅梵鐘輪廓印與除夜鐘方印',
  },
};

/** 四大古剎圖鑑（不含特別紀念印）。 */
export const TEMPLE_SHRINE_GOSHUIN: readonly TempleGoshuinItem[] = [KINRYU, OTOWA, DAIBUTSU, HASE];

/** 完成 108 除夜鐘後的特別紀念印。 */
export const TEMPLE_JOYA_GOSHUIN: TempleGoshuinItem = JOYA;

/** 圖鑑與護照使用的完整五款御朱印（四大古剎 + 除夜百八鐘）。 */
export const TEMPLE_GOSHUIN_ITEMS: readonly TempleGoshuinItem[] = [...TEMPLE_SHRINE_GOSHUIN, JOYA];

export const TEMPLE_GOSHUIN_IDS: readonly TempleGoshuinId[] = TEMPLE_GOSHUIN_ITEMS.map((item) => item.id);

const TEMPLE_GOSHUIN_MAP: Record<string, TempleGoshuinItem> = Object.fromEntries(
  TEMPLE_GOSHUIN_ITEMS.map((item) => [item.id, item]),
);

export function isTempleGoshuinId(value: unknown): value is TempleGoshuinId {
  return typeof value === 'string' && value in TEMPLE_GOSHUIN_MAP;
}

/** 依 ID 取御朱印資料；未知 ID 回傳 undefined（呼叫端不得自行猜測）。 */
export function templeGoshuinItem(id: string): TempleGoshuinItem | undefined {
  return TEMPLE_GOSHUIN_MAP[id];
}

/** 預設參拜目標：淺草・金龍古寺。 */
export const DEFAULT_TEMPLE_GOSHUIN_ID: TempleGoshuinId = 'asakusa-kinryu';

/** 四座古剎的免責聲明（圖鑑與領印彈窗共用）。 */
export const TEMPLE_GOSHUIN_DISCLAIMER = {
  zh: '本島為日語文化學習原創示意，非寺院官方授權商品。',
  en: 'These temples are original creations for Japanese-language learning, not officially licensed temple products.',
} as const;

/** 古剎御朱印的旅行金幣獎勵（沿用既有 jli-progress 金幣）。 */
export const TEMPLE_GOSHUIN_SEAL_COINS = 60;

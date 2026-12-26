/**
 * 沖繩旅行島五大觀光區的顯示資料（純資料層）。
 *
 * 座標、地形高度與碰撞都在 `features/okinawa/engine/`；
 * 這裡只放名稱、簡介與色票，不得引入 React、瀏覽器 API 或 Three.js。
 */
export type OkinawaTourZoneId =
  | 'naha-airport'
  | 'kokusai-dori'
  | 'shuri-street'
  | 'senagajima'
  | 'taketomi-beach';

export interface OkinawaTourZoneCopy {
  id: OkinawaTourZoneId;
  nameJa: string;
  nameZh: string;
  nameEn: string;
  /** 導覽雷達的短標籤。 */
  chipJa: string;
  chipZh: string;
  chipEn: string;
  blurbZh: string;
  blurbEn: string;
  accent: string;
}

export const OKINAWA_TOUR_ZONES: OkinawaTourZoneCopy[] = [
  {
    id: 'naha-airport',
    nameJa: '那覇空港＆空港駅',
    nameZh: '南門起點・那霸空港',
    nameEn: 'Naha Airport',
    chipJa: '那覇空港',
    chipZh: '那霸空港',
    chipEn: 'Airport',
    blurbZh: '入出境航廈、成對琉球石獅子門柱與機場單軌高架月台。',
    blurbEn: 'Arrival hall, paired shisa gate pillars and the airport monorail platform.',
    accent: '#2f6fb0',
  },
  {
    id: 'kokusai-dori',
    nameJa: '国際通り＆牧志市場',
    nameZh: '中央大道・國際通',
    nameEn: 'Kokusai-dori',
    chipJa: '国際通り',
    chipZh: '國際通',
    chipEn: 'Kokusai-dori',
    blurbZh: '紅瓦牌樓、沖繩麵屋台、紅型伴手禮店、便利商店與牧志站月台。',
    blurbEn: 'Red-tile arch, Okinawa soba stand, bingata souvenir shop, convenience store and Makishi platform.',
    accent: '#d9532f',
  },
  {
    id: 'shuri-street',
    nameJa: '首里古街＆壺屋陶芸',
    nameZh: '東丘高地・首里古街',
    nameEn: 'Shuri & Tsuboya',
    chipJa: '首里古街',
    chipZh: '首里古街',
    chipEn: 'Shuri',
    blurbZh: '石疊緩坡、赤瓦古民家民宿、壺屋燒展示架與首里站月台。',
    blurbEn: 'Stone-paved slope, red-tile minshuku, yachimun pottery racks and the Shuri platform.',
    accent: '#b3402a',
  },
  {
    id: 'senagajima',
    nameJa: '瀬長島・展望テラス',
    nameZh: '西南海岸・瀨長島露台',
    nameEn: 'Senagajima Terrace',
    chipJa: '瀬長島',
    chipZh: '瀨長島',
    chipEn: 'Senagajima',
    blurbZh: '沿海岸線延伸的純白階梯露台、白色遮陽傘與海景木長椅。',
    blurbEn: 'White stepped terrace along the coast with parasols and ocean-view benches.',
    accent: '#2f9fb5',
  },
  {
    id: 'taketomi-beach',
    nameJa: '竹富島・星砂ビーチ',
    nameZh: '北岬秘境・星砂海灘',
    nameEn: 'Taketomi Star Sand Beach',
    chipJa: '星砂ビーチ',
    chipZh: '星砂海灘',
    chipEn: 'Star Sand',
    blurbZh: '跨海弧形木橋連接的白色細砂海灘、珊瑚石矮牆與水牛車。',
    blurbEn: 'A white-sand islet reached by an arched wooden bridge, with coral walls and a buffalo cart.',
    accent: '#e0a33a',
  },
];

export const OKINAWA_TOUR_ZONE_BY_ID = new Map(OKINAWA_TOUR_ZONES.map((zone) => [zone.id, zone]));

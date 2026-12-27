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
    blurbZh: '筆直商店街大道：雙黃線柏油路、椰子樹人行道、平和通拱廊與七間連棟特色商家。',
    blurbEn: 'A straight shopping avenue with a double-yellow road, palm-lined sidewalks, the Heiwa-dori arcade and seven connected shops.',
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
    blurbZh: '金城町石疊道、朱紅守禮門與奉神門、紅白御庭，以及可走進大廳參觀御差床的首里城正殿。',
    blurbEn: 'Kinjo stone path, vermilion gates, the red-and-white Una courtyard and a Seiden hall you can walk inside.',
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
    blurbZh: '藍白希臘風三層純白露台、海景咖啡座、冰淇淋與塔可飯小店，以及通往星砂海灘的木棧道。',
    blurbEn: 'Three tiers of whitewashed Greek-style terraces with ocean cafes, gelato and taco-rice shops, plus a boardwalk to the star-sand beach.',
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

/**
 * 沖繩旅行島的靜態資料（純資料層）。
 *
 * 只放關卡、範例句與紀念品定義，不含 React、localStorage 或 Three.js。
 * 八關與八樣紀念品都已可遊玩；文法點 ID 對應 `data/grammars/okinawa-island.ts`。
 */

import { OKINAWA_NPC_POSITIONS } from './okinawaRoute';
import { OKINAWA_SOUVENIRS } from './okinawaSouvenirs';

export type OkinawaHandPropId = 'sanshin' | 'blue_seal_icecream' | 'yui_rail' | 'shisa_figurine';
export type OkinawaSvgId = 'customs_stamp' | 'bingata_bookmark' | 'star_sand_bottle' | 'okinawa_postcard' | 'senaga_terrace';
/** 護照紀念卡：不屬於關卡獎勵，全部 8 關通關後自動收錄。 */
export type OkinawaPassportCardId = 'senaga_terrace';
export type OkinawaSouvenirId = OkinawaHandPropId | OkinawaSvgId;
export type OkinawaLevelId = 'customs' | 'yui-rail' | 'minshuku' | 'restaurant' | 'shopping' | 'directions' | 'sightseeing' | 'return';

export type OkinawaSouvenirKind = '3d' | 'svg';

export interface OkinawaExample {
  /** 顯示用日文（含漢字）。 */
  jp: string;
  /** 全平假名讀音，跟讀評分會用到。 */
  kana: string;
  /** 卡拉 OK 模式 A 的漢字(よみ)標記；讓語音辨識回傳漢字時也能換成讀音比對。 */
  furigana: string;
  romaji: string;
  zh: string;
  en: string;
}

export interface OkinawaLevel {
  id: OkinawaLevelId;
  order: number;
  titleJa: string;
  titleZh: string;
  titleEn: string;
  npcNameJa: string;
  npcNameZh: string;
  npcNameEn: string;
  npcRoleZh: string;
  npcRoleEn: string;
  /** 村民靠近時假裝講話的招呼語。 */
  greetingJa: string;
  greetingZh: string;
  greetingEn: string;
  example: OkinawaExample;
  /** VOICEVOX 預先合成的範例音檔（public/audio/okinawa/）。 */
  audioSrc: string;
  /** 通關時點亮的文法圖鑑 ID。 */
  grammarId: string;
  souvenirId: OkinawaSouvenirId;
  /** 村民在場景中的座標（x, z）。 */
  npcPosition: [number, number];
  accent: string;
  /** false 代表關卡尚未施工，只顯示在關卡清單。 */
  implemented: boolean;
}

export interface OkinawaSouvenir {
  id: OkinawaSouvenirId;
  kind: OkinawaSouvenirKind;
  levelId: OkinawaLevelId;
  levelOrder: number;
  nameJa: string;
  nameZh: string;
  nameEn: string;
  kana: string;
  descriptionZh: string;
  descriptionEn: string;
  implemented: boolean;
}

export interface OkinawaPassportCard {
  id: OkinawaPassportCardId;
  nameJa: string;
  nameZh: string;
  nameEn: string;
  kana: string;
  descriptionZh: string;
  descriptionEn: string;
  /** 收錄條件：完成全部 8 關。 */
  requiredLevelCount: number;
}

/** 關卡順序即 PRD 的 8 個旅遊日文場景。 */
export const OKINAWA_LEVELS: OkinawaLevel[] = [
  {
    id: 'customs',
    order: 1,
    titleJa: '税関・入国審査',
    titleZh: '第 1 關・海關入境',
    titleEn: 'Level 1 · Customs',
    npcNameJa: '審査官',
    npcNameZh: '海關審查官',
    npcNameEn: 'Immigration Officer',
    npcRoleZh: '那霸機場入境審查',
    npcRoleEn: 'Naha Airport immigration',
    greetingJa: 'はい、パスポートを 見せてください。',
    greetingZh: '好的，請出示護照。',
    greetingEn: 'All right, please show me your passport.',
    example: {
      jp: '観光で 来ました。',
      kana: 'かんこうで きました。',
      furigana: '観光(かんこう)で 来(き)ました。',
      romaji: 'kankou de kimashita.',
      zh: '我是來觀光的。',
      en: 'I came for sightseeing.',
    },
    audioSrc: '/audio/okinawa/customs.wav',
    grammarId: 'okinawa-1',
    souvenirId: 'customs_stamp',
    npcPosition: OKINAWA_NPC_POSITIONS.customs,
    accent: '#d3381c',
    implemented: true,
  },
  {
    id: 'yui-rail',
    order: 2,
    titleJa: 'ゆいレールで 移動',
    titleZh: '第 2 關・搭ゆいレール',
    titleEn: 'Level 2 · Yui Rail',
    npcNameJa: '駅員さん',
    npcNameZh: '車站站務員',
    npcNameEn: 'Station Attendant',
    npcRoleZh: 'ゆいレール那霸機場站',
    npcRoleEn: 'Yui Rail Naha Airport Station',
    greetingJa: 'ゆいレールは あちらですよ。',
    greetingZh: 'ゆいレール在那邊喔。',
    greetingEn: 'The Yui Rail is over there.',
    example: {
      jp: '那覇空港まで 行きたいです。',
      kana: 'なはくうこうまで いきたいです。',
      furigana: '那覇空港(なはくうこう)まで 行(い)きたいです。',
      romaji: 'Naha kuukou made ikitai desu.',
      zh: '我想去那霸機場。',
      en: 'I would like to go to Naha Airport.',
    },
    audioSrc: '/audio/okinawa/yui-rail.wav',
    grammarId: 'okinawa-2',
    souvenirId: 'yui_rail',
    npcPosition: OKINAWA_NPC_POSITIONS["yui-rail"],
    accent: '#d93829',
    implemented: true,
  },
  {
    id: 'minshuku',
    order: 3,
    titleJa: '民宿に チェックイン',
    titleZh: '第 3 關・民宿入住',
    titleEn: 'Level 3 · Guesthouse',
    npcNameJa: '民宿のおばあ',
    npcNameZh: '民宿奶奶',
    npcNameEn: 'Guesthouse Grandma',
    npcRoleZh: '紅瓦古民家民宿',
    npcRoleEn: 'Red-tile guesthouse',
    greetingJa: 'めんそーれ！ ゆっくり してね。',
    greetingZh: '歡迎光臨！慢慢來就好。',
    greetingEn: 'Welcome! Make yourself at home.',
    example: {
      jp: 'チェックインを お願いします。',
      kana: 'ちぇっくいんを おねがいします。',
      furigana: 'チェックインを お願(ねが)いします。',
      romaji: 'Chekku in o onegai shimasu.',
      zh: '我要辦理入住。',
      en: 'I would like to check in, please.',
    },
    audioSrc: '/audio/okinawa/minshuku.wav',
    grammarId: 'okinawa-3',
    souvenirId: 'sanshin',
    npcPosition: OKINAWA_NPC_POSITIONS.minshuku,
    accent: '#c85a32',
    implemented: true,
  },
  {
    id: 'restaurant',
    order: 4,
    titleJa: '沖縄そば屋で 注文',
    titleZh: '第 4 關・餐廳點餐',
    titleEn: 'Level 4 · Restaurant',
    npcNameJa: 'そば屋の店主',
    npcNameZh: '沖繩麵店主',
    npcNameEn: 'Soba Shop Owner',
    npcRoleZh: '首里の沖縄そば屋',
    npcRoleEn: 'Shuri Okinawa soba shop',
    greetingJa: 'いらっしゃい！ 何にしますか？',
    greetingZh: '歡迎！要點什麼呢？',
    greetingEn: 'Welcome! What will you have?',
    example: {
      jp: '沖縄そばを 一つ ください。',
      kana: 'おきなわそばを ひとつ ください。',
      furigana: '沖縄(おきなわ)そばを 一(ひと)つ ください。',
      romaji: 'Okinawa soba o hitotsu kudasai.',
      zh: '請給我一份沖繩麵。',
      en: 'One Okinawa soba, please.',
    },
    audioSrc: '/audio/okinawa/restaurant.wav',
    grammarId: 'okinawa-4',
    souvenirId: 'blue_seal_icecream',
    npcPosition: OKINAWA_NPC_POSITIONS.restaurant,
    accent: '#7cc6fe',
    implemented: true,
  },
  {
    id: 'shopping',
    order: 5,
    titleJa: 'お土産を 買う',
    titleZh: '第 5 關・購物',
    titleEn: 'Level 5 · Shopping',
    npcNameJa: 'お土産屋さん',
    npcNameZh: '伴手禮店員',
    npcNameEn: 'Souvenir Shop Clerk',
    npcRoleZh: '國際通伴手禮店',
    npcRoleEn: 'Kokusai Street souvenir shop',
    greetingJa: 'お土産は 何が いいですか？',
    greetingZh: '伴手禮想買什麼呢？',
    greetingEn: 'What souvenir are you looking for?',
    example: {
      jp: 'これを 二つ ください。',
      kana: 'これを ふたつ ください。',
      furigana: 'これを 二(ふた)つ ください。',
      romaji: 'Kore o futatsu kudasai.',
      zh: '請給我兩個這個。',
      en: 'Two of these, please.',
    },
    audioSrc: '/audio/okinawa/shopping.wav',
    grammarId: 'okinawa-5',
    souvenirId: 'bingata_bookmark',
    npcPosition: OKINAWA_NPC_POSITIONS.shopping,
    accent: '#f6c844',
    implemented: true,
  },
  {
    id: 'directions',
    order: 6,
    titleJa: '道を たずねる',
    titleZh: '第 6 關・問路',
    titleEn: 'Level 6 · Directions',
    npcNameJa: 'シーサー職人',
    npcNameZh: '石獅子職人',
    npcNameEn: 'Shisa Artisan',
    npcRoleZh: '壺屋やちむん通り',
    npcRoleEn: 'Tsuboya pottery street',
    greetingJa: 'シーサーは そこを 右ですよ。',
    greetingZh: '石獅子往那邊右轉喔。',
    greetingEn: 'The shisa is to the right over there.',
    example: {
      jp: 'すみません、駅は どこですか。',
      kana: 'すみません、えきは どこですか。',
      furigana: 'すみません、駅(えき)は どこですか。',
      romaji: 'Sumimasen, eki wa doko desu ka.',
      zh: '不好意思，車站在哪裡？',
      en: 'Excuse me, where is the station?',
    },
    audioSrc: '/audio/okinawa/directions.wav',
    grammarId: 'okinawa-6',
    souvenirId: 'shisa_figurine',
    npcPosition: OKINAWA_NPC_POSITIONS.directions,
    accent: '#e09f3e',
    implemented: true,
  },
  {
    id: 'sightseeing',
    order: 7,
    titleJa: '観光を 楽しむ',
    titleZh: '第 7 關・觀光',
    titleEn: 'Level 7 · Sightseeing',
    npcNameJa: '島のガイド',
    npcNameZh: '島上導遊',
    npcNameEn: 'Island Guide',
    npcRoleZh: '竹富島・星砂海灘',
    npcRoleEn: 'Taketomi star-sand beach',
    greetingJa: '星砂が きれいですよ。',
    greetingZh: '星砂很漂亮喔。',
    greetingEn: 'The star sand is beautiful.',
    example: {
      jp: '写真を 撮っても いいですか。',
      kana: 'しゃしんを とっても いいですか。',
      furigana: '写真(しゃしん)を 撮(と)っても いいですか。',
      romaji: 'Shashin o totte mo ii desu ka.',
      zh: '可以拍照嗎？',
      en: 'May I take a photo?',
    },
    audioSrc: '/audio/okinawa/sightseeing.wav',
    grammarId: 'okinawa-7',
    souvenirId: 'star_sand_bottle',
    npcPosition: OKINAWA_NPC_POSITIONS.sightseeing,
    accent: '#8ecae6',
    implemented: true,
  },
  {
    id: 'return',
    order: 8,
    titleJa: '帰りの ご挨拶',
    titleZh: '第 8 關・返程',
    titleEn: 'Level 8 · Return',
    npcNameJa: '民宿のおばあ',
    npcNameZh: '民宿奶奶',
    npcNameEn: 'Guesthouse Grandma',
    npcRoleZh: '離島前的道別',
    npcRoleEn: 'Farewell before leaving',
    greetingJa: 'また 来てね。',
    greetingZh: '要再來喔。',
    greetingEn: 'Come again, okay?',
    example: {
      jp: 'お世話に なりました。',
      kana: 'おせわに なりました。',
      furigana: 'お世話(せわ)に なりました。',
      romaji: 'Osewa ni narimashita.',
      zh: '承蒙您照顧了。',
      en: 'Thank you for everything.',
    },
    audioSrc: '/audio/okinawa/return.wav',
    grammarId: 'okinawa-8',
    souvenirId: 'okinawa_postcard',
    npcPosition: OKINAWA_NPC_POSITIONS.return,
    accent: '#4895ef',
    implemented: true,
  },
];

/** 八樣紀念品（4 樣 3D 手持物 + 4 樣 SVG）。 */
export { OKINAWA_SOUVENIRS };

export const OKINAWA_LEVEL_BY_ID = new Map(OKINAWA_LEVELS.map((level) => [level.id, level]));
export const OKINAWA_SOUVENIR_BY_ID = new Map(OKINAWA_SOUVENIRS.map((souvenir) => [souvenir.id, souvenir]));

/** 護照紀念卡：8 關全破後自動收錄，不佔用關卡獎勵名額。 */
export const OKINAWA_PASSPORT_CARDS: OkinawaPassportCard[] = [
  {
    id: 'senaga_terrace',
    nameJa: '瀬長島・海風の白い階段',
    nameZh: '瀨長島・海風白階梯',
    nameEn: 'Senaga Island · White Sea-Breeze Steps',
    kana: 'せながじま うみかぜの しろいかいだん',
    descriptionZh: '完成沖繩八關後收錄的護照紀念卡。藍天、漸層碧海、白色階梯露台與夕陽海平線，重現瀨長島 Umikaji Terrace 的海景。',
    descriptionEn: 'A passport card collected after clearing all eight Okinawa levels: blue sky, gradient sea, white stepped terraces and a sunset horizon, recalling Senaga Island’s Umikaji Terrace.',
    requiredLevelCount: OKINAWA_LEVELS.length,
  },
];

export const OKINAWA_PASSPORT_CARD_IDS: OkinawaPassportCardId[] = ['senaga_terrace'];
export const OKINAWA_PASSPORT_CARD_BY_ID = new Map(OKINAWA_PASSPORT_CARDS.map((card) => [card.id, card]));

export const OKINAWA_IMPLEMENTED_LEVELS = OKINAWA_LEVELS.filter((level) => level.implemented);
export const OKINAWA_HAND_PROP_IDS: OkinawaHandPropId[] = ['sanshin', 'blue_seal_icecream', 'yui_rail', 'shisa_figurine'];
export const OKINAWA_SVG_IDS: OkinawaSvgId[] = ['customs_stamp', 'bingata_bookmark', 'star_sand_bottle', 'okinawa_postcard'];

export function isOkinawaHandPropId(value: unknown): value is OkinawaHandPropId {
  return typeof value === 'string' && (OKINAWA_HAND_PROP_IDS as string[]).includes(value);
}

export function isOkinawaSouvenirId(value: unknown): value is OkinawaSouvenirId {
  return typeof value === 'string'
    && (OKINAWA_SOUVENIR_BY_ID.has(value as OkinawaSouvenirId)
      || (OKINAWA_PASSPORT_CARD_IDS as string[]).includes(value));
}

export function findOkinawaLevel(id: string): OkinawaLevel | undefined {
  return OKINAWA_LEVEL_BY_ID.get(id as OkinawaLevelId);
}

export function findOkinawaSouvenir(id: string): OkinawaSouvenir | undefined {
  return OKINAWA_SOUVENIR_BY_ID.get(id as OkinawaSouvenirId);
}

export function findOkinawaPassportCard(id: string): OkinawaPassportCard | undefined {
  return OKINAWA_PASSPORT_CARD_BY_ID.get(id as OkinawaPassportCardId);
}

/** 給聽力備援模式用的干擾句：取其他關卡的範例句。 */
export function okinawaDistractorExamples(levelId: OkinawaLevelId): OkinawaExample[] {
  return OKINAWA_LEVELS.filter((level) => level.id !== levelId).slice(0, 2).map((level) => level.example);
}

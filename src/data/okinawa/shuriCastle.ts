/**
 * 首里城公園的建築群尺度與歷史說明牌（純資料層）。
 *
 * 參觀動線由南往北：守禮門 → 奉神門 → 御庭 → 首里城正殿。
 * 正殿南面大門敞開，玩家可以直接走進大廳參觀御差床（國王寶座）。
 * 城牆碰撞箱、地板高度與鏡頭判定都在 `features/okinawa/engine/okinawaShuriCastle.ts`。
 */

export interface ShuriCastleRect {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface ShuriCastlePlaque {
  id: string;
  x: number;
  z: number;
  /** 相對於地面的高度（御庭為 0、正殿內部為地板高度）。 */
  y: number;
  titleJa: string;
  titleZh: string;
  titleEn: string;
  bodyZh: string;
  bodyEn: string;
}

export const SHURI_CASTLE = {
  /** 守禮門（外門）：朱紅漆柱與「守禮之邦」匾額。 */
  gate: { z: -16.0, x: 12.0, halfWidth: 2.8, postInset: 1.7, height: 3.4 },
  /** 奉神門（內門）：通往御庭的中央門。 */
  innerGate: { z: -19.8, x: 12.0, halfWidth: 3.4, postInset: 2.4, height: 3.8 },
  /** 御庭：紅白條紋地磚廣場，位於奉神門與正殿之間。 */
  courtyard: { minX: 7.8, maxX: 16.2, minZ: -24.2, maxZ: -19.8 } as ShuriCastleRect,
  /** 正殿量體（含屋簷下的迴廊）。 */
  hall: { minX: 8.2, maxX: 15.8, minZ: -30.8, maxZ: -24.2 } as ShuriCastleRect,
  /** 正殿室內地板高度：門前三階 0.14m，走進大廳後站在 0.42m。 */
  hallFloorY: 0.42,
  /** 南面大門開口的 x 範圍（保持敞開、不設碰撞牆）。 */
  doorMinX: 10.6,
  doorMaxX: 13.4,
  /** 門前三階的 z 範圍（由外向內遞升）。 */
  stepBandZ: { outer: -23.6, inner: -24.2 },
  /** 御差床（國王寶座）中心與尺寸。 */
  throne: { x: 12.0, z: -29.55, width: 3.0, depth: 1.4 },
  /** 金龍柱沿著大廳兩側排開，中央走道保持淨空。 */
  pillarXs: [9.4, 14.6] as const,
  pillarZs: [-25.5, -27.1, -28.7] as const,
  /** 外牆厚度。 */
  wallThickness: 0.32,
} as const;

/** 御庭紅白條紋地磚的條數（3D 與說明牌共用視覺節奏）。 */
export const SHURI_COURTYARD_STRIPES = 12;

/** 走進正殿後可直達御差床前的安全座標（測試與傳送共用）。 */
export const SHURI_THRONE_APPROACH = { x: 12.0, z: -28.4 } as const;
/** 正殿入口前的御庭站立點。 */
export const SHURI_HALL_APPROACH = { x: 12.0, z: -23.0 } as const;

/** 城牆與門柱的碰撞箱（不含大門開口，玩家可自由走進正殿）。 */
export const SHURI_CASTLE_WALL_BOXES = [
  // 正殿南面牆：中央留出 2.8m 寬的大門
  { id: 'shuri-hall-front-west', minX: 8.2, maxX: 10.6, minZ: -24.5, maxZ: -24.2 },
  { id: 'shuri-hall-front-east', minX: 13.4, maxX: 15.8, minZ: -24.5, maxZ: -24.2 },
  // 正殿側牆與後牆
  { id: 'shuri-hall-wall-west', minX: 8.2, maxX: 8.52, minZ: -30.8, maxZ: -24.2 },
  { id: 'shuri-hall-wall-east', minX: 15.48, maxX: 15.8, minZ: -30.8, maxZ: -24.2 },
  { id: 'shuri-hall-wall-back', minX: 8.2, maxX: 15.8, minZ: -30.8, maxZ: -30.48 },
  // 御差床（國王寶座）台座
  { id: 'shuri-throne', minX: 10.5, maxX: 13.5, minZ: -30.25, maxZ: -28.85 },
  // 金龍柱
  ...SHURI_CASTLE.pillarXs.flatMap((x) => SHURI_CASTLE.pillarZs.map((z) => ({
    id: `shuri-pillar-${x}-${z}`,
    minX: x - 0.22,
    maxX: x + 0.22,
    minZ: z - 0.22,
    maxZ: z + 0.22,
  }))),
  // 守禮門與奉神門的朱紅柱（中央通道保持敞開）
  { id: 'shuri-gate-post-west', minX: 10.0, maxX: 10.4, minZ: -16.2, maxZ: -15.8 },
  { id: 'shuri-gate-post-east', minX: 13.6, maxX: 14.0, minZ: -16.2, maxZ: -15.8 },
  { id: 'shuri-inner-gate-post-west', minX: 9.4, maxX: 9.8, minZ: -20.0, maxZ: -19.6 },
  { id: 'shuri-inner-gate-post-east', minX: 14.2, maxX: 14.6, minZ: -20.0, maxZ: -19.6 },
] as const;

/** 城牆石垣的碰撞外框（御庭兩側的琉球石灰岩城壁）。 */
export const SHURI_CASTLE_RAMPARTS: readonly ShuriCastleRect[] = [
  { minX: 7.0, maxX: 7.8, minZ: -31.4, maxZ: -18.2 },
  { minX: 16.2, maxX: 17.0, minZ: -31.4, maxZ: -18.2 },
];

/** 靠近可查看的歷史說明牌（御庭兩座、正殿內兩座）。 */
export const SHURI_CASTLE_PLAQUES: readonly ShuriCastlePlaque[] = [
  {
    id: 'shuri-plaque-gate',
    x: 12.0,
    z: -17.6,
    y: 0,
    titleJa: '守礼門',
    titleZh: '守禮門・守禮之邦',
    titleEn: 'Shureimon Gate',
    bodyZh: '懸掛「守禮之邦」匾額的朱紅牌樓，是琉球王國迎接中國冊封使的門面，也是首里城最著名的象徵。',
    bodyEn: 'The vermilion gate bearing the Shurei-no-kuni plaque welcomed Chinese investiture envoys and became the symbol of Shuri Castle.',
  },
  {
    id: 'shuri-plaque-courtyard',
    x: 12.0,
    z: -22.2,
    y: 0,
    titleJa: '御庭（ウナー）',
    titleZh: '御庭・紅白地磚廣場',
    titleEn: 'Una Courtyard',
    bodyZh: '紅白條紋地磚鋪成的御庭，是國王登基與冊封儀式舉行的場所。地磚紋路讓臣子依官階整齊列隊。',
    bodyEn: 'The red-and-white striped courtyard hosted royal enthronement and investiture ceremonies, its lines aligning officials by rank.',
  },
  {
    id: 'shuri-plaque-throne',
    x: 11.0,
    z: -28.3,
    y: SHURI_CASTLE.hallFloorY,
    titleJa: '御差床（ウサスカ）',
    titleZh: '御差床・國王寶座',
    titleEn: 'Usasuka Royal Throne',
    bodyZh: '正殿最深處的朱紅金飾寶座，國王在此接見使節。兩側金龍柱與紅金屏風象徵琉球王國的海洋貿易榮景。',
    bodyEn: 'The gilded vermilion throne at the heart of the hall faced visiting envoys, framed by dragon pillars and red-and-gold screens.',
  },
  {
    id: 'shuri-plaque-hall',
    x: 10.1,
    z: -25.9,
    y: SHURI_CASTLE.hallFloorY,
    titleJa: '正殿',
    titleZh: '正殿・琉球王國政廳',
    titleEn: 'Seiden Main Hall',
    bodyZh: '首里城正殿是琉球王國的政治與儀典中心，雙層歇山頂紅瓦與唐破風入口融合了日本與中國建築風格。',
    bodyEn: 'The Seiden was the political and ceremonial heart of the Ryukyu Kingdom, mixing Japanese and Chinese roof styles.',
  },
];

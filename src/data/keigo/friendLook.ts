/**
 * 金澤茶街・同行朋友（女角）的造型資料。
 *
 * 朋友與玩家主角共用同一套 Q 版三頭身骨架比例與頭部模組（`components/world/character/`），
 * 只把服裝、髮色與配件換成日系旅遊穿搭；配色集中在這裡，3D 元件不得硬寫色碼。
 */
import type { CharacterAppearance } from '../../types';

/** 與 `chibiBodyRig` 的正規化結果一致：全高 1.45、頭心 1.1316、頭部縮放 0.846。 */
export const KEIGO_FRIEND_RIG = {
  height: 1.45,
  headCenterY: 1.1316,
  headScale: 0.846,
} as const;

export const KEIGO_FRIEND_PALETTE = {
  /** 溫暖栗子棕：齊瀏海＋及肩內彎中長髮。 */
  hair: '#5C3A28',
  /** 淺米色編織貝雷帽。 */
  beret: '#EAE0D0',
  beretBand: '#D6C9B2',
  /** 奶白色針織開襟毛衣。 */
  cardigan: '#F5EFE6',
  cardiganButton: '#C9B99F',
  /** 山吹黃內搭上衣。 */
  inner: '#E0A946',
  /** 茜草紅細絲巾。 */
  scarf: '#B84A39',
  /** 深橄欖綠百褶及膝裙。 */
  skirt: '#4A5D4E',
  /** 深棕短靴。 */
  boots: '#4A3525',
  /** 焦糖色皮革復古小相機包。 */
  bag: '#8C5332',
  bagLens: '#2F2A26',
  bagBuckle: '#D9C08A',
  /** 微紅腮紅。 */
  blush: '#F29B9B',
  skin: '#FBE3D2',
  /** 深栗色眼睛（2D 頭像徽章用，與 3D 琥珀色眼珠分開）。 */
  eye: '#3B2A22',
} as const;

/**
 * 朋友的五官：暖琥珀色大眼睛（eyeStyle 4）＋開朗微笑嘴型（mouthStyle 1）＋齊瀏海 bob。
 * 髮色由 `KEIGO_FRIEND_PALETTE.hair` 覆寫，`hairColor` 只作為模組的合法預設值。
 */
export const KEIGO_FRIEND_LOOK: CharacterAppearance = {
  headwear: 'none',
  hairStyle: 'bob',
  hairColor: 'chestnut',
  skinTone: 'porcelain',
  eyeStyle: 4,
  eyebrowStyle: 2,
  mouthStyle: 1,
  eyeColor: 'amber',
  outfit: 'indigo-haori',
  shirtColor: KEIGO_FRIEND_PALETTE.cardigan,
  pet: 'none',
  equippedKeepsake: null,
};

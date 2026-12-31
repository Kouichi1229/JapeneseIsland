/**
 * NPC 共用的動森 Q 版三頭身骨架與衣著契約（純資料）。
 *
 * 玩家主角、金澤同行朋友與所有 NPC 都吃同一套比例：全高 1.45m、頭心 1.1316m、
 * `ChibiHead` 頭部縮放 0.846。3D 元件只讀這裡的數字，不得自行再寫一套。
 *
 * 頭頸紅線：頭部旋轉群組的原點一律落在頸部樞紐 `neckPivotY`，
 * 頭殼再往上偏移 `headCenterY - neckPivotY`；群組內另掛一截深嵌頭殼、
 * 底端插進衣領的頸部連接圓柱。點頭與歪頭只繞樞紐旋轉，不搬動任何 `position`。
 * 本檔不得引入 React、瀏覽器 API 或 Three.js。
 */
import type {
  CharacterAppearance,
  CharacterEyeColor,
  CharacterEyebrowStyle,
  CharacterEyeStyle,
  CharacterHairstyle,
  CharacterMouthStyle,
  CharacterSkinTone,
} from '../../types';

export const CHIBI_NPC_RIG = {
  /** 三頭身總高（公尺），與玩家主角一致。 */
  height: 1.45,
  /** 頭心高度（公尺）。 */
  headCenterY: 1.1316,
  /** `ChibiHead` 的頭部縮放：頭殼半徑 0.42 → 世界 0.3553m。 */
  headScale: 0.846,
  /** 頸部樞紐高度：頭部旋轉群組的原點。 */
  neckPivotY: 0.86,
  /** 頸部連接圓柱半徑（略粗於衣領開口，塞滿縫隙）。 */
  neckRadius: 0.074,
  /** 圓柱頂端嵌進頭殼的深度。 */
  headEmbed: 0.08,
  /** 圓柱底端插進衣領的深度。 */
  collarEmbed: 0.1,
} as const;

/** 頭部偏移：樞紐 → 頭心。 */
export const CHIBI_NPC_HEAD_OFFSET_Y = CHIBI_NPC_RIG.headCenterY - CHIBI_NPC_RIG.neckPivotY;

/** 世界座標的頭殼半徑。 */
export const CHIBI_NPC_HEAD_RADIUS = 0.42 * CHIBI_NPC_RIG.headScale;

export interface ChibiNpcNeckConnector {
  /** 圓柱中心高度（骨架原始座標）。 */
  centerY: number;
  /** 圓柱中心相對頭部樞紐的偏移（貼進頭部群組用）。 */
  localY: number;
  topY: number;
  bottomY: number;
  height: number;
  radius: number;
}

/** 頸部連接圓柱：頂端嵌進頭殼 `headEmbed`、底端插進衣領 `collarEmbed`。 */
export function chibiNpcNeckConnector(): ChibiNpcNeckConnector {
  const headBottomY = CHIBI_NPC_RIG.headCenterY - CHIBI_NPC_HEAD_RADIUS;
  const topY = headBottomY + CHIBI_NPC_RIG.headEmbed;
  const bottomY = Math.min(CHIBI_NPC_RIG.neckPivotY - CHIBI_NPC_RIG.collarEmbed, topY - 0.02);
  const centerY = (topY + bottomY) / 2;
  return {
    centerY,
    localY: centerY - CHIBI_NPC_RIG.neckPivotY,
    topY,
    bottomY,
    height: topY - bottomY,
    radius: CHIBI_NPC_RIG.neckRadius,
  };
}

/** 衣著骨架：和服（下擺＋腰帶）或冬季大衣（長褲＋靴子）。 */
export type ChibiNpcWardrobeStyle = 'kimono' | 'winter';

/**
 * 一組 NPC 衣著：所有顏色都集中在資料層，3D 元件不得硬寫色碼。
 * 未填的欄位代表該角色沒有這件單品。
 */
export interface ChibiNpcWardrobe {
  style: ChibiNpcWardrobeStyle;
  /** 手、頸部與小腿的膚色。 */
  skin: string;
  /** 大衣／和服上身主色。 */
  coat: string;
  /** 領口、袖口、鈕扣與鑲邊。 */
  trim: string;
  /** 長褲（冬季）或和服下擺底色。 */
  trousers: string;
  /** 靴子／木屐。 */
  boots: string;
  /** 和服下擺或袴（冬季大衣可省略）。 */
  skirt?: string;
  /** 腰帶。 */
  obi?: string;
  /** 內領／襯衫。 */
  collar?: string;
  /** 白色割烹著圍裙。 */
  apron?: string;
  /** 羽織（和服外搭）。 */
  haori?: string;
  /** 圍巾。 */
  scarf?: string;
  /** 圍巾格紋線。 */
  scarfPlaid?: string;
  /** 連帽外套的帽體。 */
  hood?: string;
  /** 拉鍊／前襟。 */
  zipper?: string;
  /** 制服鈕扣。 */
  buttons?: string;
  /** 祭典法被花紋。 */
  happiPattern?: string;
  /** 法被內搭厚毛衣。 */
  sweater?: string;
  /** 手臂姿勢：自然下垂或往前捧物。 */
  arms?: 'down' | 'hold';
}

export interface ChibiNpcFace {
  hairStyle: CharacterHairstyle;
  eyeStyle: CharacterEyeStyle;
  eyebrowStyle: CharacterEyebrowStyle;
  mouthStyle: CharacterMouthStyle;
  eyeColor: CharacterEyeColor;
  skinTone: CharacterSkinTone;
}

/** 沒有特別指定的 NPC 五官：日系清爽短髮＋元氣大眼＋自然微笑。 */
export const CHIBI_NPC_FACE: ChibiNpcFace = {
  hairStyle: 'short',
  eyeStyle: 1,
  eyebrowStyle: 1,
  mouthStyle: 1,
  eyeColor: 'deep-brown',
  skinTone: 'porcelain',
};

/** 把 NPC 五官資料組成 `ChibiHead` 需要的 `CharacterAppearance`。 */
export function chibiNpcAppearance(face: Partial<ChibiNpcFace> = {}): CharacterAppearance {
  const merged = { ...CHIBI_NPC_FACE, ...face };
  return {
    headwear: 'none',
    hairStyle: merged.hairStyle,
    hairColor: 'chestnut',
    skinTone: merged.skinTone,
    eyeStyle: merged.eyeStyle,
    eyebrowStyle: merged.eyebrowStyle,
    mouthStyle: merged.mouthStyle,
    eyeColor: merged.eyeColor,
    outfit: 'indigo-haori',
    shirtColor: '#F6F3EC',
    pet: 'none',
    equippedKeepsake: null,
  };
}

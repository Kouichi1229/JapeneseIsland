/**
 * 青銅大梵鐘的實體懸吊結構（純計算）。
 *
 * 鐘樓屋頂正下方先架一組粗壯的深焦茶十字主橫樑，橫樑下緣再扣上青銅龍頭掛鉤
 * （鐘鈕），掛鉤底部直接長在鐘頂上。整串高度全部由 `TEMPLE_BELL_TOWER` 推算：
 *
 *   橫樑下緣 = 掛鉤頂端 ＞ 掛鉤底部 = 鐘頂 ＞ 鐘口
 *
 * 中間沒有任何一公分的空隙，大鐘不會再浮在半空中。鐘身的兩圈袈裟紋（草間帶）
 * 與撞木敲擊的撞座也由同一份比例換算，3D 元件與守門測試共用這一組數值。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import { TEMPLE_BELL_TOWER as B } from '../../../../data/culture/templeIsland';

/** 鐘樓屋樑下緣高度：十字主橫樑與掛鉤都鎖在這裡（絕對 Y）。 */
export const TEMPLE_BELL_BEAM_UNDERSIDE_Y = B.roofY - 0.28;

/**
 * 十字主橫樑：深焦茶（`#3B2820`）木樑，斷面比屋樑更粗壯，
 * 橫樑上緣頂住屋頂板、下緣就是掛鉤的扣點。
 */
export const TEMPLE_BELL_CROSS_BEAM = {
  color: '#3B2820',
  /** 樑身斷面（寬度與高度）。 */
  section: 0.3,
  thickness: 0.28,
  /** 樑身比柱距再往外吃進柱頭，兩端不會懸空。 */
  overhang: 0.36,
} as const;

/**
 * 龍頭掛鉤（鐘鈕）：以橫樑下緣為原點、往下為負的區域座標。
 * `hookTopY` 一定是 0（貼死橫樑下緣），`crownY` 一定是 `-height`（貼死鐘頂）。
 */
export const TEMPLE_BELL_HANG = {
  /** 掛鉤總高：由橫樑下緣垂到鐘頂。 */
  height: 0.36,
  /** 掛鉤頸身半徑。 */
  neckRadius: 0.072,
  /** 龍頭寬度與高度。 */
  headHalfWidth: 0.115,
  headHeight: 0.15,
  /** 鐘頂承盤（鐘頂板）半徑與厚度。 */
  crownPlateRadius: 0.2,
  crownPlateHeight: 0.08,
  /** 鐘口加厚唇緣的高度。 */
  lipHeight: 0.12,
} as const;

/** 掛鉤頂端（＝橫樑下緣＝擺動樞紐）：區域座標 0。 */
export const TEMPLE_BELL_HOOK_TOP_Y = 0;
/** 掛鉤底端＝鐘頂高度（區域座標）。 */
export const TEMPLE_BELL_CROWN_Y = -TEMPLE_BELL_HANG.height;
/** 鐘口高度（區域座標，尚未含鐘口唇緣）。 */
export const TEMPLE_BELL_MOUTH_Y = TEMPLE_BELL_CROWN_Y - B.bell.height;
/** 鐘口最低點（區域座標，含唇緣）。 */
export const TEMPLE_BELL_LIP_BOTTOM_Y = TEMPLE_BELL_MOUTH_Y - TEMPLE_BELL_HANG.lipHeight;
/** 鐘口離鐘樓高台地板的淨空（公尺）：玩家在台下走動不會撞到鐘口。 */
export const TEMPLE_BELL_MOUTH_CLEARANCE = TEMPLE_BELL_BEAM_UNDERSIDE_Y
  + TEMPLE_BELL_LIP_BOTTOM_Y
  - B.platform.height;

/** 鐘頂半徑比例：鐘身是上窄下寬的截錐。 */
const BELL_TOP_RATIO = 0.74;

/** 鐘身某一高度（0＝鐘頂、1＝鐘口）的半徑。 */
export function templeBellRadiusAt(fraction: number): number {
  const t = Math.min(1, Math.max(0, fraction));
  return B.bell.mouthRadius * (BELL_TOP_RATIO + (1 - BELL_TOP_RATIO) * t);
}

/** 鐘身某一高度的區域 Y（由鐘頂往下算）。 */
export function templeBellBandY(fraction: number): number {
  const t = Math.min(1, Math.max(0, fraction));
  return TEMPLE_BELL_CROWN_Y - B.bell.height * t;
}

/** 袈裟紋（草間帶）兩圈：水平突起的厚帶，位在鐘身上半段。 */
export const TEMPLE_BELL_BANDS = [
  { fraction: 0.24, thickness: 0.052, bulge: 1.035 },
  { fraction: 0.56, thickness: 0.052, bulge: 1.035 },
] as const;

/**
 * 撞座：撞木敲擊的圓形凸起。高度對準撞木吊掛的 `B.striker.y`，
 * 方位角 0（＋Z）正對鐘樓北側的撞木；鐘身乳釘刻意避開這個方位。
 */
export const TEMPLE_BELL_BOSS = {
  /** 撞座的鐘身高度比例：由撞木的絕對高度反推，敲痕才會落在正確的位置。 */
  fraction: Math.min(1, Math.max(0,
    (TEMPLE_BELL_BEAM_UNDERSIDE_Y + TEMPLE_BELL_CROWN_Y - B.striker.y) / B.bell.height)),
  radius: 0.15,
  depth: 0.05,
  /** 面向撞木的方位角（度）。 */
  angleDeg: 0,
} as const;

/** 鐘身乳釘：四面均勻分佈，刻意錯開撞座所在的 ＋Z 方位。 */
export const TEMPLE_BELL_STUDS = {
  fraction: 0.72,
  anglesDeg: [45, 135, 225, 315],
  size: 0.1,
} as const;

/** 鐘身方位角轉世界座標（0 度＝＋Z，順時針往＋X）。 */
export function templeBellSurfacePoint(fraction: number, angleDeg: number, lift = 0) {
  const radius = templeBellRadiusAt(fraction) + lift;
  const angle = (angleDeg * Math.PI) / 180;
  return {
    x: Math.sin(angle) * radius,
    y: templeBellBandY(fraction),
    z: Math.cos(angle) * radius,
  };
}

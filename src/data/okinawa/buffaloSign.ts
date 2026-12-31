/**
 * 竹富島「水牛車 のりば」乘車處看板的尺寸與配色（純資料層）。
 *
 * 3D 組裝只讀這份表，確保正背面分離、屋頂與雙柱尺寸一致；
 * 不引入 three／React／瀏覽器 API。
 */

/**
 * 看板印字正面所在的本地軸是 −Z；整座看板再轉 180° 後，
 * 正面才會朝向 +Z 的沙灘走道（玩家），純木背板朝後方大海。
 */
export const TAKETOMI_BUFFALO_SIGN_FACING_OFFSET = Math.PI;

/** 看板正面在世界座標的水平朝向（給 3D 組裝與測試共用）。 */
export function buffaloSignFrontDirection(rotation: number): { x: number; z: number } {
  const yaw = rotation + TAKETOMI_BUFFALO_SIGN_FACING_OFFSET;
  return { x: -Math.sin(yaw), z: -Math.cos(yaw) };
}

export const TAKETOMI_BUFFALO_SIGN = {
  palette: {
    driftwood: '#7A5638',
    limestone: '#C8C2B6',
    roofTile: '#B8523A',
    roofRidge: '#8C3F2E',
    rope: '#C2A675',
    frontPlank: '#DFC7A7',
    frame: '#5C3D24',
    backPlank: '#6E4E34',
    carve: '#5C3D24',
  },
  post: {
    spacing: 0.6,
    height: 1.02,
    centerY: 0.53,
    radiusTop: 0.042,
    radiusBottom: 0.056,
  },
  board: {
    width: 0.9,
    height: 0.46,
    depth: 0.055,
    centerY: 0.78,
    /** 本地 −Z 是印字正面；負值代表牌面掛在雙柱前方，不嵌在柱子中間。 */
    z: -0.12,
  },
  beam: { y: 1.07, width: 0.84, height: 0.06, depth: 0.06 },
  roof: {
    width: 1.02,
    depth: 0.34,
    centerY: 1.17,
    zOffset: 0.11,
    tilt: 0.38,
    ridgeY: 1.235,
  },
  canvas: {
    width: 512,
    height: 256,
    /** 左右留白加大，六個字（水牛車 のりば）不會被兩側立柱切到。 */
    paddingX: 110,
    titleBaseY: 116,
    titleFontSize: 46,
  },
} as const;

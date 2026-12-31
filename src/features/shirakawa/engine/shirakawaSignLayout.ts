/**
 * 雙柱木牌（站牌）的支柱與牌面尺寸（純計算）。
 *
 * 紅線：支柱頂端一律鎖在牌框下緣 `boardBottomY`，絕不貫穿牌面；
 * 牌面中心留在牌頂下方 `boardHeight / 2`，積雪帽再疊在牌頂上。
 * 3D 元件（`shirakawaNature.tsx` 的 `WoodSign`）與守門測試共用這份尺寸。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */

export const SHIRAKAWA_WOOD_SIGN = {
  /** 牌框高度（公尺）。 */
  boardHeight: 0.78,
  /** 牌框比字面寬的外框（左右各半）。 */
  boardPadding: 0.12,
  /** 牌頂離招牌資料總高的距離。 */
  boardTopMargin: 0.03,
  /** 立柱邊長。 */
  postThickness: 0.1,
  /** 立柱離牌框左右邊緣的內縮距離。 */
  postInset: 0.18,
  /** 牌面文字貼圖高度（牌框內縮）。 */
  textureHeight: 0.68,
  /** 牌頂積雪帽的高度。 */
  snowHeight: 0.07,
} as const;

export interface ShirakawaSignMetrics {
  /** 牌框頂端高度。 */
  boardTopY: number;
  /** 牌框底端高度：立柱只能到這裡。 */
  boardBottomY: number;
  /** 牌框中心高度（貼圖與牌面共用）。 */
  boardCenterY: number;
  /** 支柱長度：等於牌框下緣高度，柱頂與牌框下緣齊平。 */
  postHeight: number;
  /** 支柱頂端高度（守門值：必須等於 `boardBottomY`）。 */
  postTopY: number;
  /** 支柱中心高度。 */
  postCenterY: number;
  /** 牌頂積雪帽中心的相對高度。 */
  snowY: number;
}

/** 立柱離牌面中心的橫向距離：窄牌自動往中間收，兩根立柱不會交叉。 */
export function shirakawaSignPostOffset(width: number): number {
  return Math.max(SHIRAKAWA_WOOD_SIGN.postThickness * 0.9, width / 2 - SHIRAKAWA_WOOD_SIGN.postInset);
}

/** 依招牌資料的總高換算牌面與支柱尺寸。 */
export function shirakawaSignMetrics(height: number): ShirakawaSignMetrics {
  const boardTopY = height - SHIRAKAWA_WOOD_SIGN.boardTopMargin;
  const boardBottomY = boardTopY - SHIRAKAWA_WOOD_SIGN.boardHeight;
  return {
    boardTopY,
    boardBottomY,
    boardCenterY: (boardTopY + boardBottomY) / 2,
    postHeight: boardBottomY,
    postTopY: boardBottomY,
    postCenterY: boardBottomY / 2,
    snowY: height + 0.02,
  };
}

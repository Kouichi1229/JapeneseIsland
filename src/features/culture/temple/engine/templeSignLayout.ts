/**
 * 古寺區木牌（站牌）的支柱與牌面尺寸（純計算）。
 *
 * 紅線：支柱頂端一律鎖在牌框下緣 `boardBottomY`，絕不貫穿牌面；
 * 牌面中心留在牌頂下方 `boardHeight / 2`。3D 元件與守門測試共用這份尺寸。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import { TEMPLE_SIGN } from '../../../../data/culture/templeIsland';

export interface TempleSignMetrics {
  /** 牌框頂端高度。 */
  boardTopY: number;
  /** 牌框底端高度：立柱只能到這裡。 */
  boardBottomY: number;
  boardCenterY: number;
  /** 支柱長度：等於牌框下緣高度。 */
  postHeight: number;
  /** 支柱頂端高度（守門值：必須等於 `boardBottomY`）。 */
  postTopY: number;
  postCenterY: number;
  /** 兩根立柱離牌面中心的橫向距離。 */
  postOffset: number;
  /** 牌面貼圖高度（牌框內縮）。 */
  textureHeight: number;
}

/** 立柱離牌面中心的橫向距離：窄牌自動往中間收，兩根立柱不會交叉。 */
export function templeSignPostOffset(width: number): number {
  return Math.max(TEMPLE_SIGN.postThickness * 0.9, width / 2 - TEMPLE_SIGN.postInset);
}

/** 依木牌資料的總高換算牌面與支柱尺寸。 */
export function templeSignMetrics(height: number, width: number): TempleSignMetrics {
  const boardTopY = height - TEMPLE_SIGN.topMargin;
  const boardBottomY = boardTopY - TEMPLE_SIGN.boardHeight;
  return {
    boardTopY,
    boardBottomY,
    boardCenterY: (boardTopY + boardBottomY) / 2,
    postHeight: boardBottomY,
    postTopY: boardBottomY,
    postCenterY: boardBottomY / 2,
    postOffset: templeSignPostOffset(width),
    textureHeight: TEMPLE_SIGN.textureHeight,
  };
}

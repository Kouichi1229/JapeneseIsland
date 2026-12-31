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

/**
 * 全村木造路牌與站牌共用的牌面繪製規格（純計算）。
 *
 * 紅線：一律和風明朝體（Serif）、雙線和風邊框、字級自動縮到左右安全內距內，
 * 文字永遠置中且不裁切；`CanvasTexture` 只照這份規格畫，不得各自寫字型與內距。
 */
export const SHIRAKAWA_SIGN_TEXT = {
  /** 和風明朝體字族：全部襯線，不再混用現代黑體。 */
  fontFamily: '"Noto Serif JP", "Yu Mincho", "Hiragino Mincho ProN", "Songti TC", serif',
  fontWeight: 600,
  /** 牌面貼圖高度（像素）；寬度依牌框實際長寬比換算，字不會被拉扁。 */
  canvasHeight: 192,
  /** 字級上限與下限（像素）。 */
  maxFontSize: 62,
  minFontSize: 26,
  /** 左右安全內距：至少 12% 牌寬、且不小於 14px。 */
  sideInsetRatio: 0.12,
  minSideInset: 14,
  /** 雙線和風邊框：外框粗、內框細，中間留一道縫。 */
  outerInset: 10,
  outerLineWidth: 7,
  innerInset: 20,
  innerLineWidth: 3,
  /** 沒有指定前景色時使用的深綠和風邊框。 */
  defaultFrame: '#1F5C3A',
  /** 每個字元在該字級下的估算寬度（em）：漢字／假名全寬、拉丁與數字半寬。 */
  wideCharEm: 1,
  narrowCharEm: 0.56,
  spaceEm: 0.32,
} as const;

export interface ShirakawaSignTextureSpec {
  /** 貼圖像素尺寸。 */
  width: number;
  height: number;
  /** 實際繪製字級（已自動縮到安全內距內）。 */
  fontSize: number;
  font: string;
  /** 文字中心點。 */
  textX: number;
  textY: number;
  /** `fillText` 的硬上限（雙保險，避免任何字型量測差異造成超框）。 */
  maxTextWidth: number;
  /** 左右安全內距（像素）。 */
  sideInset: number;
  background: string;
  foreground: string;
  frame: string;
  outerInset: number;
  outerLineWidth: number;
  innerInset: number;
  innerLineWidth: number;
}

const WIDE_CHAR = /[\u3000-\u30ff\u3400-\u9fff\uff00-\uff60\uffe0-\uffe6]/;

/** 估算字串在指定字級下的像素寬：漢字／假名全寬、拉丁與數字半寬。 */
export function shirakawaSignTextWidth(label: string, fontSize: number): number {
  let em = 0;
  for (const char of label) {
    if (char === ' ') em += SHIRAKAWA_SIGN_TEXT.spaceEm;
    else em += WIDE_CHAR.test(char) ? SHIRAKAWA_SIGN_TEXT.wideCharEm : SHIRAKAWA_SIGN_TEXT.narrowCharEm;
  }
  return em * fontSize;
}

/** 自動縮字級：塞進左右安全內距的最大字級。 */
export function shirakawaSignFontSize(label: string, maxTextWidth: number): number {
  const { maxFontSize, minFontSize } = SHIRAKAWA_SIGN_TEXT;
  const em = shirakawaSignTextWidth(label, 1);
  if (em <= 0) return maxFontSize;
  const fitted = Math.floor(maxTextWidth / em);
  return Math.max(minFontSize, Math.min(maxFontSize, fitted));
}

/**
 * 窄牌自動加寬（`autoFit`）。
 *
 * 紅線：字級一旦被壓到 `comfortableFontSize` 以下就會貼邊裁切，
 * 因此牌面先依文字長度撐寬，再交給 `shirakawaSignTextureSpec` 算內距與字級。
 * 相逢橋旁的「ライトアップ」告示牌就是靠這條規則從 0.5m 撐到看得清楚的寬度。
 */
export const SHIRAKAWA_SIGN_AUTOFIT = {
  /** 牌面字級低於這個值就自動加寬（像素）。 */
  comfortableFontSize: 44,
  /** 自動加寬上限（相對原始牌寬的倍數），避免短牌被撐成巨型看板。 */
  maxScale: 2.6,
  /** 每次加寬的步進（公尺）。 */
  step: 0.02,
} as const;

/** 貼圖寬度換算：牌面寬度 × 貼圖高度 ÷ 字面高度，最小 120px。 */
function canvasWidthFor(boardWidth: number): number {
  const ratio = boardWidth / SHIRAKAWA_WOOD_SIGN.textureHeight;
  return Math.max(120, Math.round(SHIRAKAWA_SIGN_TEXT.canvasHeight * ratio));
}

/** 依文字長度自動加寬牌面：回傳實際要畫的牌面寬度（不小於資料給的寬度）。 */
export function shirakawaSignAutoWidth(label: string, width: number): number {
  const em = shirakawaSignTextWidth(label, 1);
  if (em <= 0) return width;
  const { comfortableFontSize, maxScale, step } = SHIRAKAWA_SIGN_AUTOFIT;
  const { sideInsetRatio, minSideInset } = SHIRAKAWA_SIGN_TEXT;
  const required = comfortableFontSize * em;
  const limit = width * maxScale;
  for (let board = width; board <= limit + 1e-9; board += step) {
    const canvasWidth = canvasWidthFor(board);
    const sideInset = Math.max(minSideInset, Math.round(canvasWidth * sideInsetRatio));
    if (canvasWidth - sideInset * 2 >= required) return Number(board.toFixed(2));
  }
  return Number(limit.toFixed(2));
}

/** 牌面貼圖規格：全村所有木牌共用同一個明朝體字族、雙線邊框與安全內距。 */
export function shirakawaSignTextureSpec(
  label: string,
  options: { width: number; background: string; foreground: string },
): ShirakawaSignTextureSpec {
  const { canvasHeight, sideInsetRatio, minSideInset } = SHIRAKAWA_SIGN_TEXT;
  // 貼圖長寬比跟著牌面實際比例走（`WoodSign` 的貼圖平面是 width × textureHeight），字不會被拉扁。
  const boardAspect = options.width / SHIRAKAWA_WOOD_SIGN.textureHeight;
  const width = Math.max(120, Math.round(canvasHeight * boardAspect));
  const sideInset = Math.max(minSideInset, Math.round(width * sideInsetRatio));
  const maxTextWidth = width - sideInset * 2;
  const fontSize = shirakawaSignFontSize(label, maxTextWidth);
  return {
    width,
    height: canvasHeight,
    fontSize,
    font: `${SHIRAKAWA_SIGN_TEXT.fontWeight} ${fontSize}px ${SHIRAKAWA_SIGN_TEXT.fontFamily}`,
    textX: width / 2,
    textY: canvasHeight / 2,
    maxTextWidth,
    sideInset,
    background: options.background,
    foreground: options.foreground,
    frame: options.foreground || SHIRAKAWA_SIGN_TEXT.defaultFrame,
    outerInset: SHIRAKAWA_SIGN_TEXT.outerInset,
    outerLineWidth: SHIRAKAWA_SIGN_TEXT.outerLineWidth,
    innerInset: SHIRAKAWA_SIGN_TEXT.innerInset,
    innerLineWidth: SHIRAKAWA_SIGN_TEXT.innerLineWidth,
  };
}

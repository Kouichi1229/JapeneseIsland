/**
 * 御台場海濱公園入口電子看板的「超大字體 LED 橫向跑馬燈」滾動計算
 * （純數學，禁 three／React）。
 *
 * 文字以「螢幕高度 70%」的超大粗體字畫成一整條點陣貼圖（上下各留 15% 安全內距），
 * 貼圖寬度依字數自動加長，因此一次只會顯示 6～8 個大字清晰橫向滾動；
 * 每一幀把 `texture.offset.x` 往左推就形成無限跑馬燈，捲到底無縫接回開頭。
 * 畫點陣與上傳貼圖由 `components/world/odaiba-park/OdaibaParkLedMarquee.tsx` 負責。
 */

/** 文字帶的高度與最短寬度（字數多時會自動加長，字級永遠落在 65%～75%）。 */
export const MARQUEE_STRIP = { width: 2048, height: 240 } as const;
/** 上下安全內距（佔文字帶高度的比例）：15%，超大粗體字仍不會貼到黑框。 */
export const MARQUEE_PAD_Y_RATIO = 0.15;
/** 字體高度佔螢幕高度的理想比例：70%（施工單要求 65%～75%）。 */
export const MARQUEE_TEXT_HEIGHT_RATIO = 0.7;
/** 字體高度下限：字數真的太多時只縮到 65%，絕不再往下壓。 */
export const MARQUEE_MIN_TEXT_HEIGHT_RATIO = 0.65;
/** 每個字的橫向步距（字級倍數）：略大於 1，字與字之間有一點呼吸空間。 */
export const MARQUEE_CHAR_ADVANCE = 1.04;
/** 左右留白（佔文字帶高度的比例）：捲到底時文字與下一輪之間有一小段空白。 */
export const MARQUEE_PAD_X_RATIO = 0.04;
/** LED 點陣的點間距與亮點半徑（像素）。 */
export const MARQUEE_DOT = { spacing: 4, radius: 1.5 } as const;
/** 捲動速度（每秒幾像素）：大字清楚，又不會慢到像靜止。 */
export const MARQUEE_PIXELS_PER_SECOND = 200;
/** 文字帶寬度上限：GPU 最大貼圖邊長 8192，留一點安全邊界。 */
export const MARQUEE_MAX_STRIP_WIDTH = 8192;
/**
 * UV 偏移方向：`+1` 代表 `offset.x` 遞增。
 *
 * 貼圖取樣座標是 `uv * repeat + offset`，`offset` 遞增時同一段文字會往畫面
 * 左側移動，也就是「文字由右側進入、向左滾出」的正常閱讀方向。
 * 正反兩面螢幕共用這一個方向，背面不得再鏡像，否則跑馬燈會倒退嚕。
 */
export const MARQUEE_UV_DIRECTION = 1;
/** 文字帶的底色與兩種 LED 發光色（暖黃 → 青藍）。 */
export const MARQUEE_COLORS = {
  background: '#081018',
  dotGrid: '#12212B',
  warm: '#FFD98A',
  cool: '#7FE3FF',
} as const;

export type MarqueePlan = {
  /** 螢幕可見寬度 ÷ 文字帶總寬：貼圖的 `repeat.x`。 */
  repeatX: number;
  /** 每秒捲動的 UV 量（`offset.x` 的變化量）。 */
  uvPerSecond: number;
  /** 走完一整條文字帶所需的秒數（接著會無縫接回開頭）。 */
  loopSeconds: number;
  /** 上下安全內距（像素）。 */
  padY: number;
  /** 左右留白（像素）。 */
  padX: number;
  /** 文字的可用高度（像素）：扣掉上下內距後的高度。 */
  textHeight: number;
  /** 實際輸出的字級（像素）：佔文字帶高度的 65%～75%。 */
  fontPixels: number;
  /** 文字帶實際總寬（字數多時自動加長，字級不會被壓小）。 */
  stripWidth: number;
  /** 螢幕一次大約看得到幾個大字。 */
  visibleCharacters: number;
};

/** 把角度換算成 [0, 1) 的 UV 偏移，捲到底無縫接回開頭（不會一次跳一格）。 */
export function wrapMarqueeOffset(offset: number): number {
  if (!Number.isFinite(offset)) return 0;
  const wrapped = offset % 1;
  return wrapped < 0 ? wrapped + 1 : wrapped;
}

/**
 * 跑馬燈的字級：理想值是螢幕高度的 70%，字數多到塞不進 GPU 貼圖寬度時
 * 只縮到 65% 為止（施工單允許區間 65%～75%），因此永遠是超大粗體字。
 */
export function marqueeFontPixels(text: string): number {
  const characters = Math.max(1, [...text].length);
  const ideal = Math.round(MARQUEE_STRIP.height * MARQUEE_TEXT_HEIGHT_RATIO);
  const floor = Math.round(MARQUEE_STRIP.height * MARQUEE_MIN_TEXT_HEIGHT_RATIO);
  const padX = Math.round(MARQUEE_STRIP.height * MARQUEE_PAD_X_RATIO);
  const budget = MARQUEE_MAX_STRIP_WIDTH - padX * 2;
  const fitted = Math.floor(budget / (characters * MARQUEE_CHAR_ADVANCE));
  return Math.max(floor, Math.min(ideal, fitted));
}

/**
 * 跑馬燈的顯示計畫。
 *
 * `screenWidth`／`screenHeight` 是 3D 螢幕的實際尺寸（公尺）；`text` 決定文字帶
 * 要加長到多寬，字級固定在螢幕高度的 65%～75%，因此永遠是超大粗體字。
 */
export function planMarquee(screenWidth: number, screenHeight: number, text = ''): MarqueePlan {
  if (!(screenWidth > 0) || !(screenHeight > 0)) throw new Error('跑馬燈螢幕尺寸必須大於 0');
  const height = MARQUEE_STRIP.height;
  const fontPixels = marqueeFontPixels(text);
  const padY = Math.round(height * MARQUEE_PAD_Y_RATIO);
  const padX = Math.round(height * MARQUEE_PAD_X_RATIO);
  const characters = Math.max(1, [...text].length);
  const contentWidth = Math.ceil(characters * fontPixels * MARQUEE_CHAR_ADVANCE);
  const stripWidth = Math.max(MARQUEE_STRIP.width, contentWidth + padX * 2);
  const screenAspect = screenWidth / screenHeight;
  const rawRepeat = screenAspect / (stripWidth / height);
  const repeatX = Math.min(1, Math.max(0.02, rawRepeat));
  const uvPerSecond = MARQUEE_PIXELS_PER_SECOND / stripWidth;
  return {
    repeatX,
    uvPerSecond,
    loopSeconds: 1 / uvPerSecond,
    padY,
    padX,
    textHeight: height - padY * 2,
    fontPixels,
    stripWidth,
    visibleCharacters: (repeatX * stripWidth) / (fontPixels * MARQUEE_CHAR_ADVANCE),
  };
}

/** 每一幀的 UV 偏移（往左捲；`delta` 是上一幀到這一幀的秒數）。 */
export function advanceMarqueeOffset(current: number, delta: number, uvPerSecond: number): number {
  if (!Number.isFinite(delta) || delta <= 0) return wrapMarqueeOffset(current);
  // 分頁被切到背景時 delta 會突然變得很大，夾在上限內避免文字一次跳掉半條。
  return wrapMarqueeOffset(current + MARQUEE_UV_DIRECTION * Math.min(delta, 0.1) * uvPerSecond);
}

/**
 * 螢幕的 UV 偏移：正反兩面**共用同一個遞增值**（`offset.x` 只遞增、不鏡像），
 * 兩面看過去都是「文字由右側進入、向左滾出」的正常閱讀方向。
 */
export function marqueeScreenOffset(_side: 1 | -1, offset: number): number {
  return wrapMarqueeOffset(offset);
}

/**
 * 文字的字級：超大粗體字固定落在螢幕高度 65%～75%，不再為了塞進短文字帶而縮小。
 * 文字帶已依字數自動加長，因此這個字級一定塞得進 `stripWidth`（絕不切字）。
 */
export function fitMarqueeFontSize(_text: string, plan: MarqueePlan): number {
  return Math.min(plan.textHeight, plan.fontPixels);
}

/**
 * 御台場海濱公園入口電子看板的「LED 跑馬燈」滾動計算（純數學，禁 three／React）。
 *
 * 面板上的文字是一整條寬幅點陣貼圖（`CanvasTexture`），螢幕只顯示其中一段
 * （`repeat.x` < 1），每一幀把 `texture.offset.x` 往左推就形成無限橫向滾動；
 * 貼圖採 `RepeatWrapping`，捲到底會無縫接回開頭。
 * 這裡只負責「該顯示貼圖的哪一段」與「上下安全內距」，畫點陣與上傳貼圖由
 * `components/world/odaiba-park/OdaibaParkLedMarquee.tsx` 負責。
 */

/** 文字帶（跑馬燈貼圖）的像素尺寸：8:1 的長條，剛好一般電子看板的比例。 */
export const MARQUEE_STRIP = { width: 2048, height: 256 } as const;
/** 上下安全內距（佔文字帶高度的比例）：文字永遠不會貼到黑框邊緣被切掉。 */
export const MARQUEE_PAD_Y_RATIO = 0.2;
/** 左右留白（佔文字帶寬度的比例）：捲到底時文字與下一輪之間有一小段空白。 */
export const MARQUEE_PAD_X_RATIO = 0.06;
/** LED 點陣的點間距與亮點半徑（像素）。 */
export const MARQUEE_DOT = { spacing: 4, radius: 1.5 } as const;
/** 捲動速度（每秒幾像素）：平穩、看得清楚字，又不會慢到像靜止。 */
export const MARQUEE_PIXELS_PER_SECOND = 150;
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
};

/** 把角度換算成 [0, 1) 的 UV 偏移，捲到底無縫接回開頭（不會一次跳一格）。 */
export function wrapMarqueeOffset(offset: number): number {
  if (!Number.isFinite(offset)) return 0;
  const wrapped = offset % 1;
  return wrapped < 0 ? wrapped + 1 : wrapped;
}

/**
 * 跑馬燈的顯示計畫。
 *
 * `screenWidth`／`screenHeight` 是 3D 螢幕的實際尺寸（公尺）；
 * `repeatX` 依「螢幕長寬比 ÷ 文字帶長寬比」換算，因此 LED 字不會被拉扁或擠瘦。
 */
export function planMarquee(screenWidth: number, screenHeight: number): MarqueePlan {
  if (!(screenWidth > 0) || !(screenHeight > 0)) throw new Error('跑馬燈螢幕尺寸必須大於 0');
  const stripAspect = MARQUEE_STRIP.width / MARQUEE_STRIP.height;
  const screenAspect = screenWidth / screenHeight;
  const rawRepeat = screenAspect / stripAspect;
  const repeatX = Math.min(1, Math.max(0.05, rawRepeat));
  const uvPerSecond = MARQUEE_PIXELS_PER_SECOND / MARQUEE_STRIP.width;
  const padY = Math.round(MARQUEE_STRIP.height * MARQUEE_PAD_Y_RATIO);
  return {
    repeatX,
    uvPerSecond,
    loopSeconds: 1 / uvPerSecond,
    padY,
    padX: Math.round(MARQUEE_STRIP.width * MARQUEE_PAD_X_RATIO),
    textHeight: MARQUEE_STRIP.height - padY * 2,
  };
}

/** 每一幀的 UV 偏移（往左捲；`delta` 是上一幀到這一幀的秒數）。 */
export function advanceMarqueeOffset(current: number, delta: number, uvPerSecond: number): number {
  if (!Number.isFinite(delta) || delta <= 0) return wrapMarqueeOffset(current);
  // 分頁被切到背景時 delta 會突然變得很大，夾在上限內避免文字一次跳掉半條。
  return wrapMarqueeOffset(current + Math.min(delta, 0.1) * uvPerSecond);
}

/**
 * 文字的字級：依字數自動縮到文字帶的可用寬度內，並保持字級不超過可用高度。
 * 回傳的字級一定讓整段文字塞得進 `width - 2 * padX`（絕不切字）。
 */
export function fitMarqueeFontSize(text: string, plan: MarqueePlan, widthRatio = 0.92): number {
  const usableWidth = MARQUEE_STRIP.width * widthRatio;
  const perCharacter = 1.02;
  const byWidth = usableWidth / Math.max(1, [...text].length * perCharacter);
  return Math.max(12, Math.min(plan.textHeight, byWidth));
}

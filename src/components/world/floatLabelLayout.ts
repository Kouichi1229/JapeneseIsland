/**
 * 3D 浮動地標膠囊的螢幕座標夾制（純計算，供 `WorldFloatLabel` 與單元測試共用）。
 *
 * `<Html>` 標籤的中心會被限制在畫面留白之內；左上角若有固定控制面板
 * （登島資訊卡 `.walk-hud` 等），膠囊還會整顆讓開，永遠不會被面板切掉左半邊。
 */
export type FloatLabelHudRect = {
  /** 面板右緣（px）。 */
  right: number;
  /** 面板下緣（px）。 */
  bottom: number;
};

/** 膠囊與左上角面板之間的淨空距離（px）。 */
export const FLOAT_LABEL_HUD_GAP = 12;

/** 底部固定導覽列與互動按鈕的保留高度；標籤中心不得越過這條線。 */
export const FLOAT_LABEL_BOTTOM_HUD_RESERVE_PX = 104;

/** NPC 對話氣泡的畫面留白：上方留給頂部 HUD，下方留給導覽列與對話按鈕。 */
export const NPC_BUBBLE_TOP_INSET_PX = 64;
export const NPC_BUBBLE_BOTTOM_INSET_PX = 128;
export const NPC_BUBBLE_SIDE_INSET_PX = 128;

export type FloatLabelInsets = {
  top?: number;
  right?: number;
  bottom?: number;
  left?: number;
};

/** 左右留白：照舊保留視口 20%（124～170px），避開右上角固定 HUD 按鈕。 */
export function floatLabelSideMargin(width: number): number {
  return Math.min(width * 0.5, Math.min(170, Math.max(124, width * 0.2)));
}

/** 上下留白：手機橫屏也不會把膠囊壓到畫框外。 */
export function floatLabelEdgeMargin(height: number): number {
  return Math.min(72, Math.max(24, height * 0.08));
}

export function clampFloatLabelToViewport(
  position: { x: number; y: number },
  size: { width: number; height: number },
  hud: FloatLabelHudRect | null = null,
  insets: FloatLabelInsets = {},
): [number, number] {
  const side = floatLabelSideMargin(size.width);
  const edge = floatLabelEdgeMargin(size.height);
  const left = Math.max(side, insets.left ?? 0);
  const right = Math.max(side, insets.right ?? 0);
  const top = Math.max(edge, insets.top ?? 0);
  const bottom = Math.max(edge, insets.bottom ?? 0);
  const x = Math.min(Math.max(position.x, left), Math.max(left, size.width - right));
  const y = Math.min(Math.max(position.y, top), Math.max(top, size.height - bottom));
  if (!hud) return [x, y];
  const clearX = hud.right + FLOAT_LABEL_HUD_GAP;
  // 已經在面板右側或面板下緣之下就維持原樣。
  if (x >= clearX || y >= hud.bottom + FLOAT_LABEL_HUD_GAP) return [x, y];
  // 優先往右讓開面板；右側留白不足（手機直向面板接近滿版）時改把膠囊壓到面板下緣。
  if (size.width - right >= clearX) return [Math.max(x, clearX), y];
  return [x, Math.min(Math.max(y, hud.bottom + FLOAT_LABEL_HUD_GAP), size.height - bottom)];
}

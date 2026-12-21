/**
 * 和菓子小遊戲的純資料與預設值。
 *
 * 只放常數、文案與型別，不含執行期邏輯，也不碰 React 或瀏覽器 API。
 * 遊戲規則（揉捏圈數、壓紋道數、金箔數量）仍在
 * `src/features/culture/crafts/wagashiSculpt.ts`，本檔不得重複定義。
 */

import type { WagashiPoint, WagashiPressStroke, WagashiSeasonId } from "@/features/culture/crafts/wagashiSculpt";

/** 五個步驟的識別碼；順序即流程順序。 */
export type WagashiStep = "season" | "shape" | "press" | "gold" | "done";

/** WebGL 能力檢查結果。 */
export type GlStatus = "checking" | "ok" | "unsupported";

/** 2D 畫布與指標換算的座標系。 */
export const WAGASHI_VIEW = { w: 200, h: 200 };
/** 壓紋起點必須落在菓子中心附近（像素）。 */
export const PRESS_START_RADIUS = 32;

export const STEP_LABELS = ["① 選季節", "② 揉捏塑形", "③ 三角棒壓紋", "④ 點綴金箔", "⑤ 完成"];
export const STEP_ORDER: WagashiStep[] = ["season", "shape", "press", "gold", "done"];

export const PRESS_INSTRUCTIONS: Record<WagashiSeasonId, string> = {
  spring: "沿著 5 道發光虛線從和菓子中心往外滑動，壓出五瓣分隔線。",
  summer: "沿著 7 道星芒從中心往外滑動，壓出細長放射紋與金線花火。",
  autumn: "先壓出斜向主葉脈，再沿兩側 4 條側脈壓出人字形葉脈。",
  winter: "沿著背部兩道對稱弧線，壓出圓潤的背脊紋路。",
};

export const PRESS_HINTS: Record<WagashiSeasonId, { guide: string; idle: string }> = {
  spring: { guide: "お手本：中心から外へスライド", idle: "中心から外へスーッ" },
  summer: { guide: "お手本：中心から外へスライド", idle: "中心から外へスーッ" },
  autumn: { guide: "お手本：主脈 → 側脈", idle: "葉脈に沿ってスーッ" },
  winter: { guide: "お手本：背中のカーブ", idle: "背中に沿ってスーッ" },
};

/** 未有任何壓紋／金箔時的共用空陣列（保持參考穩定，避免 3D 每幀重建）。 */
export const EMPTY_STROKES: WagashiPressStroke[] = [];
export const EMPTY_GOLD: WagashiPoint[] = [];

export const STAGE_PREPARING_LABEL = "3D 和菓子台準備中…";
export const WEBGL_FALLBACK_NOTE = "WebGL 無法初始化，已切換為 2D 和菓子台；完成流程與獎勵不受影響。";

export const SEASON_STAGE_HINT = "季節の色を見比べる";
export const SHAPE_STAGE_HINT = "ドラッグで丸める";
export const GOLD_STAGE_HINT = "タップで金箔を飾る";
export const DONE_STAGE_HINT = "ドラッグで 360° 鑑賞";

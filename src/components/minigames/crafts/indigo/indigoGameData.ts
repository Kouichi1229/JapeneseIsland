/**
 * 藍染小遊戲的純資料與預設值。
 *
 * 只放常數、文案與型別，不含執行期邏輯，也不碰 React 或瀏覽器 API。
 * 遊戲規則（染色時長、綁帶上限、花紋公式）仍在
 * `src/features/culture/crafts/indigoDye.ts`，本檔不得重複定義。
 */

import type { IndigoBand, IndigoDyeLevel, IndigoFoldType } from "@/features/culture/crafts/indigoDye";

/** 四個步驟的識別碼；順序即流程順序。 */
export type IndigoStep = "fold" | "tie" | "dye" | "reveal";

/** WebGL 能力檢查結果。 */
export type IndigoGlStatus = "checking" | "ok" | "unsupported";

export interface IndigoStepDefinition {
  id: IndigoStep;
  /** 步驟追蹤列顯示的文字。 */
  label: string;
}

export const INDIGO_STEPS: IndigoStepDefinition[] = [
  { id: "fold", label: "① 摺布" },
  { id: "tie", label: "② 綁橡皮筋" },
  { id: "dye", label: "③ 浸染" },
  { id: "reveal", label: "④ 展開" },
];

/** 未綁任何橡皮筋時的共用空陣列（保持參考穩定，避免 3D 每幀重建）。 */
export const EMPTY_BANDS: IndigoBand[] = [];

/** 2D 摺布畫布的座標系。 */
export const CLOTH_VIEW = { w: 240, h: 200 };
/** 2D 染缸畫布的座標系。 */
export const DYE_VIEW = { w: 240, h: 260 };

/** 綁線太短就不算一條橡皮筋（像素）。 */
export const TIE_MIN_DISTANCE = 24;
/** 布塊沉入液面的位移比例門檻。 */
export const DYE_IMMERSE_OFFSET = 0.5;

/** 尚未選擇摺法時，3D 預覽先展示三角折。 */
export const DEFAULT_PREVIEW_FOLD: IndigoFoldType = "triangle";

export const LEVEL_LABEL: Record<IndigoDyeLevel, string> = {
  light: "淺藍（藍が浅い）",
  deep: "深藍（藍が濃い）",
};

export const UNDYED_LABEL = "還沒吃色（布を浸す）";

export const STAGE_PREPARING_LABEL = "3D 染坊準備中…";

export const WEBGL_FALLBACK_NOTE = "WebGL 無法初始化，已切換為 2D 染坊；完成流程與獎勵不受影響。";

export const FOLD_PREVIEW_HINT = "折り方を見比べる";
export const FOLD_NOTE = "滑過摺法卡片，3D 白布會同步切換三角柱或蛇腹褶皺；點選後進入綁橡皮筋。";

export const TIE_STAGE_HINT = {
  idle: "布をドラッグして輪ゴムをかける",
  active: "ギュッ！",
} as const;

export const DYE_STAGE_HINT = {
  idle: "布を下へドラッグ／長押しで浸す",
  active: "藍に浸しています…",
} as const;

export const DYE_NOTE = {
  idle: "按住布塊往下拖進染缸，或長按布塊壓入",
  active: "維持按壓中…放開即取出",
} as const;

export const REVEAL_STAGE_HINT = "ドラッグで 360° 鑑賞";

/**
 * 抹茶小遊戲的純資料與預設值。
 *
 * 只放常數、文案與型別，不含執行期邏輯，也不碰 React 或瀏覽器 API。
 * 遊戲規則（刷茶折返門檻、速度判定）仍在
 * `src/features/culture/crafts/matchaWhisk.ts`，本檔不得重複定義。
 */

/** 四個步驟的識別碼；順序即流程順序。 */
export type MatchaStep = "powder" | "water" | "whisk" | "done";

/** WebGL 能力檢查結果。 */
export type GlStatus = "checking" | "ok" | "unsupported";

/** 2D 茶碗與指標換算的座標系。 */
export const BOWL_VIEW = { w: 200, h: 200 };
/** 篩粉要達到的抹茶粉點數。 */
export const POWDER_TARGET = 9;
/** 注滿熱水所需毫秒數。 */
export const WATER_POUR_MS = 1500;

export const STEPS: { id: MatchaStep; label: string }[] = [
  { id: "powder", label: "① 篩抹茶粉" },
  { id: "water", label: "② 注熱水" },
  { id: "whisk", label: "③ 刷茶" },
  { id: "done", label: "④ 完成" },
];

export const STAGE_PREPARING_LABEL = "3D 料理台準備中…";
export const WEBGL_FALLBACK_NOTE = "WebGL 無法初始化，已切換為 2D 料理台；完成流程與獎勵不受影響。";

export const STAGE_HINTS: Record<MatchaStep, string> = {
  powder: "ドラッグして抹茶粉をふるう",
  water: "押し続けてお湯を注ぐ",
  whisk: "シャカシャカ！",
  done: "ドラッグで 360° 鑑賞",
};

/**
 * 島嶼漫遊 ↔ 群島總覽 的黑幕轉場契約（純邏輯，不碰 React／three／瀏覽器 API）。
 *
 * 轉場由兩層計時器驅動，任何一層沒跑到都會讓 `.walk-fade`
 * （`position:fixed` + `pointer-events:auto` 的全屏黑幕）留在畫面上，
 * 玩家就會「卡住」在全黑畫面。時序常數與「返回總覽」的強制復位計畫集中在此，
 * 由 `src/tests/world/walkTransition.test.ts` 與 CSS 動畫長度互相守門。
 */

/** 黑幕鋪滿後才切換場景的時間（ms）。 */
export const WALK_FADE_IN_MS = 320;

/** 黑幕淡出時間（ms），對應 `src/styles/layout.css` 的 `.walk-fade.leave` 動畫。 */
export const WALK_FADE_OUT_MS = 400;

/**
 * 轉場保險時限（ms）：正常轉場只花 WALK_FADE_IN_MS + WALK_FADE_OUT_MS，
 * 超過就代表計時器被清掉或分頁被凍結，外層必須強制收黑幕。
 */
export const WALK_TRANSITION_WATCHDOG_MS = 1600;

/** 返回群島總覽時要同步寫回的狀態，避免沿用島嶼場景的就緒旗標與鏡頭。 */
export type WalkReturnReset = {
  /** 鏡頭俯瞰的島嶼：剛離開的那座島；null 代表維持預設總覽視角。 */
  focusIslandId: string | null;
  /** 島嶼場景的就緒旗標必須歸零，否則下一次進島的 loading 遮罩不會重等首幀。 */
  walkSceneReady: false;
  /** 群島地圖的就緒旗標必須歸零，遮罩才會重新等新 Canvas 的首幀。 */
  worldFirstFrame: false;
  followTraveler: false;
  cruise: false;
};

/** 組出返回總覽時的復位計畫；`focusIslandId` 空字串或 null 都視為不聚焦。 */
export function planWalkReturn(focusIslandId: string | null): WalkReturnReset {
  return {
    focusIslandId: focusIslandId ? focusIslandId : null,
    walkSceneReady: false,
    worldFirstFrame: false,
    followTraveler: false,
    cruise: false,
  };
}

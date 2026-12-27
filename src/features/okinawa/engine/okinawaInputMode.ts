/**
 * 沖繩旅行島的輸入裝置判定（純計算）。
 *
 * 左下角虛擬搖桿只在手機／平板等觸控小螢幕顯示；
 * 桌面滑鼠環境（非觸控、寬螢幕）完全隱藏，改由點擊地面、拖曳視角、
 * 滾輪縮放與 WASD／方向鍵操作。本檔禁止引入 three／React／瀏覽器 API。
 */
export interface OkinawaInputEnvironment {
  /** CSS `(pointer: coarse)`：主要輸入是手指或觸控筆。 */
  coarsePointer: boolean;
  /** 裝置支援觸控（`ontouchstart` 或 `navigator.maxTouchPoints > 0`）。 */
  touchCapable: boolean;
  viewportWidth: number;
  viewportHeight: number;
}

/** 觸控小螢幕的寬度上限：一般平板直向（1024px）仍顯示搖桿。 */
export const OKINAWA_JOYSTICK_MAX_WIDTH = 1024;
/** 橫向手機的短邊高度上限。 */
export const OKINAWA_JOYSTICK_MAX_HEIGHT = 540;

/**
 * 是否顯示左下角虛擬搖桿。
 *
 * 觸控能力是必要條件，再加上「寬度或高度屬於小螢幕」；
 * 因此 1920×1080 的觸控桌機、或純滑鼠桌機都不會出現搖桿。
 */
export function shouldShowVirtualJoystick(environment: OkinawaInputEnvironment): boolean {
  const touch = environment.coarsePointer || environment.touchCapable;
  const compact = environment.viewportWidth <= OKINAWA_JOYSTICK_MAX_WIDTH
    || environment.viewportHeight <= OKINAWA_JOYSTICK_MAX_HEIGHT;
  return touch && compact;
}

/** 桌面版才顯示鍵盤快捷鍵提示（與搖桿顯示條件互補）。 */
export function shouldShowInteractionKeyHint(environment: OkinawaInputEnvironment): boolean {
  return !shouldShowVirtualJoystick(environment);
}

/**
 * 沖繩旅行島共用常數。不得匯入 React 或瀏覽器 API。
 */

/** 沖繩旅行島獨立存檔 key；不更動任何既有 key。 */
export const OKINAWA_STORAGE_KEY = 'jli-okinawa';

/** 同一分頁多個 hook 實例的同步事件（storage 事件不會在來源分頁觸發）。 */
export const OKINAWA_UPDATED_EVENT = 'jli-okinawa-updated';

/**
 * 站長檢查碼。施工中的島嶼只開放給知道此碼的站長檢查；
 * 正式上線前由站長修改這個常數即可，不需要改任何 UI。
 */
export const OKINAWA_ADMIN_CODE = 'OKINAWA-2026';

/** 連續失敗幾次後提供三選一備援。 */
export const OKINAWA_FALLBACK_AFTER_FAILURES = 2;

/** 跟讀通過門檻沿用卡拉 OK 模式 A 的 65%。 */
export const OKINAWA_PASS_THRESHOLD = 0.65;

/** 首次通關獎勵金幣；重複挑戰不重複發放。 */
export const OKINAWA_LEVEL_COIN_REWARD = 15;

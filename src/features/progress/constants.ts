/**
 * 進度與存檔系統共用常數。
 *
 * 紅線：以下 LocalStorage key 是既有使用者的存檔識別，任何重構都不得更改。
 * 本檔不得匯入 React 或瀏覽器 API。
 */

/** 主進度存檔 key；`UserProgress` 的 JSON 直接寫在這裡。 */
export const PROGRESS_STORAGE_KEY = 'jli-progress';

/** 舊版角色外觀 key；僅為相容而繼續同步寫入，讀取時作為 fallback。 */
export const LEGACY_CHARACTER_STORAGE_KEY = 'jli-character';

/** 站長測試密技：解鎖前的一般存檔快照，供「一鍵恢復一般存檔」使用。 */
export const DEV_SNAPSHOT_STORAGE_KEY = 'jli-dev-previous-progress';

/** 每日尋寶進度使用獨立 key（jli-daily-treasure:YYYY-MM-DD），不寫入 jli-progress 存檔欄位。 */
export const DAILY_TREASURE_STORAGE_PREFIX = 'jli-daily-treasure:';

/** 屋台試吃進度獨立存放，不新增 UserProgress 欄位，舊存檔結構完全不受影響。 */
export const YATAI_TASTING_STORAGE_KEY = 'jli-canal-yatai-tastings';

/** 同一分頁可能有另一個 useProgress 實例，storage 事件不會在來源分頁觸發，因此用自訂事件同步。 */
export const PROGRESS_UPDATED_EVENT = 'jli-progress-updated';

export const DAILY_TREASURE_UPDATED_EVENT = 'jli-daily-treasure-updated';

/** 運河島四座屋台；全部品嚐後解鎖限定髮飾。 */
export const YATAI_FOOD_IDS = ['dango', 'apple', 'yakisoba', 'takoyaki'] as const;

export const YATAI_HEADWEAR_ID = 'headwear:apple-candy-hairpin';

import type { OkinawaHandPropId, OkinawaLevelId, OkinawaSouvenirId } from '../../data/okinawa';
import type { OkinawaShavedIceFlavorId } from '../../data/okinawa/shavedIce';

/**
 * 沖繩旅行島存檔（`jli-okinawa`）。
 *
 * 刻意獨立於 `jli-progress`：既有玩家的金幣、換裝與御朱印完全不受影響。
 * `JLI1-` 存檔碼匯出時會把這份狀態一起附上，匯入時再拆回這個 key。
 */
export interface OkinawaSaveState {
  version: 1;
  /**
   * 舊版站長檢查模式留下的欄位。沖繩已正式開放，登島不再檢查這個值；
   * 保留欄位是為了讓 `jli-okinawa` 與既有 `JLI1-` 存檔碼格式完全不變。
   */
  adminUnlocked: boolean;
  completedLevelIds: OkinawaLevelId[];
  unlockedSouvenirIds: OkinawaSouvenirId[];
  /** 目前裝備的 3D 手持物；空字串代表空手。 */
  equippedHandProp: OkinawaHandPropId | '';
  /**
   * 目前拿在手上邊走邊逛的刨冰口味；null 代表空手。
   * 舊存檔沒有這個欄位時一律視為空手，絕不影響既有進度。
   */
  heldShavedIceId: OkinawaShavedIceFlavorId | null;
}

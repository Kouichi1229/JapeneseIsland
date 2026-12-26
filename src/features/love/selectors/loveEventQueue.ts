/**
 * 戀愛心動島的前景事件佇列互斥規則（純邏輯）。
 *
 * 玩家同時可能觸發：NPC 對話、瞬移雷達、御神籤、語錄漂流瓶、心動小劇場、
 * Live 演唱與「獲得定情信物」祝賀彈窗。祝賀彈窗是唯一不可被搶奪的前景，
 * 開啟期間整條佇列上鎖，必須等玩家關閉後才允許觸發下一個事件。
 * 本檔不碰 React／window／Three.js，方便 UI 與單元測試共用。
 */

export type LoveForegroundKind =
  | 'keepsake-reward'
  | 'heart-event'
  | 'live-show'
  | 'dialog'
  | 'radar'
  | 'omikuji'
  | 'ema'
  | 'bottle'
  | 'profile';

/** 各前景層的 z-index 單一來源：祝賀彈窗永遠蓋在劇場與對話框之上。 */
export const LOVE_OVERLAY_Z_INDEX: Record<LoveForegroundKind, number> = {
  'keepsake-reward': 200,
  'heart-event': 120,
  'live-show': 110,
  dialog: 70,
  radar: 70,
  omikuji: 70,
  ema: 70,
  bottle: 70,
  profile: 90,
};

/** 疊層優先序：數字越小越底層，用於決定同時開啟時誰該被收掉。 */
const KIND_PRIORITY: LoveForegroundKind[] = [
  'dialog', 'radar', 'omikuji', 'ema', 'bottle', 'profile', 'live-show', 'heart-event', 'keepsake-reward',
];

export type LoveEventQueueSnapshot = {
  keepsakeRewardOpen: boolean;
  heartEventOpen: boolean;
  dialogOpen: boolean;
  liveShowOpen: boolean;
  radarOpen?: boolean;
  omikujiOpen?: boolean;
  emaOpen?: boolean;
  bottleOpen?: boolean;
  profileOpen?: boolean;
};

/** 定情信物祝賀彈窗開啟＝事件佇列鎖死，任何 NPC 互動與下一場劇場都必須暫停。 */
export function isLoveEventQueueLocked(snapshot: LoveEventQueueSnapshot): boolean {
  return snapshot.keepsakeRewardOpen === true;
}

/** 依優先序回報目前最上層的前景；沒有前景時回傳 null。 */
export function loveForegroundOverlay(snapshot: LoveEventQueueSnapshot): LoveForegroundKind | null {
  const open: Record<LoveForegroundKind, boolean> = {
    'keepsake-reward': snapshot.keepsakeRewardOpen,
    'heart-event': snapshot.heartEventOpen,
    'live-show': snapshot.liveShowOpen,
    dialog: snapshot.dialogOpen,
    radar: snapshot.radarOpen === true,
    omikuji: snapshot.omikujiOpen === true,
    ema: snapshot.emaOpen === true,
    bottle: snapshot.bottleOpen === true,
    profile: snapshot.profileOpen === true,
  };
  for (let index = KIND_PRIORITY.length - 1; index >= 0; index -= 1) {
    const kind = KIND_PRIORITY[index];
    if (open[kind]) return kind;
  }
  return null;
}

/**
 * 是否允許觸發下一個事件（心動劇場、NPC 對話、Live 演唱）。
 * 只在畫面完全乾淨時放行，避免兩個遮罩互相搶奪點擊。
 */
export function canTriggerLoveEvent(snapshot: LoveEventQueueSnapshot): boolean {
  return loveForegroundOverlay(snapshot) === null;
}

/** 只判斷「下一場心動劇場」：祝賀彈窗與任何前景都會擋住佇列。 */
export function canStartLoveHeartEvent(snapshot: LoveEventQueueSnapshot): boolean {
  return canTriggerLoveEvent(snapshot);
}

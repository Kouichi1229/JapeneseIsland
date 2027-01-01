/**
 * 白川鄉「過場鏡頭／移動鎖定」的純狀態機（施工單 2/3 附帶修復）。
 *
 * 分區 4（相逢橋）的全村點燈遠景特寫會在 3D 場景把相機拉離角色，同一段時間
 * 也必須鎖住移動；動畫播畢或玩家關掉點燈紀念證書浮層後，這裡算出「兩個鎖都
 * 應該放開」，頁面再把鎖套回場景，避免切分區後相機仍卡在遠景、角色動不了。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import type { ShirakawaZoneId } from '../../../data/shirakawa/zones';
import { SHIRAKAWA_FINALE_SECONDS } from './shirakawaFinaleCamera';

/** 只有相逢橋分區有全村點燈遠景。 */
export const SHIRAKAWA_FINALE_ZONE: ShirakawaZoneId = 'deai_bridge';

export interface ShirakawaViewLocks {
  /** 遠景特寫鏡頭仍在演出（相機不跟隨角色）。 */
  finaleCameraLocked: boolean;
  /** 移動鎖定（鍵盤、滑鼠點擊與虛擬搖桿一律失效）。 */
  isWalkingLocked: boolean;
}

/** 解除所有過場鎖定的乾淨狀態，切換分區前一律從這裡重新開始。 */
export const SHIRAKAWA_VIEW_UNLOCKED: ShirakawaViewLocks = {
  finaleCameraLocked: false,
  isWalkingLocked: false,
};

/** 切換分區（接駁巴士啟程／到站）時呼叫：回傳全新的解鎖狀態。 */
export function resetShirakawaTransitionLocks(): ShirakawaViewLocks {
  return { ...SHIRAKAWA_VIEW_UNLOCKED };
}

/**
 * 由當前分區、點燈遠景進度與證書浮層算出兩個鎖。
 * 只要不在相逢橋、動畫已播完，或玩家已把證書收起來，兩個鎖都會是 `false`。
 */
export function shirakawaViewLocks({
  zoneId,
  finale,
  finaleElapsed,
  certificateOpen,
}: {
  zoneId: ShirakawaZoneId;
  /** 是否觸發過全村點燈大結局。 */
  finale: boolean;
  /** 遠景動畫已播秒數；尚未開始請傳 -1。 */
  finaleElapsed: number;
  /** 點燈紀念證書浮層是否開啟。 */
  certificateOpen: boolean;
}): ShirakawaViewLocks {
  const playing = finale
    && zoneId === SHIRAKAWA_FINALE_ZONE
    && !certificateOpen
    && finaleElapsed >= 0
    && finaleElapsed < SHIRAKAWA_FINALE_SECONDS;
  return { finaleCameraLocked: playing, isWalkingLocked: playing };
}

/** 交給 3D 場景的遠景秒數：鎖解除後一律傳 -1，鏡頭立刻回到第三人稱跟隨。 */
export function shirakawaFinaleElapsedFor(locks: ShirakawaViewLocks, elapsed: number): number {
  return locks.finaleCameraLocked ? elapsed : -1;
}

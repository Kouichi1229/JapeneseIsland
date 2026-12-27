/**
 * ゆいレール 票價與新手保底（純計算）。
 *
 * 單程統一 20 金幣；金幣不足 20 時啟動「新手免費觀光體驗券」，扣款 0 仍可搭乘，
 * 避免新玩家在雷達傳送與購票之間卡死。禁止引入 three／React／瀏覽器 API。
 */

/** 單程票價（金幣）。 */
export const OKINAWA_RAIL_TICKET_COINS = 20;

export interface OkinawaRailTicketResult {
  /** 實際扣除的金幣（免費體驗券為 0）。 */
  charged: number;
  /** 扣款後餘額（免費體驗券維持原餘額）。 */
  remaining: number;
  /** true 代表金幣不足，已啟用新手免費觀光體驗券。 */
  freePass: boolean;
}

function normalizeCoins(coins: number): number {
  if (!Number.isFinite(coins)) return 0;
  return Math.max(0, Math.floor(coins));
}

/** 購票：餘額足夠扣 20 金幣，不足則免費搭乘（扣款 0）。 */
export function purchaseOkinawaRailTicket(coins: number): OkinawaRailTicketResult {
  const balance = normalizeCoins(coins);
  if (balance < OKINAWA_RAIL_TICKET_COINS) {
    return { charged: 0, remaining: balance, freePass: true };
  }
  return { charged: OKINAWA_RAIL_TICKET_COINS, remaining: balance - OKINAWA_RAIL_TICKET_COINS, freePass: false };
}

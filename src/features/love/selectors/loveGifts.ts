/**
 * 送禮互動的狀態判定（純邏輯）。
 *
 * 送禮是對話框內的即時互動，不屬於需要互斥的前景事件：心動劇場或 Live
 * 正在播放時不應該把「送禮」按鈕一起鎖掉。這裡只依 NPC 存檔判斷特產是否
 * 送得出去，事件佇列鎖一律不參與。
 */
import type { LoveNpcState } from '../types';

export type LoveGiftSendStatus = 'ready' | 'given' | 'missing';

export function loveGiftSendStatus(npc: LoveNpcState | undefined, giftId: string): LoveGiftSendStatus {
  if (!npc || !giftId) return 'missing';
  return npc.giftedSouvenirIds.includes(giftId) ? 'given' : 'ready';
}

/**
 * 是否可以送出這件特產。刻意只看 NPC 存檔，不接收任何事件佇列旗標：
 * 劇場／Live 的互斥鎖只負責「是否開啟下一個前景」，不得誤擋送禮。
 */
export function canSendLoveGift(npc: LoveNpcState | undefined, giftId: string): boolean {
  return loveGiftSendStatus(npc, giftId) === 'ready';
}

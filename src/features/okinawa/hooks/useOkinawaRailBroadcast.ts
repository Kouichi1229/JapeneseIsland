'use client';

import { useEffect } from 'react';
import type { OkinawaRailBroadcastId } from '../engine/okinawaRailBroadcast';
import { startOkinawaRailBroadcast } from '../audio/okinawaRailBroadcastPlayer';

/**
 * 乘車演出期間播放對應站點的 AivisSpeech MP3。
 *
 * 換站、略過動畫或演出結束時 effect 會 cleanup，立即停止播放並釋放音訊節點；
 * 音檔不存在或播放被拒絕時由播放器靜默處理，不影響動畫與字幕。
 */
export function useOkinawaRailBroadcast(id: OkinawaRailBroadcastId | null): void {
  useEffect(() => {
    if (!id) return;
    const playback = startOkinawaRailBroadcast(id);
    return () => playback.stop();
  }, [id]);
}

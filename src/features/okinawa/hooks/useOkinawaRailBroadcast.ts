'use client';

import { useCallback, useEffect, useState } from 'react';
import type { OkinawaRailBroadcastId } from '../engine/okinawaRailBroadcast';
import {
  createOkinawaRailBroadcastController,
  type OkinawaRailBroadcastControllerState,
} from '../audio/okinawaRailBroadcastController';
import { startOkinawaRailBroadcast } from '../audio/okinawaRailBroadcastPlayer';

/**
 * ゆいレール 站員廣播的唯一入口。
 *
 * 全頁共用同一個控制器：頁面在「確認搭乘」的點擊事件處理函式中同步呼叫
 * `playOkinawaRailBroadcast()`，讓 `HTMLAudioElement.play()` 留在使用者手勢內，
 * 解除瀏覽器 Autoplay 限制；乘車字幕卡再提供「重聽廣播」。
 * 音檔不存在或被擋下時控制器只回報狀態，字幕與動畫照常播放。
 */
const controller = createOkinawaRailBroadcastController({
  start: (id, handlers) => startOkinawaRailBroadcast(id, handlers),
});

/** 在點擊事件中同步觸發播放。 */
export function playOkinawaRailBroadcast(id: OkinawaRailBroadcastId) {
  return controller.play(id);
}

/** 重聽目前站點。 */
export function replayOkinawaRailBroadcast() {
  return controller.replay();
}

export function stopOkinawaRailBroadcast() {
  controller.stop();
}

/**
 * 只訂閱站員廣播狀態（不負責啟停）。
 *
 * 乘車頁面用它把「有沒有聲音」交給乘車時間軸：廣播變成 missing／blocked
 * 就改用字幕估算長度，列車不會為了等一段沒聲音的廣播而卡住。
 * 真正的啟停與重聽仍由 `useOkinawaRailBroadcast`（`OkinawaRailOverlays`）管理。
 */
export function useOkinawaRailBroadcastStatus(): OkinawaRailBroadcastControllerState['status'] {
  const [status, setStatus] = useState(controller.getState().status);
  useEffect(() => controller.subscribe(() => setStatus(controller.getState().status)), []);
  return status;
}

export interface OkinawaRailBroadcastState {
  status: OkinawaRailBroadcastControllerState['status'];
  broadcastId: OkinawaRailBroadcastId | null;
  replay: () => void;
}

/**
 * 訂閱廣播狀態；`activeId` 變成 null（下車、略過演出）時停止播放。
 * 不在 effect 裡自動開播，避免音訊被 Autoplay 政策攔截。
 */
export function useOkinawaRailBroadcast(activeId: OkinawaRailBroadcastId | null): OkinawaRailBroadcastState {
  const [state, setState] = useState<OkinawaRailBroadcastControllerState>(controller.getState());

  useEffect(() => controller.subscribe(() => setState(controller.getState())), []);

  useEffect(() => {
    if (activeId) return;
    controller.stop();
  }, [activeId]);

  const replay = useCallback(() => {
    const id = controller.getState().id ?? activeId;
    if (id) controller.play(id);
  }, [activeId]);

  return { status: state.status, broadcastId: state.id, replay };
}

/**
 * ゆいレール 站員廣播控制器（純邏輯，可注入音源）。
 *
 * 玩家點下「購票上車／確認搭乘」的**同一個事件處理函式**時要立刻呼叫
 * `play()`，在同一個使用者手勢中建立並播放 `HTMLAudioElement`，
 * 才不會被瀏覽器 Autoplay 政策靜音攔截；不能等到 `useEffect` 非同步渲染後才播。
 *
 * 音源以 `deps.start` 注入：瀏覽器端接到 `startOkinawaRailBroadcast`，
 * 單元測試則注入假的 handle，驗證同步觸發、重聽與無音檔時的優雅降級。
 * 禁止引入 three／React。
 */
import type { OkinawaRailBroadcastId } from '../engine/okinawaRailBroadcast';

export type OkinawaRailBroadcastFailure = 'missing' | 'blocked';
export type OkinawaRailBroadcastStatus = 'idle' | 'playing' | OkinawaRailBroadcastFailure;

export interface OkinawaRailBroadcastHandle {
  stop: () => void;
}

export interface OkinawaRailBroadcastStartHandlers {
  onEnded: () => void;
  onError: (reason: OkinawaRailBroadcastFailure) => void;
}

export interface OkinawaRailBroadcastControllerDeps {
  /** 建立並立刻播放音源；環境不支援或沒有音檔時回傳 null。 */
  start: (
    id: OkinawaRailBroadcastId,
    handlers: OkinawaRailBroadcastStartHandlers,
  ) => OkinawaRailBroadcastHandle | null;
}

export interface OkinawaRailBroadcastControllerState {
  status: OkinawaRailBroadcastStatus;
  /** 最近一次要求播放的站點；`idle` 時仍保留最後站點以便「重聽」。 */
  id: OkinawaRailBroadcastId | null;
}

export interface OkinawaRailBroadcastController {
  /** 同步觸發播放；同一站點播放中不會重複建立音源。 */
  play: (id: OkinawaRailBroadcastId) => OkinawaRailBroadcastStatus;
  /** 重聽目前站點（會先停掉舊音源再重新播放）。 */
  replay: () => OkinawaRailBroadcastStatus;
  /** 停止播放並回到待機。 */
  stop: () => void;
  getState: () => OkinawaRailBroadcastControllerState;
  /** 訂閱狀態變化（React hook 用）；回傳取消訂閱函式。 */
  subscribe: (listener: () => void) => () => void;
}

const IDLE: OkinawaRailBroadcastControllerState = { status: 'idle', id: null };

export function createOkinawaRailBroadcastController(
  deps: OkinawaRailBroadcastControllerDeps,
): OkinawaRailBroadcastController {
  let state: OkinawaRailBroadcastControllerState = IDLE;
  let handle: OkinawaRailBroadcastHandle | null = null;
  let generation = 0;
  const listeners = new Set<() => void>();

  const emit = () => {
    for (const listener of listeners) listener();
  };
  const setState = (next: OkinawaRailBroadcastControllerState) => {
    state = next;
    emit();
  };
  const disposeHandle = () => {
    const current = handle;
    handle = null;
    current?.stop();
  };

  const play = (id: OkinawaRailBroadcastId, restart = false): OkinawaRailBroadcastStatus => {
    if (!restart && state.id === id && state.status === 'playing') return state.status;
    generation += 1;
    const token = generation;
    disposeHandle();
    const started = deps.start(id, {
      onEnded: () => {
        if (token !== generation) return;
        handle = null;
        setState({ status: 'idle', id });
      },
      onError: (reason) => {
        if (token !== generation) return;
        handle = null;
        setState({ status: reason, id });
      },
    });
    if (!started) {
      setState({ status: 'missing', id });
      return 'missing';
    }
    handle = started;
    setState({ status: 'playing', id });
    return 'playing';
  };

  const stop = () => {
    generation += 1;
    disposeHandle();
    if (state.status !== 'idle') setState(IDLE);
  };

  return {
    play: (id) => play(id),
    replay: () => (state.id ? play(state.id, true) : state.status),
    stop,
    getState: () => state,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

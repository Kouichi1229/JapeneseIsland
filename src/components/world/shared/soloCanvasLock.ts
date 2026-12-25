/**
 * 「同時只允許一個 Canvas 持有 WebGL 名額」的純狀態機（不碰 React／three）。
 *
 * 先掛載者先取得名額；其他人訂閱通知，等持有者釋放後由最早訂閱者接手。
 * 抽成純函式是為了能在 node 環境直接測試先到先得與釋放後接手的順序。
 */
export type SoloCanvasLock = {
  claim(id: number): boolean;
  release(id: number): void;
  readonly activeId: number | null;
  subscribe(listener: () => void): () => void;
};

export function createSoloCanvasLock(): SoloCanvasLock {
  let activeId: number | null = null;
  const listeners = new Set<() => void>();

  function wakeWaiters() {
    for (const notify of [...listeners]) notify();
  }

  return {
    claim(id) {
      if (activeId === null) {
        activeId = id;
        return true;
      }
      return activeId === id;
    },
    release(id) {
      if (activeId !== id) return;
      activeId = null;
      wakeWaiters();
    },
    get activeId() {
      return activeId;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

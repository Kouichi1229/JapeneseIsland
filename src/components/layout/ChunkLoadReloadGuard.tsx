'use client';

/**
 * 全局部署更新保護：偵測到舊版 JS chunk 載入失敗（ChunkLoadError）時，
 * 自動 `window.location.reload()` 一次載入最新版本；重整後頁面穩定 8 秒就清除
 * sessionStorage 旗標，確保下一次改版還能再自動重整，也不會陷入無限重整。
 */
import { useEffect } from 'react';
import {
  clearAutoReloadFlag,
  isChunkLoadError,
  shouldAutoReload,
} from '../../utils/chunkLoadRecovery';

const STABLE_RESET_MS = 8000;

export default function ChunkLoadReloadGuard() {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let reloaded = false;

    const recover = (error: unknown) => {
      if (reloaded || !isChunkLoadError(error)) return;
      if (!shouldAutoReload(window.sessionStorage)) return;
      reloaded = true;
      window.location.reload();
    };

    const onError = (event: ErrorEvent) => recover(event.error ?? event.message);
    const onRejection = (event: PromiseRejectionEvent) => recover(event.reason);

    window.addEventListener('error', onError);
    window.addEventListener('unhandledrejection', onRejection);
    const stableTimer = window.setTimeout(() => clearAutoReloadFlag(window.sessionStorage), STABLE_RESET_MS);

    return () => {
      window.removeEventListener('error', onError);
      window.removeEventListener('unhandledrejection', onRejection);
      window.clearTimeout(stableTimer);
    };
  }, []);

  return null;
}

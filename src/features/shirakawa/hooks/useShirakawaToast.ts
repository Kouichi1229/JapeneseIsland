'use client';

/**
 * 白川鄉雪夜場景的短提示條：預設 3.4 秒後自動收起。
 *
 * 重複呼叫 `showToast` 會重置計時器；元件卸載時清掉待執行的計時器，
 * 分區轉場或離開白川鄉都不會留下孤兒 timeout。
 */
import { useEffect, useRef, useState } from 'react';

export function useShirakawaToast(durationMs = 3400) {
  const [toast, setToast] = useState<string | null>(null);
  const timer = useRef<number | null>(null);

  const showToast = (message: string) => {
    setToast(message);
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(null), durationMs);
  };

  useEffect(() => () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
  }, []);

  return { toast, showToast };
}

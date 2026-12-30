'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * 量測底部對話框的實際高度（含內距），讓中央選項浮層精準讓出空間。
 * 沒有 ResizeObserver（舊瀏覽器／SSR）時回傳 0，浮層退回預設留白。
 */
export function useOkinawaDialogueHeight<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      setHeight(Math.round(node.getBoundingClientRect().height));
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return [ref, height] as const;
}

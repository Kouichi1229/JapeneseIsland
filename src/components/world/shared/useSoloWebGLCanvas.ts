'use client';

import { useEffect, useState } from 'react';
import { createSoloCanvasLock } from './soloCanvasLock';

const soloLock = createSoloCanvasLock();
let nextCanvasId = 1;

/**
 * 全站同時最多只允許 1 個活躍的 WebGLRenderer。
 * 先掛載的 Canvas 搶到名額；其他 Canvas 先渲染佔位元素，
 * 等目前持有者卸載（釋放 context）後才接手，避免兩顆 3D 場景在背景空轉。
 *
 * 名額狀態機在 `soloCanvasLock.ts`（純函式，可單元測試）。
 */
export function useSoloWebGLCanvas(): boolean {
  const [id] = useState(() => nextCanvasId++);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const attempt = () => setActive(soloLock.claim(id));
    attempt();
    const unsubscribe = soloLock.subscribe(attempt);
    return () => {
      unsubscribe();
      soloLock.release(id);
    };
  }, [id]);

  return active;
}

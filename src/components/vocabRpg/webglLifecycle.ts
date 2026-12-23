'use client';

import { useEffect, useState } from 'react';

let activeId: number | null = null;
let nextId = 1;
const listeners = new Map<number, () => void>();

function wakeWaiters() {
  listeners.forEach((notify) => notify());
}

/**
 * 全島同時最多只允許 1 個活躍的 WebGLRenderer。
 * 先掛載的 Canvas 搶到名額；其他 Canvas 先渲染佔位元素，
 * 等目前持有者卸載（釋放 context）後才接手，避免兩顆 3D 場景在背景空轉。
 */
export function useSoloWebGLCanvas(): boolean {
  const [id] = useState(() => nextId++);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const claim = () => {
      if (activeId === null) {
        activeId = id;
        setActive(true);
      } else {
        setActive(activeId === id);
      }
    };
    listeners.set(id, claim);
    claim();
    return () => {
      listeners.delete(id);
      if (activeId !== id) return;
      activeId = null;
      setActive(false);
      wakeWaiters();
    };
  }, [id]);

  return active;
}

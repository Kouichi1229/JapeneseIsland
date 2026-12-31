'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  SHIRAKAWA_GOLD_SEAL_SHOWCASE_SECONDS,
  shirakawaGoldSealShowcaseDone,
} from '../engine/shirakawaGoldSealShowcase';

/**
 * 村長頒獎演出的時間軸：用 requestAnimationFrame 推進 3.5 秒展示期。
 * 演出結束自動收掉印章、粒子與橫幅，並回呼一次讓頁面提示印章已收藏。
 */
export function useShirakawaGoldSealShowcase(onDone?: () => void) {
  const [active, setActive] = useState(false);
  const [elapsed, setElapsed] = useState(-1);
  const doneRef = useRef(onDone);
  useEffect(() => {
    doneRef.current = onDone;
  }, [onDone]);

  useEffect(() => {
    if (!active) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const seconds = (now - start) / 1000;
      setElapsed(seconds);
      if (shirakawaGoldSealShowcaseDone(seconds) || seconds > SHIRAKAWA_GOLD_SEAL_SHOWCASE_SECONDS + 1) {
        setActive(false);
        setElapsed(-1);
        doneRef.current?.();
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active]);

  const play = useCallback(() => {
    setElapsed(0);
    setActive(true);
  }, []);

  return { active, elapsed, play };
}

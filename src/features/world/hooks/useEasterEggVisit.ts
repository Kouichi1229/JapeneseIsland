'use client';

/**
 * 把「單次進島抽籤」接進 React：一趟造訪一份 session，
 * 第一次取得時抽籤，之後重繪（走近、離開、HUD 更新）都只回傳鎖定的結果。
 *
 * 換島（`key` 改變）或元件重新掛載（離開島嶼再登島）才會重新抽籤。
 */
import { useRef } from 'react';
import {
  createEasterEggVisitSession,
  type EasterEggVisitOptions,
  type EasterEggVisitRoll,
  type EasterEggVisitSession,
} from '../engine/easterEggVisit';

export function useEasterEggVisit(options: EasterEggVisitOptions): EasterEggVisitRoll {
  const session = useRef<EasterEggVisitSession | null>(null);
  if (!session.current) session.current = createEasterEggVisitSession();
  return session.current.enter(options);
}

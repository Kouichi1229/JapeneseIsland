'use client';

/**
 * 路人／隨機觀光客的靠近問候感應 hook。
 *
 * 每幀讀取共用玩家追蹤器的座標，依感應半徑與滯留帶決定是否顯示氣泡；
 * 只有「換人」或「換語言」時才更新 React state，不會每幀重繪整棵場景。
 */
import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import type { ActiveLocale } from '../../../../i18n/types';
import { OKINAWA_PLAYER_TRACKER } from '../okinawaPlayerTracker';
import {
  nextOkinawaGreetingVisible,
  resolveOkinawaGreeting,
  type OkinawaGreetingBubble,
} from '../../../../features/okinawa/travelChats/passerbyGreeting';

export function usePasserbyGreeting(
  id: string,
  locale: ActiveLocale,
  getPoint: (elapsedSeconds: number) => { x: number; z: number },
  talking = false,
): OkinawaGreetingBubble | null {
  const [bubble, setBubble] = useState<OkinawaGreetingBubble | null>(null);
  const visible = useRef(false);
  const key = useRef<string | null>(null);

  useFrame((state) => {
    const clear = () => {
      visible.current = false;
      if (key.current !== null) {
        key.current = null;
        setBubble(null);
      }
    };
    if (talking) {
      clear();
      return;
    }
    const point = getPoint(state.clock.elapsedTime);
    const distance = Math.hypot(OKINAWA_PLAYER_TRACKER.x - point.x, OKINAWA_PLAYER_TRACKER.z - point.z);
    visible.current = nextOkinawaGreetingVisible(visible.current, distance);
    const next = resolveOkinawaGreeting({ id, visible: visible.current, locale, talking });
    const nextKey = next ? `${next.id}|${locale}` : null;
    if (nextKey === key.current) return;
    key.current = nextKey;
    setBubble(next);
  });

  return bubble;
}

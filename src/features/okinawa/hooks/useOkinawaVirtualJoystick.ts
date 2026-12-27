'use client';

import { useEffect, useState } from 'react';
import {
  shouldShowVirtualJoystick,
  type OkinawaInputEnvironment,
} from '../engine/okinawaInputMode';

function readEnvironment(): OkinawaInputEnvironment {
  if (typeof window === 'undefined') {
    return { coarsePointer: false, touchCapable: false, viewportWidth: 0, viewportHeight: 0 };
  }
  return {
    coarsePointer: window.matchMedia('(pointer: coarse)').matches,
    touchCapable: 'ontouchstart' in window || navigator.maxTouchPoints > 0,
    viewportWidth: window.innerWidth,
    viewportHeight: window.innerHeight,
  };
}

function readJoystickVisibility(): boolean {
  if (typeof window === 'undefined') return false;
  return shouldShowVirtualJoystick(readEnvironment());
}

/**
 * 手機／平板才顯示虛擬搖桿；桌機滑鼠環境隱藏，並改顯示鍵盤快捷鍵提示。
 * 監聽視窗尺寸與指標變化，旋轉手機或接上觸控螢幕時會即時切換。
 */
export function useOkinawaVirtualJoystick(): {
  showJoystick: boolean;
  showKeyHint: boolean;
} {
  const [showJoystick, setShowJoystick] = useState(readJoystickVisibility);

  useEffect(() => {
    const update = () => setShowJoystick(shouldShowVirtualJoystick(readEnvironment()));
    update();
    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
    const coarse = window.matchMedia('(pointer: coarse)');
    const fine = window.matchMedia('(pointer: fine)');
    coarse.addEventListener('change', update);
    fine.addEventListener('change', update);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
      coarse.removeEventListener('change', update);
      fine.removeEventListener('change', update);
    };
  }, []);

  return { showJoystick, showKeyHint: !showJoystick };
}

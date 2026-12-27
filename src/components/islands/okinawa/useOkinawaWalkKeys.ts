'use client';

/**
 * 沖繩街景的鍵盤行走輸入：WASD／方向鍵按住時寫入 keys，
 * 放開、視窗失焦或搭車演出期間一律清空，角色不會自己一直走。
 */
import { useEffect, type MutableRefObject } from 'react';

const WALK_KEYS = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'];

export function useOkinawaWalkKeys(
  keys: MutableRefObject<Record<string, boolean>>,
  enabled: boolean,
) {
  useEffect(() => {
    if (!enabled) {
      keys.current = {};
      return;
    }
    const down = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (WALK_KEYS.includes(key)) {
        keys.current[key] = true;
        if (key.startsWith('arrow')) event.preventDefault();
      }
    };
    const up = (event: KeyboardEvent) => { keys.current[event.key.toLowerCase()] = false; };
    const blur = () => { keys.current = {}; };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', blur);
    };
  }, [enabled, keys]);
}

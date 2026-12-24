'use client';

/**
 * 主人翁名片狀態 Hook：首次登島讀取 localStorage，沒有名字時提示開啟命名卡。
 * 只透過 persistence/loveProfileStorage 接觸瀏覽器儲存體。
 */
import { useCallback, useEffect, useState } from 'react';
import {
  LOVE_PROFILE_UPDATED_EVENT,
  clearLovePlayerProfile,
  createLovePlayerProfile,
  readLovePlayerProfile,
  writeLovePlayerProfile,
} from '../persistence/loveProfileStorage';
import type { LoveNameSuffix, LovePlayerProfile } from '../types';

export type LovePlayerProfileStore = {
  profile: LovePlayerProfile | null;
  ready: boolean;
  needsProfile: boolean;
  saveProfile: (name: string, suffix: LoveNameSuffix) => boolean;
  resetProfile: () => void;
};

export function useLovePlayerProfile(): LovePlayerProfileStore {
  const [profile, setProfile] = useState<LovePlayerProfile | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setProfile(readLovePlayerProfile());
    setReady(true);
    const reload = () => setProfile(readLovePlayerProfile());
    window.addEventListener(LOVE_PROFILE_UPDATED_EVENT, reload);
    window.addEventListener('storage', reload);
    return () => {
      window.removeEventListener(LOVE_PROFILE_UPDATED_EVENT, reload);
      window.removeEventListener('storage', reload);
    };
  }, []);

  const saveProfile = useCallback((name: string, suffix: LoveNameSuffix) => {
    const next = createLovePlayerProfile(name, suffix);
    if (!next.name) return false;
    writeLovePlayerProfile(next);
    setProfile(next);
    return true;
  }, []);

  const resetProfile = useCallback(() => {
    clearLovePlayerProfile();
    setProfile(null);
  }, []);

  return { profile, ready, needsProfile: ready && !profile, saveProfile, resetProfile };
}

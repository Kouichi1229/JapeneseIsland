'use client';

import { useEffect, useState } from 'react';
import { OKINAWA_UPDATED_EVENT } from '../constants';
import {
  createDefaultOkinawaState,
  readOkinawaState,
} from '../persistence/okinawaStorage';
import {
  okinawaInnBookmarkState,
  type OkinawaInnBookmarkState,
} from '../engine/okinawaInnBookmark';

const LOCKED: OkinawaInnBookmarkState = okinawaInnBookmarkState(createDefaultOkinawaState());

/** 冒險者護照被動讀取 `jli-okinawa`，隨民宿通關即時點亮書籤，不寫入任何存檔。 */
export function useOkinawaInnBookmark(): OkinawaInnBookmarkState {
  const [value, setValue] = useState<OkinawaInnBookmarkState>(LOCKED);

  useEffect(() => {
    const sync = () => setValue(okinawaInnBookmarkState(readOkinawaState()));
    sync();
    window.addEventListener('storage', sync);
    window.addEventListener(OKINAWA_UPDATED_EVENT, sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener(OKINAWA_UPDATED_EVENT, sync);
    };
  }, []);

  return value;
}

'use client';

import { useCallback } from 'react';
import { SHIRAKAWA_CERTIFICATE_SOUVENIR_ID } from '../../../data/shirakawa/stamps';
import { useProgress } from '../../progress/hooks/useProgress';
import { hasShirakawaCertificate } from '../engine/shirakawaCertificate';

/**
 * 白川鄉點燈紀念證書的唯一讀寫入口。
 *
 * 沿用冒險者護照既有的 `purchasedSouvenirIds` 紀念品欄位，
 * 不新增 LocalStorage key，也不改動存檔結構。
 */
export function useShirakawaCertificate() {
  const { progress, grantSouvenir } = useProgress();
  const owned = hasShirakawaCertificate(progress);
  const claim = useCallback(() => {
    if (owned) return;
    grantSouvenir(SHIRAKAWA_CERTIFICATE_SOUVENIR_ID);
  }, [grantSouvenir, owned]);
  return { owned, claim };
}

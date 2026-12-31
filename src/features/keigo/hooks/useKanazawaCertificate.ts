'use client';

import { useCallback } from 'react';
import { KANAZAWA_CERTIFICATE_SOUVENIR_ID } from '../../../data/keigo/certificate';
import { useProgress } from '../../progress/hooks/useProgress';
import { hasKanazawaCertificate } from '../engine/kanazawaCertificate';

/**
 * 金澤見習證書的唯一讀寫入口。
 *
 * 沿用冒險者護照既有的 `purchasedSouvenirIds` 紀念品欄位，
 * 不新增 LocalStorage key，也不改動存檔結構。
 */
export function useKanazawaCertificate() {
  const { progress, grantSouvenir } = useProgress();
  const owned = hasKanazawaCertificate(progress);
  const claim = useCallback(() => {
    if (owned) return;
    grantSouvenir(KANAZAWA_CERTIFICATE_SOUVENIR_ID);
  }, [grantSouvenir, owned]);
  return { owned, claim };
}

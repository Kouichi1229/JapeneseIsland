'use client';

import { useCallback } from 'react';
import { SHIRAKAWA_CERTIFICATE_SOUVENIR_ID } from '../../../data/shirakawa/stamps';
import { SHIRAKAWA_GOLD_SEAL_SOUVENIR_ID } from '../../../data/shirakawa/passport';
import { useProgress } from '../../progress/hooks/useProgress';
import { hasShirakawaCertificate, hasShirakawaGoldSeal } from '../engine/shirakawaCertificate';
import { SHIRAKAWA_GOLD_SEAL_COIN_REWARD } from '../engine/shirakawaGoldSealShowcase';

/**
 * 白川鄉兩項護照紀念品的唯一讀寫入口。
 *
 * 沿用冒險者護照既有的 `purchasedSouvenirIds` 紀念品欄位與全站金幣加算函式，
 * 不新增 LocalStorage key，也不改動存檔結構。
 * 金色合掌印章只在首次寫入時加 200 金幣，重複挑戰不會重複刷幣。
 */
export function useShirakawaSouvenirs() {
  const { progress, grantSouvenir, addCoins } = useProgress();
  const goshuinOwned = hasShirakawaCertificate(progress);
  const goldSealOwned = hasShirakawaGoldSeal(progress);

  const claimGoshuin = useCallback((): boolean => {
    if (goshuinOwned) return false;
    return grantSouvenir(SHIRAKAWA_CERTIFICATE_SOUVENIR_ID);
  }, [goshuinOwned, grantSouvenir]);

  const claimGoldSeal = useCallback((): boolean => {
    if (goldSealOwned) return false;
    const granted = grantSouvenir(SHIRAKAWA_GOLD_SEAL_SOUVENIR_ID);
    if (granted) addCoins(SHIRAKAWA_GOLD_SEAL_COIN_REWARD);
    return granted;
  }, [addCoins, goldSealOwned, grantSouvenir]);

  return { goshuinOwned, goldSealOwned, claimGoshuin, claimGoldSeal };
}

'use client';

/**
 * 沖繩長椅坐下狀態：記住目前坐著的長椅與靠近中的長椅。
 *
 * 切換分區地圖、傳送或搭車時一律自動起身，避免角色被留在舊地圖的座標上。
 * 手持刨冰等其他狀態不在這裡處理，坐姿與手上美食可以同時保留。
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { okinawaBenchSpotById, nextOkinawaBenchId } from '../engine/okinawaBenchSeat';
import type { OkinawaBenchSpot } from '../../../data/okinawa/benchSpots';
import type { OkinawaSceneMapId } from '../engine/okinawaSceneMaps';

export interface OkinawaBenchController {
  sittingId: string | null;
  sittingSpot: OkinawaBenchSpot | null;
  nearBenchId: string | null;
  sit: (benchId: string) => void;
  stand: () => void;
  setNearBenchId: (benchId: string | null) => void;
}

export function useOkinawaBenchSitting(mapId: OkinawaSceneMapId): OkinawaBenchController {
  const [sittingId, setSittingId] = useState<string | null>(null);
  const [nearBenchId, setNearBenchId] = useState<string | null>(null);

  useEffect(() => {
    setSittingId(null);
    setNearBenchId(null);
  }, [mapId]);

  const sit = useCallback((benchId: string) => {
    setSittingId((current) => nextOkinawaBenchId(current, { type: 'sit', benchId }));
  }, []);

  const stand = useCallback(() => {
    setSittingId((current) => nextOkinawaBenchId(current, { type: 'stand' }));
  }, []);

  const sittingSpot = useMemo(() => okinawaBenchSpotById(sittingId), [sittingId]);

  return { sittingId, sittingSpot, nearBenchId, sit, stand, setNearBenchId };
}

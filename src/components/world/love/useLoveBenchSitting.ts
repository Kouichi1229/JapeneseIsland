'use client';

/**
 * 長椅入座狀態：坐下／起身、座面定位與傳送／劇場自動起身。
 *
 * 座標換算在 `features/love/engine/loveBench`；本 hook 只把結果寫進場景的
 * actor 與跟隨鏡頭，並回傳給 walker 的 `sitting`／`sittingYaw`。
 */
import { useCallback, useEffect, useState, type MutableRefObject } from 'react';
import * as THREE from 'three';
import { LOVE_BENCH_SPOT_BY_ID } from '../../../data/love/benchSpots';
import { loveBenchSeat } from '../../../features/love/engine/loveBench';
import { playUiClick } from '../../../utils/soundEffects';
import { getLoveGroundHeight } from './loveLayout';

type LoveBenchSittingOptions = {
  actor: MutableRefObject<THREE.Vector3>;
  walkTarget: MutableRefObject<THREE.Vector3 | null>;
  followTarget: MutableRefObject<THREE.Vector3>;
  teleportKey?: number;
  cutsceneActive: boolean;
};

export type LoveBenchSitting = {
  sittingSpot: string | null;
  seatingYaw: number | null;
  standUp: () => void;
  activateBench: (spotId: string) => void;
};

export function useLoveBenchSitting({
  actor,
  walkTarget,
  followTarget,
  teleportKey,
  cutsceneActive,
}: LoveBenchSittingOptions): LoveBenchSitting {
  const [sittingSpot, setSittingSpot] = useState<string | null>(null);
  const seatingYaw = sittingSpot ? LOVE_BENCH_SPOT_BY_ID.get(sittingSpot)?.rotation ?? null : null;

  const standUp = useCallback(() => {
    setSittingSpot(null);
    actor.current.y = getLoveGroundHeight(actor.current.x, actor.current.z);
  }, [actor]);

  const activateBench = useCallback((spotId: string) => {
    playUiClick();
    setSittingSpot((current) => {
      if (current === spotId) return null;
      return LOVE_BENCH_SPOT_BY_ID.has(spotId) ? spotId : current;
    });
  }, []);

  // 入座：把 actor 對齊椅面、面向長椅前方，並清掉尚未走完的點擊路徑。
  useEffect(() => {
    if (!sittingSpot) return;
    const spot = LOVE_BENCH_SPOT_BY_ID.get(sittingSpot);
    if (!spot) return;
    const seat = loveBenchSeat(spot);
    actor.current.set(seat.x, seat.y, seat.z);
    followTarget.current.set(seat.x, seat.y + 1.0, seat.z);
    walkTarget.current = null;
  }, [sittingSpot, actor, followTarget, walkTarget]);

  // 傳送或心動劇場開始時自動起身，避免角色卡在半空。
  useEffect(() => {
    if (!teleportKey && !cutsceneActive) return;
    setSittingSpot(null);
  }, [teleportKey, cutsceneActive]);

  return { sittingSpot, seatingYaw, standUp, activateBench };
}

'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  OKINAWA_SCENE_TRAVEL_SECONDS,
  advanceOkinawaSceneTravel,
  beginOkinawaSceneTravel,
  okinawaSceneTravelArrival,
  type OkinawaSceneLanding,
  type OkinawaSceneTravelPhase,
  type OkinawaSceneTravelState,
} from '../engine/okinawaSceneTravel';
import type {
  OkinawaSceneDestination,
  OkinawaSceneMapId,
} from '../engine/okinawaSceneMaps';

export interface OkinawaSceneTravelController {
  travel: OkinawaSceneTravelState | null;
  phase: OkinawaSceneTravelPhase | 'idle';
  progress: number;
  begin: (fromMap: OkinawaSceneMapId, destination: OkinawaSceneDestination) => void;
  skip: () => void;
}

/**
 * 接駁車／換圖過場時鐘。
 *
 * 只播字幕與進度條，結束後呼叫 `onArrive` 讓頁面切換地圖並重新載入場景，
 * 因此舊場景會在 React 卸載時整棵 dispose，不會留下前一張地圖的 GPU 資源。
 */
export function useOkinawaSceneTravel(
  onArrive: (landing: OkinawaSceneLanding) => void,
): OkinawaSceneTravelController {
  const [travel, setTravel] = useState<OkinawaSceneTravelState | null>(null);
  const [progress, setProgress] = useState(0);
  const travelRef = useRef<OkinawaSceneTravelState | null>(null);
  const arriveRef = useRef(onArrive);

  useEffect(() => {
    arriveRef.current = onArrive;
  }, [onArrive]);

  useEffect(() => {
    travelRef.current = travel;
    if (!travel) return;
    let state = travel;
    let lastPaint = -1;
    let frame = 0;
    const startedAt = performance.now();
    const tick = () => {
      const elapsed = (performance.now() - startedAt) / 1000;
      state = advanceOkinawaSceneTravel(state, elapsed - state.elapsed);
      travelRef.current = state;
      if (elapsed - lastPaint >= 0.1 || state.phase === 'arrived') {
        lastPaint = elapsed;
        setProgress(state.progress);
      }
      if (state.elapsed >= OKINAWA_SCENE_TRAVEL_SECONDS) {
        const landing = okinawaSceneTravelArrival(state);
        travelRef.current = null;
        setTravel(null);
        setProgress(0);
        if (landing) arriveRef.current(landing);
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [travel]);

  const begin = useCallback((fromMap: OkinawaSceneMapId, destination: OkinawaSceneDestination) => {
    setProgress(0);
    setTravel(beginOkinawaSceneTravel(fromMap, destination));
  }, []);

  const skip = useCallback(() => {
    const current = travelRef.current;
    if (!current) return;
    travelRef.current = null;
    setTravel(null);
    setProgress(0);
    const landing = okinawaSceneTravelArrival({ ...current, phase: 'arrived', progress: 1 });
    if (landing) arriveRef.current(landing);
  }, []);

  return {
    travel,
    phase: travel?.phase ?? 'idle',
    progress,
    begin,
    skip,
  };
}

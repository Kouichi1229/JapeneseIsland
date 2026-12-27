'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { OkinawaRailStationId } from '../../../data/okinawa/railStations';
import {
  advanceRailTransition,
  beginRailSelection,
  confirmRailBoarding,
  createRailTransitionIdle,
  isRailTransitionComplete,
  type OkinawaRailTransitionPhase,
  type OkinawaRailTransitionState,
} from '../engine/okinawaRailRideTransition';

export interface OkinawaRailRideRequest {
  from: OkinawaRailStationId;
  to: OkinawaRailStationId;
  nonce: number;
}

export interface OkinawaYuiRailController {
  ride: OkinawaRailRideRequest | null;
  /** 列車目前停靠的車站（沒有乘車時就停在這裡）。 */
  parked: OkinawaRailStationId;
  phase: OkinawaRailTransitionPhase;
  progress: number;
  /** 開啟路線圖、進入選站狀態。 */
  select: (from: OkinawaRailStationId) => void;
  /** 關閉路線圖，回到待機。 */
  cancel: () => void;
  start: (from: OkinawaRailStationId, to: OkinawaRailStationId) => void;
  skip: () => void;
}

/**
 * 購票上車的演出時鐘。
 *
 * 狀態機（idle → selecting → boarding → riding → arriving）與時間軸都在
 * `features/okinawa/engine/okinawaRailRideTransition.ts`；這裡只負責計時、
 * 每 0.1 秒推一次 UI 狀態，到站後呼叫 `onArrive` 讓頁面切換地圖。不碰 localStorage。
 */
export function useOkinawaYuiRail(
  onArrive: (to: OkinawaRailStationId) => void,
): OkinawaYuiRailController {
  const [ride, setRide] = useState<OkinawaRailRideRequest | null>(null);
  const [parked, setParked] = useState<OkinawaRailStationId>('naha_airport');
  const [transition, setTransition] = useState<OkinawaRailTransitionState>(createRailTransitionIdle);
  const [progress, setProgress] = useState(0);
  const nonce = useRef(0);
  const rideRef = useRef<OkinawaRailRideRequest | null>(null);
  const arriveRef = useRef(onArrive);

  useEffect(() => {
    arriveRef.current = onArrive;
  }, [onArrive]);

  useEffect(() => {
    rideRef.current = ride;
    if (!ride) return;
    let state = confirmRailBoarding(beginRailSelection(createRailTransitionIdle(), ride.from), ride.to);
    let lastPainted = -1;
    let frame = 0;
    const startedAt = performance.now();
    const tick = () => {
      const elapsed = (performance.now() - startedAt) / 1000;
      state = advanceRailTransition(state, elapsed - state.elapsed);
      // 每 0.1 秒才推一次 UI 狀態，避免整頁跟著 60fps 重繪。
      if (elapsed - lastPainted >= 0.1 || isRailTransitionComplete(state)) {
        lastPainted = elapsed;
        setTransition(state);
        setProgress(state.progress);
      }
      if (isRailTransitionComplete(state)) {
        rideRef.current = null;
        setRide(null);
        setParked(ride.to);
        setTransition(createRailTransitionIdle());
        setProgress(0);
        arriveRef.current(ride.to);
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [ride]);

  const select = useCallback((from: OkinawaRailStationId) => {
    setProgress(0);
    setTransition(beginRailSelection(createRailTransitionIdle(), from));
  }, []);

  const cancel = useCallback(() => {
    setTransition(createRailTransitionIdle());
    setProgress(0);
  }, []);

  const start = useCallback((from: OkinawaRailStationId, to: OkinawaRailStationId) => {
    nonce.current += 1;
    setProgress(0);
    setTransition(confirmRailBoarding(beginRailSelection(createRailTransitionIdle(), from), to));
    setRide({ from, to, nonce: nonce.current });
  }, []);

  const skip = useCallback(() => {
    const current = rideRef.current;
    if (!current) return;
    rideRef.current = null;
    setRide(null);
    setParked(current.to);
    setTransition(createRailTransitionIdle());
    setProgress(0);
    arriveRef.current(current.to);
  }, []);

  return {
    ride,
    parked,
    phase: transition.phase,
    progress,
    select,
    cancel,
    start,
    skip,
  };
}

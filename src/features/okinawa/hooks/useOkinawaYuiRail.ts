'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { OkinawaRailStationId } from '../../../data/okinawa/railStations';
import {
  OKINAWA_RAIL_BOARDING_SECONDS,
  OKINAWA_RAIL_RIDE_SECONDS,
  type OkinawaRailRidePhase,
} from '../engine/okinawaYuiRailRide';

export interface OkinawaRailRideRequest {
  from: OkinawaRailStationId;
  to: OkinawaRailStationId;
  nonce: number;
}

export interface OkinawaYuiRailController {
  ride: OkinawaRailRideRequest | null;
  /** 列車目前停靠的車站（沒有乘車時就停在這裡）。 */
  parked: OkinawaRailStationId;
  phase: OkinawaRailRidePhase | 'idle';
  progress: number;
  start: (from: OkinawaRailStationId, to: OkinawaRailStationId) => void;
  skip: () => void;
}

/**
 * 購票上車的演出時鐘。
 *
 * 只持有「哪一段乘車、播到哪裡」的狀態；實際列車位置由 3D 端用同一個狀態機推進，
 * 到站後呼叫 `onArrive` 讓頁面把玩家放回月台出口。這裡不碰 localStorage。
 */
export function useOkinawaYuiRail(
  onArrive: (to: OkinawaRailStationId) => void,
): OkinawaYuiRailController {
  const [ride, setRide] = useState<OkinawaRailRideRequest | null>(null);
  const [parked, setParked] = useState<OkinawaRailStationId>('naha_airport');
  const [phase, setPhase] = useState<OkinawaRailRidePhase | 'idle'>('idle');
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
    const startedAt = performance.now();
    const span = Math.max(0.001, OKINAWA_RAIL_RIDE_SECONDS - OKINAWA_RAIL_BOARDING_SECONDS);
    let frame = 0;
    let lastPainted = -1;
    const tick = () => {
      const elapsed = (performance.now() - startedAt) / 1000;
      const ratio = Math.min(1, Math.max(0, (elapsed - OKINAWA_RAIL_BOARDING_SECONDS) / span));
      // 每 0.1 秒才推一次 UI 狀態，避免整頁跟著 60fps 重繪。
      if (elapsed - lastPainted >= 0.1) {
        lastPainted = elapsed;
        setProgress(ratio);
        setPhase(elapsed >= OKINAWA_RAIL_RIDE_SECONDS ? 'arrived' : elapsed <= OKINAWA_RAIL_BOARDING_SECONDS ? 'boarding' : 'riding');
      }
      if (elapsed >= OKINAWA_RAIL_RIDE_SECONDS) {
        rideRef.current = null;
        setRide(null);
        setParked(ride.to);
        setPhase('idle');
        setProgress(0);
        arriveRef.current(ride.to);
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [ride]);

  const start = useCallback((from: OkinawaRailStationId, to: OkinawaRailStationId) => {
    nonce.current += 1;
    setProgress(0);
    setPhase('boarding');
    setRide({ from, to, nonce: nonce.current });
  }, []);

  const skip = useCallback(() => {
    const current = rideRef.current;
    if (!current) return;
    rideRef.current = null;
    setRide(null);
    setParked(current.to);
    setPhase('idle');
    setProgress(0);
    arriveRef.current(current.to);
  }, []);

  return { ride, parked, phase, progress, start, skip };
}

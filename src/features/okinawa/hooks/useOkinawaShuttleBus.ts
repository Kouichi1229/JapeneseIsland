'use client';

/**
 * 接駁巴士的 UI 時鐘：目的地面板、5.5 秒車內演出與略過動畫。
 *
 * 狀態機與車內鏡頭都在 `features/okinawa/engine/okinawaShuttleBus.ts`；
 * 這裡只負責計時、每 0.1 秒推一次 UI，到站後呼叫 `onArrive` 讓頁面切換地圖。
 * 不碰 localStorage。
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { OkinawaShuttleBusDestinationId } from '../../../data/okinawa/shuttleBus';
import type { OkinawaSceneMapId } from '../engine/okinawaSceneMaps';
import {
  advanceShuttleBusRide,
  confirmShuttleBusBoarding,
  createShuttleBusIdle,
  isShuttleBusRideComplete,
  type OkinawaShuttleBusPhase,
} from '../engine/okinawaShuttleBus';

export interface OkinawaShuttleBusRideRequest {
  destination: OkinawaShuttleBusDestinationId;
  fromMapId: OkinawaSceneMapId;
  nonce: number;
}

export interface OkinawaShuttleBusController {
  ride: OkinawaShuttleBusRideRequest | null;
  panelOpen: boolean;
  phase: OkinawaShuttleBusPhase;
  progress: number;
  /** 靠近巴士或點擊 3D 車體時開啟目的地面板。 */
  open: () => void;
  close: () => void;
  start: (destination: OkinawaShuttleBusDestinationId, fromMapId: OkinawaSceneMapId) => void;
  skip: () => void;
}

export function useOkinawaShuttleBus(
  onArrive: (destination: OkinawaShuttleBusDestinationId) => void,
): OkinawaShuttleBusController {
  const [ride, setRide] = useState<OkinawaShuttleBusRideRequest | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [phase, setPhase] = useState<OkinawaShuttleBusPhase>('idle');
  const [progress, setProgress] = useState(0);
  const nonce = useRef(0);
  const rideRef = useRef<OkinawaShuttleBusRideRequest | null>(null);
  const arriveRef = useRef(onArrive);

  useEffect(() => {
    arriveRef.current = onArrive;
  }, [onArrive]);

  useEffect(() => {
    rideRef.current = ride;
    if (!ride) return;
    let state = confirmShuttleBusBoarding(createShuttleBusIdle(), ride.destination, ride.fromMapId);
    let lastPainted = -1;
    let frame = 0;
    const startedAt = performance.now();
    const tick = () => {
      const elapsed = (performance.now() - startedAt) / 1000;
      state = advanceShuttleBusRide(state, elapsed - state.elapsed);
      if (elapsed - lastPainted >= 0.1 || isShuttleBusRideComplete(state)) {
        lastPainted = elapsed;
        setPhase(state.phase);
        setProgress(state.progress);
      }
      if (isShuttleBusRideComplete(state)) {
        rideRef.current = null;
        setRide(null);
        setPhase('idle');
        setProgress(0);
        arriveRef.current(ride.destination);
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [ride]);

  const open = useCallback(() => setPanelOpen(true), []);
  const close = useCallback(() => setPanelOpen(false), []);

  const start = useCallback((destination: OkinawaShuttleBusDestinationId, fromMapId: OkinawaSceneMapId) => {
    nonce.current += 1;
    setPanelOpen(false);
    setProgress(0);
    setPhase('boarding');
    setRide({ destination, fromMapId, nonce: nonce.current });
  }, []);

  const skip = useCallback(() => {
    const current = rideRef.current;
    if (!current) return;
    rideRef.current = null;
    setRide(null);
    setPanelOpen(false);
    setPhase('idle');
    setProgress(0);
    arriveRef.current(current.destination);
  }, []);

  return { ride, panelOpen, phase, progress, open, close, start, skip };
}

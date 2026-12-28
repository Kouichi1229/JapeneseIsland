'use client';

/**
 * 接駁巴士的 UI 時鐘：目的地面板、車內演出與略過動畫。
 *
 * 演出長度由目的地車內廣播的實測長度反推（`okinawaShuttleBusTimingPlan`），
 * 因此巴士停穩的時間點＝廣播講完＋0.4 秒收尾。狀態機與車內鏡頭都在
 * `features/okinawa/engine/okinawaShuttleBus.ts`；這裡只負責計時、
 * 每 0.1 秒推一次 UI，到站後呼叫 `onArrive` 讓頁面切換地圖。不碰 localStorage。
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { OkinawaShuttleBusDestinationId } from '../../../data/okinawa/shuttleBus';
import type { OkinawaSceneMapId } from '../engine/okinawaSceneMaps';
import {
  advanceShuttleBusRide,
  confirmShuttleBusBoarding,
  createShuttleBusIdle,
  isShuttleBusRideComplete,
  okinawaShuttleBusTimingPlan,
  type OkinawaShuttleBusPhase,
  type OkinawaShuttleBusTimingPlan,
} from '../engine/okinawaShuttleBus';

export interface OkinawaShuttleBusRideRequest {
  destination: OkinawaShuttleBusDestinationId;
  fromMapId: OkinawaSceneMapId;
  nonce: number;
  /** 本次演出的時間軸；依車內廣播是否真的開播決定用音檔長度或字幕估算。 */
  plan: OkinawaShuttleBusTimingPlan;
}

export interface OkinawaShuttleBusController {
  ride: OkinawaShuttleBusRideRequest | null;
  panelOpen: boolean;
  phase: OkinawaShuttleBusPhase;
  progress: number;
  /** 靠近巴士或點擊 3D 車體時開啟目的地面板。 */
  open: () => void;
  close: () => void;
  start: (
    destination: OkinawaShuttleBusDestinationId,
    fromMapId: OkinawaSceneMapId,
    plan?: OkinawaShuttleBusTimingPlan,
  ) => void;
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
    let state = confirmShuttleBusBoarding(
      createShuttleBusIdle(),
      ride.destination,
      ride.fromMapId,
      ride.plan,
    );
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

  const start = useCallback((
    destination: OkinawaShuttleBusDestinationId,
    fromMapId: OkinawaSceneMapId,
    plan?: OkinawaShuttleBusTimingPlan,
  ) => {
    nonce.current += 1;
    setPanelOpen(false);
    setProgress(0);
    setPhase('boarding');
    setRide({
      destination,
      fromMapId,
      nonce: nonce.current,
      plan: plan ?? okinawaShuttleBusTimingPlan(destination),
    });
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

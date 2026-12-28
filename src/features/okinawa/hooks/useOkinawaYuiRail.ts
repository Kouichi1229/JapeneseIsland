'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { OkinawaRailStationId } from '../../../data/okinawa/railStations';
import type { OkinawaRailBroadcastStatus } from '../audio/okinawaRailBroadcastController';
import {
  advanceRailTransition,
  beginRailSelection,
  confirmRailBoarding,
  createRailTransitionIdle,
  isRailTransitionComplete,
  type OkinawaRailTransitionPhase,
  type OkinawaRailTransitionState,
} from '../engine/okinawaRailRideTransition';
import {
  okinawaRailTimingPlan,
  type OkinawaRailTimingOptions,
  type OkinawaRailTimingPlan,
} from '../engine/okinawaRailTimeline';
import { useOkinawaRailBroadcastStatus } from './useOkinawaRailBroadcast';

export interface OkinawaRailRideRequest {
  from: OkinawaRailStationId;
  to: OkinawaRailStationId;
  nonce: number;
  /** 本次演出的時間軸；頁面依廣播是否真的開播決定要用音檔長度或字幕估算。 */
  plan: OkinawaRailTimingPlan;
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
  start: (from: OkinawaRailStationId, to: OkinawaRailStationId, options?: OkinawaRailTimingOptions) => void;
  skip: () => void;
}

const BROADCAST_FAILURES: readonly OkinawaRailBroadcastStatus[] = ['missing', 'blocked'];

/**
 * 購票上車的演出時鐘。
 *
 * 狀態機（idle → selecting → boarding → riding → arriving）與時間軸都在
 * `features/okinawa/engine/okinawaRailRideTransition.ts`；這裡只負責計時、
 * 每 0.1 秒推一次 UI 狀態，到站後呼叫 `onArrive` 讓頁面切換地圖。不碰 localStorage。
 *
 * 演出長度跟著目的地廣播走：列車停穩的時間點＝廣播講完＋0.4 秒收尾。
 * 廣播臨時失敗（缺檔／被瀏覽器擋下）時，剩餘時間立刻改用字幕估算的計畫，
 * 列車不會為了等一段沒聲音的廣播而卡住。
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
  const planRef = useRef<OkinawaRailTimingPlan | null>(null);
  const arriveRef = useRef(onArrive);
  const rideNonce = ride?.nonce ?? null;
  const broadcastStatus = useOkinawaRailBroadcastStatus();

  useEffect(() => {
    arriveRef.current = onArrive;
  }, [onArrive]);

  useEffect(() => {
    rideRef.current = ride;
    planRef.current = ride?.plan ?? null;
  }, [ride]);

  // 廣播失敗：把仍在跑的演出換成字幕估算長度（較短），最多只是提早到站。
  useEffect(() => {
    const current = rideRef.current;
    if (!current || current.plan.source === 'subtitle') return;
    if (!broadcastStatus || !BROADCAST_FAILURES.includes(broadcastStatus)) return;
    setRide({ ...current, plan: okinawaRailTimingPlan(current.to, { audio: false }) });
  }, [broadcastStatus]);

  useEffect(() => {
    const current = rideRef.current;
    if (!current) return;
    let state = confirmRailBoarding(
      beginRailSelection(createRailTransitionIdle(), current.from),
      current.to,
      current.plan,
    );
    let lastPainted = -1;
    let frame = 0;
    const startedAt = performance.now();
    const tick = () => {
      const elapsed = (performance.now() - startedAt) / 1000;
      const plan = planRef.current;
      if (plan && state.plan !== plan) {
        const rebased = confirmRailBoarding(
          beginRailSelection(createRailTransitionIdle(), current.from),
          current.to,
          plan,
        );
        state = advanceRailTransition(rebased, state.elapsed);
      }
      state = advanceRailTransition(state, elapsed - state.elapsed);
      // 每 0.1 秒才推一次 UI 狀態，避免整頁跟著 60fps 重繪。
      if (elapsed - lastPainted >= 0.1 || isRailTransitionComplete(state)) {
        lastPainted = elapsed;
        setTransition(state);
        setProgress(state.progress);
      }
      if (isRailTransitionComplete(state)) {
        rideRef.current = null;
        planRef.current = null;
        setRide(null);
        setParked(current.to);
        setTransition(createRailTransitionIdle());
        setProgress(0);
        arriveRef.current(current.to);
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
    // 只有換一趟車（nonce 改變）才重開時鐘；換計畫（廣播失敗）由 planRef 即時接手。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rideNonce]);

  const select = useCallback((from: OkinawaRailStationId) => {
    setProgress(0);
    setTransition(beginRailSelection(createRailTransitionIdle(), from));
  }, []);

  const cancel = useCallback(() => {
    setTransition(createRailTransitionIdle());
    setProgress(0);
  }, []);

  const start = useCallback((
    from: OkinawaRailStationId,
    to: OkinawaRailStationId,
    options?: OkinawaRailTimingOptions,
  ) => {
    nonce.current += 1;
    const resolved = okinawaRailTimingPlan(to, options);
    setProgress(0);
    setTransition(confirmRailBoarding(beginRailSelection(createRailTransitionIdle(), from), to, resolved));
    setRide({ from, to, nonce: nonce.current, plan: resolved });
  }, []);

  const skip = useCallback(() => {
    const current = rideRef.current;
    if (!current) return;
    rideRef.current = null;
    planRef.current = null;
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

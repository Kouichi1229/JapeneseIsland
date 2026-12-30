'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import type { OkinawaRailStationId } from '../../../../data/okinawa/railStations';
import type { OkinawaHandPropId } from '../../../../data/okinawa';
import type { CharacterAppearance } from '../../../../types';
import type { OkinawaRailRideRequest } from '../../../../features/okinawa/hooks/useOkinawaYuiRail';
import {
  advanceRailTransition,
  beginRailSelection,
  confirmRailBoarding,
  createRailTransitionIdle,
  railRideInteriorCameraPose,
  railTransitionTrainTransform,
  type OkinawaRailTransitionState,
} from '../../../../features/okinawa/engine/okinawaRailRideTransition';
import { createRailRide, railRideTrainTransform } from '../../../../features/okinawa/engine/okinawaYuiRailRide';
import type { OkinawaRailTimingPlan } from '../../../../features/okinawa/engine/okinawaRailTimeline';
import { OKINAWA_RAIL_STATION_PROGRESS } from '../../../../features/okinawa/engine/okinawaYuiRailPath';
import { YUI_RAIL_TRAIN_RIDE_OFFSET, yuiRailTrackPoseAt } from './yuiRailTrackCurve';
import { YuiRailTrain } from './OkinawaYuiRailTrain';
import { OkinawaRailCarInterior } from './OkinawaRailCarInterior';

/**
 * ゆいレール 列車本體＋乘車演出控制。
 *
 * 沒有乘車時列車停靠在 `parked` 車站，車廂可被滑鼠點擊（游標變 pointer）開啟路線圖。
 * 乘車時沿軌道加速、巡航、減速進站，相機切到車頭第一排「前面展望席」主觀視角，
 * 越過藍色絨布椅背、駕駛台與前擋風玻璃看著高架軌道向前延伸；演出結束後由頁面切換地圖。
 */
export function OkinawaRailRideTrain({
  ride,
  parked,
  showParked = true,
  appearance,
  handProp,
  onSelectTrain,
}: {
  ride: OkinawaRailRideRequest | null;
  parked: OkinawaRailStationId;
  /** 停靠中的列車只在目前地圖有車站時顯示。 */
  showParked?: boolean;
  appearance: CharacterAppearance;
  handProp: OkinawaHandPropId | null;
  /** 點擊 3D 車廂時開啟選站面板。 */
  onSelectTrain?: () => void;
}) {
  const group = useRef<THREE.Group>(null);
  const camera = useThree((state) => state.camera);
  const rideState = useRef<OkinawaRailTransitionState | null>(null);
  const rideKey = useRef<number | null>(null);
  const ridePlan = useRef<OkinawaRailTimingPlan | null>(null);
  const desired = useRef(new THREE.Vector3());
  const focus = useRef(new THREE.Vector3());
  const parkedTransform = useMemo(
    () => railRideTrainTransform(createRailRide(parked, parked)),
    [parked],
  );
  const canSelect = Boolean(onSelectTrain) && !ride && showParked;
  const setCursor = (value: string) => {
    if (typeof document !== 'undefined') document.body.style.cursor = value;
  };

  useEffect(() => () => setCursor(''), []);

  useFrame((_, delta) => {
    let transform = parkedTransform;
    if (ride) {
      if (rideKey.current !== ride.nonce) {
        rideKey.current = ride.nonce;
        ridePlan.current = ride.plan;
        const idle = createRailTransitionIdle();
        rideState.current = confirmRailBoarding(beginRailSelection(idle, ride.from), ride.to, ride.plan);
      } else if (ridePlan.current !== ride.plan) {
        // 廣播失敗時頁面會換成字幕估算的較短計畫；保留已跑秒數重新對齊。
        ridePlan.current = ride.plan;
        const elapsed = rideState.current?.elapsed ?? 0;
        const idle = createRailTransitionIdle();
        rideState.current = advanceRailTransition(
          confirmRailBoarding(beginRailSelection(idle, ride.from), ride.to, ride.plan),
          elapsed,
        );
      }
      const state = advanceRailTransition(rideState.current ?? createRailTransitionIdle(), delta);
      rideState.current = state;
      const pose = railRideInteriorCameraPose(state);
      transform = railTransitionTrainTransform(state) ?? parkedTransform;
      if (pose) {
        desired.current.set(pose.x, pose.y, pose.z);
        focus.current.set(pose.lookX, pose.lookY, pose.lookZ);
        camera.position.lerp(desired.current, 1 - Math.exp(-delta * 7));
        camera.lookAt(focus.current);
      }
    } else {
      rideKey.current = null;
      ridePlan.current = null;
      rideState.current = null;
    }
    if (!group.current) return;
    group.current.visible = Boolean(ride) || showParked;
    // 列車與高架樑共用同一條 CatmullRomCurve3：位置、朝向與爬坡俯仰都查曲線。
    const reverse = ride
      ? OKINAWA_RAIL_STATION_PROGRESS[ride.to] < OKINAWA_RAIL_STATION_PROGRESS[ride.from]
      : false;
    const pose = yuiRailTrackPoseAt(transform.pathProgress, reverse);
    group.current.position.set(pose.x, pose.y + YUI_RAIL_TRAIN_RIDE_OFFSET, pose.z);
    group.current.rotation.set(pose.pitch, pose.heading, 0, 'YXZ');
  });

  const stopPointer = (event: ThreeEvent<PointerEvent>) => event.stopPropagation();
  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    if (canSelect) onSelectTrain?.();
  };

  return <group
    ref={group}
    position={[parkedTransform.x, parkedTransform.y, parkedTransform.z]}
    rotation={[0, parkedTransform.heading, 0]}
    onClick={canSelect ? handleClick : undefined}
    onPointerOver={canSelect ? (event) => { stopPointer(event); setCursor('pointer'); } : undefined}
    onPointerOut={canSelect ? () => setCursor('') : undefined}
  >
    <YuiRailTrain />
    {ride && <OkinawaRailCarInterior />}
  </group>;
}

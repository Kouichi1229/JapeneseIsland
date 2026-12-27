'use client';

import { Suspense, useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import type { OkinawaRailStationId } from '../../../../data/okinawa/railStations';
import type { OkinawaHandPropId } from '../../../../data/okinawa';
import type { CharacterAppearance } from '../../../../types';
import CharacterModel from '../../../world/CharacterModel';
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
import { YuiRailTrain } from './OkinawaYuiRailTrain';
import { OkinawaRailCarInterior } from './OkinawaRailCarInterior';

const PASSENGER_SCALE = 0.5;

/**
 * ゆいレール 列車本體＋乘車演出控制。
 *
 * 沒有乘車時列車停靠在 `parked` 車站，車廂可被滑鼠點擊（游標變 pointer）開啟路線圖。
 * 乘車時沿軌道加速、巡航、減速進站，相機切到前車廂的車窗側視角，
 * 同時顯示車廂內裝、乘客角色與窗外流動街景；演出結束後由頁面切換地圖。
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
  const desired = useRef(new THREE.Vector3());
  const focus = useRef(new THREE.Vector3());
  const passengerState = useRef({ moving: false });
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
        const idle = createRailTransitionIdle();
        rideState.current = confirmRailBoarding(beginRailSelection(idle, ride.from), ride.to);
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
      rideState.current = null;
    }
    if (!group.current) return;
    group.current.visible = Boolean(ride) || showParked;
    group.current.position.set(transform.x, transform.y, transform.z);
    group.current.rotation.y = transform.heading;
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
    {ride && <group position={[0.38, 0.08, 1.45]} rotation={[0, Math.PI / 2, 0]} scale={PASSENGER_SCALE}>
      <Suspense fallback={null}>
        <CharacterModel appearance={appearance} handProp={handProp} pose="sit" showPet={false} stateRef={passengerState} />
      </Suspense>
    </group>}
  </group>;
}

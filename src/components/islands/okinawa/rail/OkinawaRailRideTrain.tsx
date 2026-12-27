'use client';

import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { OkinawaRailStationId } from '../../../../data/okinawa/railStations';
import type { OkinawaRailRideRequest } from '../../../../features/okinawa/hooks/useOkinawaYuiRail';
import {
  advanceRailRide,
  createRailRide,
  railRideCameraPose,
  railRideTrainTransform,
  type OkinawaRailRideState,
} from '../../../../features/okinawa/engine/okinawaYuiRailRide';
import { YuiRailTrain } from './OkinawaYuiRailTrain';

/**
 * ゆいレール 列車本體＋行駛演出控制。
 *
 * 沒有乘車時列車停靠在 `parked` 車站；乘車時沿軌道曲線加速、巡航、減速進站，
 * 同時把相機切到列車側後方隨行視角，演出結束後回到原本的跟隨相機控制。
 */
export function OkinawaRailRideTrain({
  ride,
  parked,
  showParked = true,
}: {
  ride: OkinawaRailRideRequest | null;
  parked: OkinawaRailStationId;
  /** 停靠中的列車只在目前地圖有車站時顯示。 */
  showParked?: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const camera = useThree((state) => state.camera);
  const rideState = useRef<OkinawaRailRideState | null>(null);
  const rideKey = useRef<number | null>(null);
  const desired = useRef(new THREE.Vector3());
  const focus = useRef(new THREE.Vector3());
  const parkedTransform = useMemo(
    () => railRideTrainTransform(createRailRide(parked, parked)),
    [parked],
  );

  useFrame((_, delta) => {
    let transform = parkedTransform;
    if (ride) {
      if (rideKey.current !== ride.nonce) {
        rideKey.current = ride.nonce;
        rideState.current = createRailRide(ride.from, ride.to);
      }
      const state = advanceRailRide(rideState.current ?? createRailRide(ride.from, ride.to), delta);
      rideState.current = state;
      transform = railRideTrainTransform(state);
      const pose = railRideCameraPose(state);
      desired.current.set(pose.x, pose.y, pose.z);
      focus.current.set(pose.lookX, pose.lookY, pose.lookZ);
      camera.position.lerp(desired.current, 1 - Math.exp(-delta * 6));
      camera.lookAt(focus.current);
    } else {
      rideKey.current = null;
      rideState.current = null;
    }
    if (!group.current) return;
    group.current.visible = Boolean(ride) || showParked;
    group.current.position.set(transform.x, transform.y, transform.z);
    group.current.rotation.y = transform.heading;
  });

  return <group
    ref={group}
    position={[parkedTransform.x, parkedTransform.y, parkedTransform.z]}
    rotation={[0, parkedTransform.heading, 0]}
  >
    <YuiRailTrain />
  </group>;
}

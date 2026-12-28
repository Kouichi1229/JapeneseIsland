'use client';

/**
 * 接駁巴士車內乘車過場：把相機放進中後排乘客座位，
 * 依引擎時間軸（長度由目的地廣播反推）推進車內主觀鏡頭與車身晃動。
 *
 * 內裝由外殼、藍色高背座椅與流動窗景三個檔案組成；本檔只負責鏡頭與時間軸，
 * 這一層不含任何 UI（字幕與略過按鈕在 `SenagaShuttleBusOverlay`）。
 */
import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import type { Group } from 'three';
import type { OkinawaShuttleBusRideRequest } from '../../../../features/okinawa/hooks/useOkinawaShuttleBus';
import {
  advanceShuttleBusRide,
  confirmShuttleBusBoarding,
  createShuttleBusIdle,
  shuttleBusInteriorCameraPose,
  shuttleBusSway,
  type OkinawaShuttleBusRideState,
  type OkinawaShuttleBusTimingPlan,
} from '../../../../features/okinawa/engine/okinawaShuttleBus';
import { SenagaShuttleBusShell } from './SenagaShuttleBusShell';
import { SenagaShuttleBusSeats } from './SenagaShuttleBusSeats';
import { SenagaShuttleBusScenery } from './SenagaShuttleBusScenery';

export function SenagaShuttleBusInterior({ ride }: { ride: OkinawaShuttleBusRideRequest | null }) {
  const group = useRef<Group>(null);
  const camera = useThree((state) => state.camera);
  const rideState = useRef<OkinawaShuttleBusRideState | null>(null);
  const rideKey = useRef<number | null>(null);
  const ridePlan = useRef<OkinawaShuttleBusTimingPlan | null>(null);

  useFrame((_, delta) => {
    if (!ride) {
      rideKey.current = null;
      ridePlan.current = null;
      rideState.current = null;
      return;
    }
    if (rideKey.current !== ride.nonce) {
      rideKey.current = ride.nonce;
      ridePlan.current = ride.plan;
      rideState.current = confirmShuttleBusBoarding(
        createShuttleBusIdle(),
        ride.destination,
        ride.fromMapId,
        ride.plan,
      );
    } else if (ridePlan.current !== ride.plan) {
      // 換成字幕估算的較短計畫時保留已跑秒數，鏡頭不會跳回起點。
      ridePlan.current = ride.plan;
      const elapsed = rideState.current?.elapsed ?? 0;
      rideState.current = advanceShuttleBusRide(
        confirmShuttleBusBoarding(createShuttleBusIdle(), ride.destination, ride.fromMapId, ride.plan),
        elapsed,
      );
    }
    const next = advanceShuttleBusRide(rideState.current ?? createShuttleBusIdle(), delta);
    rideState.current = next;
    const pose = shuttleBusInteriorCameraPose(next);
    if (pose) {
      camera.position.set(pose.x, pose.y, pose.z);
      camera.lookAt(pose.lookX, pose.lookY, pose.lookZ);
    }
    if (group.current) {
      const sway = shuttleBusSway(next);
      group.current.position.y = sway.y;
      group.current.rotation.z = sway.roll;
    }
  });

  if (!ride) return null;
  return <group ref={group}>
    <SenagaShuttleBusShell />
    <SenagaShuttleBusSeats />
    <SenagaShuttleBusScenery />
  </group>;
}

export default SenagaShuttleBusInterior;

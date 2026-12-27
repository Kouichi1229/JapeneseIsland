'use client';

import { Suspense, useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import CharacterModel from '../../world/CharacterModel';
import { OKINAWA_LEVELS, type OkinawaHandPropId, type OkinawaLevelId } from '../../../data/okinawa';
import { OKINAWA_WALK_START } from '../../../data/okinawaRoute';
import {
  OKINAWA_SANDBOX_RADIUS,
  OKINAWA_WALK_SURFACE,
  okinawaHeightAt,
} from '../../../features/okinawa/engine/okinawaWalkSurface';
import {
  OKINAWA_CAMERA,
  clampOkinawaCameraDistance,
  clampOkinawaCameraPitch,
  okinawaCameraClearDistance,
  okinawaCameraOffset,
  okinawaCameraSafeY,
  okinawaCameraYawBehind,
} from '../../../features/okinawa/engine/okinawaFollowCamera';
import { okinawaNpcTeleport } from '../../../features/okinawa/engine/okinawaRadarTargets';
import { railStationDoorPoint } from '../../../features/okinawa/engine/okinawaYuiRailPlatform';
import { nearestOkinawaCasualNpc } from '../../../features/okinawa/travelChats/casualNpcProximity';
import { OKINAWA_NORMAL_WALK_SPEED } from '../../../features/okinawa/engine/okinawaWorldSpeed';
import { OKINAWA_RAIL_PLATFORM_Y } from '../../../features/okinawa/engine/okinawaYuiRailLayout';
import { OKINAWA_RAIL_STATIONS } from '../../../data/okinawa/railStations';
import { findNearest, type WalkTarget } from '../../../features/world/engine/walkSurface';
import type { CharacterAppearance } from '../../../types';

export const SANDBOX_RADIUS = OKINAWA_SANDBOX_RADIUS;
const NEAR_DISTANCE = 2.2;
const MOVE_SPEED = OKINAWA_NORMAL_WALK_SPEED;

/** 可互動村民的感應圈：半徑沿用原本的 2.2m。 */
const NEAR_TARGETS: WalkTarget[] = OKINAWA_LEVELS
  .filter((level) => level.implemented)
  .map((level) => ({ id: level.id, x: level.npcPosition[0], z: level.npcPosition[1], radius: NEAR_DISTANCE }));

export type OkinawaTeleportRequest = { x: number; z: number; yaw: number; nonce: number } | null;

/** 三座單軌車站的乘車感應圈：站在月台踏面上靠近車門／售票機才會亮起提示。 */
const RAIL_PROMPT_TARGETS: WalkTarget[] = OKINAWA_RAIL_STATIONS.map((station) => ({
  id: station.id,
  x: railStationDoorPoint(station.id).x,
  z: railStationDoorPoint(station.id).z,
  radius: 2.6,
}));

export default function PlayerRig({
  appearance,
  handProp,
  virtualMoveRef,
  onNearChange,
  focusRequest,
  teleportRequest,
  onNearRailChange,
  onNearCasualChange,
  rideActive,
}: {
  appearance: CharacterAppearance;
  handProp: OkinawaHandPropId | null;
  virtualMoveRef: React.MutableRefObject<{ x: number; y: number }>;
  onNearChange: (levelId: string | null) => void;
  /** 點關卡清單「前往」時把角色帶到該村民前方。 */
  focusRequest: { id: OkinawaLevelId; nonce: number } | null;
  /** 導覽雷達的快捷傳送（景點或村民）。 */
  teleportRequest: OkinawaTeleportRequest;
  /** 站上月台且靠近車門／售票機時回報車站 ID。 */
  onNearRailChange: (stationId: string | null) => void;
  /** 靠近 12 位自由對話 NPC 之一時回報其 ID（慢步老奶奶用即時巡邏座標）。 */
  onNearCasualChange: (npcId: string | null) => void;
  /** ゆいレール行駛演出期間：角色收進車廂、交出相機控制權。 */
  rideActive: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const stateRef = useRef({ moving: false });
  const position = useRef(new THREE.Vector3(OKINAWA_WALK_START[0], 0, OKINAWA_WALK_START[1]));
  const yaw = useRef(Math.PI);
  const cameraYaw = useRef(0);
  const cameraPitch = useRef<number>(OKINAWA_CAMERA.defaultPitch);
  const cameraDistance = useRef<number>(OKINAWA_CAMERA.defaultDistance);
  const snapCamera = useRef(true);
  const keys = useRef<Record<string, boolean>>({});
  const nearestRef = useRef<string | null>(null);
  const nearestRailRef = useRef<string | null>(null);
  const nearestCasualRef = useRef<string | null>(null);
  const desiredCamera = useRef(new THREE.Vector3());
  const { camera, gl } = useThree();

  const placePlayer = (x: number, z: number, facing: number) => {
    position.current.set(x, 0, z);
    yaw.current = facing;
    cameraYaw.current = okinawaCameraYawBehind(facing);
    cameraPitch.current = OKINAWA_CAMERA.defaultPitch;
    snapCamera.current = true;
  };

  useEffect(() => {
    if (!focusRequest) return;
    const target = okinawaNpcTeleport(focusRequest.id);
    placePlayer(target.x, target.z, target.yaw);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusRequest?.nonce, focusRequest?.id]);

  useEffect(() => {
    if (!teleportRequest) return;
    placePlayer(teleportRequest.x, teleportRequest.z, teleportRequest.yaw);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teleportRequest?.nonce]);

  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
        keys.current[key] = true;
        if (key.startsWith('arrow')) event.preventDefault();
      }
    };
    const up = (event: KeyboardEvent) => { keys.current[event.key.toLowerCase()] = false; };
    const blur = () => { keys.current = {}; };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', blur);
    };
  }, []);

  // 跟隨相機操作：單指／滑鼠拖曳旋轉水平角與俯角，雙指縮放或滾輪調整距離。
  useEffect(() => {
    const canvas = gl.domElement;
    const pointers = new Map<number, { x: number; y: number }>();
    const spreadOf = () => {
      const [a, b] = Array.from(pointers.values());
      return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
    };
    let pinch = 0;

    const onDown = (event: PointerEvent) => {
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (pointers.size === 2) pinch = spreadOf();
    };
    const onMove = (event: PointerEvent) => {
      const previous = pointers.get(event.pointerId);
      if (!previous) return;
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (pointers.size === 1) {
        cameraYaw.current -= (event.clientX - previous.x) * 0.006;
        cameraPitch.current = clampOkinawaCameraPitch(cameraPitch.current + (event.clientY - previous.y) * 0.005);
        return;
      }
      const spread = spreadOf();
      if (pinch > 0 && spread > 0) {
        cameraDistance.current = clampOkinawaCameraDistance(cameraDistance.current * (pinch / spread));
      }
      pinch = spread;
    };
    const onUp = (event: PointerEvent) => {
      pointers.delete(event.pointerId);
      if (pointers.size < 2) pinch = 0;
    };
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      cameraDistance.current = clampOkinawaCameraDistance(cameraDistance.current + event.deltaY * 0.01);
    };

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      canvas.removeEventListener('wheel', onWheel);
    };
  }, [gl]);

  useFrame((state, delta) => {
    if (rideActive) {
      if (group.current && group.current.visible) group.current.visible = false;
      if (nearestRef.current !== null) {
        nearestRef.current = null;
        onNearChange(null);
      }
      if (nearestRailRef.current !== null) {
        nearestRailRef.current = null;
        onNearRailChange(null);
      }
      if (nearestCasualRef.current !== null) {
        nearestCasualRef.current = null;
        onNearCasualChange(null);
      }
      return;
    }
    if (group.current && !group.current.visible) group.current.visible = true;

    const cameraOffset = okinawaCameraOffset(cameraYaw.current);
    const forwardX = -cameraOffset.x;
    const forwardZ = -cameraOffset.z;
    const rightX = cameraOffset.z;
    const rightZ = -cameraOffset.x;

    let intentForward = 0;
    let intentRight = 0;
    if (keys.current.w || keys.current.arrowup) intentForward += 1;
    if (keys.current.s || keys.current.arrowdown) intentForward -= 1;
    if (keys.current.d || keys.current.arrowright) intentRight += 1;
    if (keys.current.a || keys.current.arrowleft) intentRight -= 1;
    const analog = virtualMoveRef.current;
    intentForward += -analog.y;
    intentRight += analog.x;

    const magnitude = Math.hypot(intentForward, intentRight);
    const moving = magnitude > 0.08;
    stateRef.current.moving = moving;

    if (moving) {
      const nx = (forwardX * intentForward + rightX * intentRight) / Math.max(magnitude, 1);
      const nz = (forwardZ * intentForward + rightZ * intentRight) / Math.max(magnitude, 1);
      const next = OKINAWA_WALK_SURFACE.resolve(
        position.current.x,
        position.current.z,
        position.current.x + nx * MOVE_SPEED * delta,
        position.current.z + nz * MOVE_SPEED * delta,
      );
      position.current.x = next.x;
      position.current.z = next.z;
      const targetYaw = Math.atan2(nx, nz);
      let diff = targetYaw - yaw.current;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      yaw.current += diff * Math.min(1, delta * 10);
    }

    const groundY = okinawaHeightAt(position.current.x, position.current.z);
    if (group.current) {
      group.current.position.set(position.current.x, groundY, position.current.z);
      group.current.rotation.y = yaw.current;
    }

    const offset = okinawaCameraOffset(cameraYaw.current);
    const distance = okinawaCameraClearDistance(
      position.current.x,
      position.current.z,
      offset.x,
      offset.z,
      clampOkinawaCameraDistance(cameraDistance.current),
    );
    const pitch = clampOkinawaCameraPitch(cameraPitch.current);
    const targetY = groundY + OKINAWA_CAMERA.focusHeight;
    const flat = distance * Math.cos(pitch);
    const desired = desiredCamera.current.set(
      position.current.x + offset.x * flat,
      okinawaCameraSafeY(
        position.current.x + offset.x * flat,
        position.current.z + offset.z * flat,
        targetY + Math.sin(pitch) * distance,
      ),
      position.current.z + offset.z * flat,
    );
    if (snapCamera.current) {
      camera.position.copy(desired);
      snapCamera.current = false;
    } else {
      camera.position.lerp(desired, 1 - Math.exp(-delta * 7));
    }
    camera.lookAt(position.current.x, targetY, position.current.z);

    const nearest = findNearest(position.current, NEAR_TARGETS)?.id ?? null;
    if (nearest !== nearestRef.current) {
      nearestRef.current = nearest;
      onNearChange(nearest);
    }

    // 單軌月台：只有站在 2m 高的月台踏面上才算，地面上的行人不會誤觸。
    const onPlatform = groundY >= OKINAWA_RAIL_PLATFORM_Y - 0.02;
    const nearestRail = onPlatform ? findNearest(position.current, RAIL_PROMPT_TARGETS)?.id ?? null : null;
    if (nearestRail !== nearestRailRef.current) {
      nearestRailRef.current = nearestRail;
      onNearRailChange(nearestRail);
    }

    // 自由對話 NPC：老奶奶沿步道巡邏，因此每幀用同一個巡邏函式算即時座標。
    const nearestCasual = nearestOkinawaCasualNpc(
      position.current.x,
      position.current.z,
      state.clock.elapsedTime,
    );
    if (nearestCasual !== nearestCasualRef.current) {
      nearestCasualRef.current = nearestCasual;
      onNearCasualChange(nearestCasual);
    }
  });

  return <group ref={group}>
    <Suspense fallback={null}>
      <CharacterModel appearance={appearance} handProp={handProp} stateRef={stateRef} />
    </Suspense>
  </group>;
}

'use client';

import { Suspense, useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import CharacterModel from '../../world/CharacterModel';
import { OKINAWA_LEVELS, type OkinawaHandPropId, type OkinawaLevelId } from '../../../data/okinawa';
import { OKINAWA_WALK_START } from '../../../data/okinawaRoute';
import { OKINAWA_SANDBOX_RADIUS } from '../../../features/okinawa/engine/okinawaWalkSurface';
import {
  OKINAWA_CAMERA,
  clampOkinawaCameraDistance,
  clampOkinawaCameraPitch,
  okinawaCameraClearDistance,
  okinawaCameraOffset,
  okinawaCameraSafeY,
  okinawaCameraYawBehind,
} from '../../../features/okinawa/engine/okinawaFollowCamera';
import { isInsideShuriCastleHall } from '../../../features/okinawa/engine/okinawaShuriCastle';
import { railStationDoorPoint } from '../../../features/okinawa/engine/okinawaYuiRailPlatform';
import { nearestOkinawaCasualNpc } from '../../../features/okinawa/travelChats/casualNpcProximity';
import { isNearShavedIceOnMap } from '../../../features/okinawa/engine/okinawaShavedIceStand';
import type { OkinawaShavedIceFlavorId } from '../../../data/okinawa/shavedIce';
import { OKINAWA_NORMAL_WALK_SPEED } from '../../../features/okinawa/engine/okinawaWorldSpeed';
import { OKINAWA_RAIL_PLATFORM_Y } from '../../../features/okinawa/engine/okinawaYuiRailLayout';
import { OKINAWA_RAIL_STATION_IDS, type OkinawaRailStationId } from '../../../data/okinawa/railStations';
import {
  createOkinawaSceneWalkSurface,
  isOkinawaSceneBlocked,
  sceneMapForCasualNpc,
  sceneMapForLevel,
  sceneMapStation,
  type OkinawaSceneMapId,
} from '../../../features/okinawa/engine/okinawaSceneMaps';
import { moveAlongOkinawaSurface } from '../../../features/okinawa/engine/okinawaLocomotion';
import {
  okinawaDialogueCameraPose,
  okinawaDialogueFocusPoint,
  type OkinawaDialogueFocusPoint,
} from '../../../features/okinawa/engine/okinawaDialogueFocus';
import { pickOkinawaGroundPoint } from './okinawaGroundPick';
import { OKINAWA_PLAYER_TRACKER } from './okinawaPlayerTracker';
import { useOkinawaCameraControls } from './useOkinawaCameraControls';
import { useOkinawaWalkKeys } from './useOkinawaWalkKeys';
import { useOkinawaRigPlacement } from './useOkinawaRigPlacement';
import { useOkinawaSittingSeat } from './useOkinawaSittingSeat';
import OkinawaBenchHitboxes from './OkinawaBenchHitboxes';
import {
  nearestOkinawaBench,
  okinawaBenchesForMap,
  okinawaBenchSeatPose,
} from '../../../features/okinawa/engine/okinawaBenchSeat';
import type { OkinawaBenchController } from '../../../features/okinawa/hooks/useOkinawaBenchSitting';
import { findNearest, type WalkTarget } from '../../../features/world/engine/walkSurface';
import type { CharacterAppearance } from '../../../types';

export const SANDBOX_RADIUS = OKINAWA_SANDBOX_RADIUS;
const NEAR_DISTANCE = 2.2;
const MOVE_SPEED = OKINAWA_NORMAL_WALK_SPEED;
const CLICK_STOP_DISTANCE = 0.14;
/** 乘車演出時把玩家追蹤座標推到島外，讓所有靠近感應（問候氣泡、提示牌）暫時關閉。 */
const RIDE_TRACKER_XZ = 1000;

/** 可互動村民的感應圈：半徑沿用原本的 2.2m。 */
const NEAR_TARGETS: WalkTarget[] = OKINAWA_LEVELS
  .filter((level) => level.implemented)
  .map((level) => ({ id: level.id, x: level.npcPosition[0], z: level.npcPosition[1], radius: NEAR_DISTANCE }));

/** 三座單軌車站的乘車感應圈：站在月台踏面上靠近車門／售票機才會亮起提示。 */
const RAIL_PROMPT_TARGETS: WalkTarget[] = OKINAWA_RAIL_STATION_IDS.map((stationId: OkinawaRailStationId) => {
  const door = railStationDoorPoint(stationId);
  return { id: stationId, x: door.x, z: door.z, radius: 2.6 };
});

export type OkinawaTeleportRequest = { x: number; z: number; yaw: number; nonce: number } | null;

export default function PlayerRig({
  appearance,
  handProp,
  heldShavedIce,
  virtualMoveRef,
  onNearChange,
  focusRequest,
  teleportRequest,
  onNearRailChange,
  onNearCasualChange,
  onNearShavedIceChange,
  rideActive,
  mapId,
  dialogueFocusId,
  bench,
}: {
  appearance: CharacterAppearance;
  handProp: OkinawaHandPropId | null;
  /** 右手拿著的刨冰口味；切換地圖時仍持續拿在手上。 */
  heldShavedIce: OkinawaShavedIceFlavorId | null;
  virtualMoveRef: React.MutableRefObject<{ x: number; y: number }>;
  onNearChange: (levelId: string | null) => void;
  /** 點關卡清單「前往」時把角色帶到該村民前方。 */
  focusRequest: { id: OkinawaLevelId; nonce: number } | null;
  /** 導覽雷達的快捷傳送（景點或村民）。 */
  teleportRequest: OkinawaTeleportRequest;
  /** 站上月台且靠近車門／售票機時回報車站 ID。 */
  onNearRailChange: (stationId: string | null) => void;
  /** 靠近自由對話 NPC 時回報其 ID（慢步老奶奶用即時巡邏座標）。 */
  onNearCasualChange: (npcId: string | null) => void;
  /** 走到瀬長島刨冰攤車窗口前時回報 true。 */
  onNearShavedIceChange: (near: boolean) => void;
  /** ゆいレール行駛演出期間：角色收進車廂、交出相機控制權。 */
  rideActive: boolean;
  /** 目前載入的獨立分區地圖。 */
  mapId: OkinawaSceneMapId;
  /** 對話面板對焦的 NPC ID。 */
  dialogueFocusId: string | null;
  /** 長椅坐下狀態：靠近提示、點擊坐下與起身都由這裡驅動。 */
  bench: OkinawaBenchController;
}) {
  const group = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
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
  const nearestShavedIceRef = useRef(false);

  /** 只有狀態真的改變時才回報，避免每一幀都觸發 React 重新渲染。 */
  const setCasualNear = (npcId: string | null) => {
    if (npcId === nearestCasualRef.current) return;
    nearestCasualRef.current = npcId;
    onNearCasualChange(npcId);
  };
  const setShavedIceNear = (near: boolean) => {
    if (near === nearestShavedIceRef.current) return;
    nearestShavedIceRef.current = near;
    onNearShavedIceChange(near);
  };
  const moveTarget = useRef<{ x: number; z: number } | null>(null);
  const dialogueBlend = useRef(0);
  const dialogueFocusRef = useRef<OkinawaDialogueFocusPoint | null>(null);
  const desiredCamera = useRef(new THREE.Vector3());
  const lookGoal = useRef(new THREE.Vector3(OKINAWA_WALK_START[0], 1.2, OKINAWA_WALK_START[1]));
  const lookSmooth = useRef(new THREE.Vector3(OKINAWA_WALK_START[0], 1.2, OKINAWA_WALK_START[1]));
  const dialogueCamera = useRef(new THREE.Vector3());
  const dialogueLook = useRef(new THREE.Vector3());
  const { camera, gl } = useThree();

  const surface = useMemo(() => createOkinawaSceneWalkSurface(mapId), [mapId]);
  const nearTargets = useMemo(() => NEAR_TARGETS.filter((target) => sceneMapForLevel(target.id as OkinawaLevelId) === mapId), [mapId]);
  const railTargets = useMemo(() => {
    const station = sceneMapStation(mapId);
    return station ? RAIL_PROMPT_TARGETS.filter((target) => target.id === station.id) : [];
  }, [mapId]);
  useOkinawaRigPlacement({ position, yaw, cameraYaw, cameraPitch, snapCamera, moveTarget, ring, focusRequest, teleportRequest, mapId });
  useOkinawaWalkKeys(keys, !rideActive);
  const benches = useMemo(() => okinawaBenchesForMap(mapId), [mapId]);
  const nearestBenchRef = useRef<string | null>(null);
  useOkinawaSittingSeat({ bench, mapId, position, yaw, cameraYaw, cameraPitch, snapCamera, moveTarget, ring, movingState: stateRef });

  useOkinawaCameraControls(
    gl,
    { yaw: cameraYaw, pitch: cameraPitch, distance: cameraDistance },
    (ndcX, ndcY) => {
      if (rideActive) return;
      const hit = pickOkinawaGroundPoint(camera, ndcX, ndcY, mapId);
      if (hit) moveTarget.current = { x: hit.x, z: hit.z };
    },
    !rideActive,
  );

  useFrame((state, delta) => {
    if (rideActive) {
      if (group.current && group.current.visible) group.current.visible = false;
      if (ring.current) ring.current.visible = false;
      dialogueBlend.current = 0;
      // 乘車演出時角色不在島上，把追蹤座標推到很遠處，路人問候氣泡才不會留在月台上。
      OKINAWA_PLAYER_TRACKER.x = RIDE_TRACKER_XZ;
      OKINAWA_PLAYER_TRACKER.z = RIDE_TRACKER_XZ;
      if (nearestRef.current !== null) { nearestRef.current = null; onNearChange(null); }
      if (nearestRailRef.current !== null) { nearestRailRef.current = null; onNearRailChange(null); }
      setCasualNear(null);
      setShavedIceNear(false);
      if (bench.sittingSpot) bench.stand();
      if (nearestBenchRef.current !== null) { nearestBenchRef.current = null; bench.setNearBenchId(null); }
      return;
    }
    if (group.current && !group.current.visible) group.current.visible = true;

    const focus = dialogueFocusId ? okinawaDialogueFocusPoint(dialogueFocusId, state.clock.elapsedTime) : null;
    if (focus) dialogueFocusRef.current = focus;
    dialogueBlend.current += ((focus ? 1 : 0) - dialogueBlend.current) * Math.min(1, delta * 6);
    const inDialogue = Boolean(focus) || dialogueBlend.current > 0.02;
    if (inDialogue) moveTarget.current = null;

    const cameraOffset = okinawaCameraOffset(cameraYaw.current);
    const forwardX = -cameraOffset.x;
    const forwardZ = -cameraOffset.z;
    const rightX = cameraOffset.z;
    const rightZ = -cameraOffset.x;

    let intentForward = 0;
    let intentRight = 0;
    if (!inDialogue) {
      if (keys.current.w || keys.current.arrowup) intentForward += 1;
      if (keys.current.s || keys.current.arrowdown) intentForward -= 1;
      if (keys.current.d || keys.current.arrowright) intentRight += 1;
      if (keys.current.a || keys.current.arrowleft) intentRight -= 1;
      const analog = virtualMoveRef.current;
      intentForward += -analog.y;
      intentRight += analog.x;
    }

    const magnitude = Math.hypot(intentForward, intentRight);
    const wantsMove = magnitude > 0.08 || Boolean(moveTarget.current);
    if (bench.sittingSpot && wantsMove && !inDialogue) {
      bench.stand();
      return;
    }
    const sittingPose = bench.sittingSpot ? okinawaBenchSeatPose(bench.sittingSpot) : null;
    if (sittingPose) {
      position.current.set(sittingPose.x, 0, sittingPose.z);
      yaw.current = sittingPose.yaw;
      moveTarget.current = null;
    }

    let moving = false;
    let facingX = 0;
    let facingZ = 0;

    if (magnitude > 0.08) {
      moveTarget.current = null;
      const nx = (forwardX * intentForward + rightX * intentRight) / Math.max(magnitude, 1);
      const nz = (forwardZ * intentForward + rightZ * intentRight) / Math.max(magnitude, 1);
      const step = moveAlongOkinawaSurface(
        surface,
        position.current.x,
        position.current.z,
        position.current.x + nx * MOVE_SPEED * delta,
        position.current.z + nz * MOVE_SPEED * delta,
      );
      position.current.x = step.x;
      position.current.z = step.z;
      facingX = nx;
      facingZ = nz;
      moving = true;
    } else if (moveTarget.current && !inDialogue) {
      const dx = moveTarget.current.x - position.current.x;
      const dz = moveTarget.current.z - position.current.z;
      const distance = Math.hypot(dx, dz);
      if (distance <= CLICK_STOP_DISTANCE) {
        moveTarget.current = null;
      } else {
        const nx = dx / distance;
        const nz = dz / distance;
        const stepLength = Math.min(distance, MOVE_SPEED * delta);
        const step = moveAlongOkinawaSurface(
          surface,
          position.current.x,
          position.current.z,
          position.current.x + nx * stepLength,
          position.current.z + nz * stepLength,
        );
        position.current.x = step.x;
        position.current.z = step.z;
        if (step.blocked) moveTarget.current = null;
        facingX = nx;
        facingZ = nz;
        moving = true;
      }
    }
    stateRef.current.moving = moving;

    if (moving && (facingX !== 0 || facingZ !== 0)) {
      const targetYaw = Math.atan2(facingX, facingZ);
      let diff = targetYaw - yaw.current;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      yaw.current += diff * Math.min(1, delta * 10);
    }

    const groundY = sittingPose ? sittingPose.y : surface.heightAt(position.current.x, position.current.z);
    OKINAWA_PLAYER_TRACKER.x = position.current.x;
    OKINAWA_PLAYER_TRACKER.z = position.current.z;
    if (group.current) {
      group.current.position.set(position.current.x, groundY, position.current.z);
      group.current.rotation.y = yaw.current;
    }
    if (ring.current) {
      if (moveTarget.current) {
        const target = moveTarget.current;
        ring.current.visible = true;
        ring.current.position.set(target.x, surface.heightAt(target.x, target.z) + 0.035, target.z);
        ring.current.scale.setScalar(1 + Math.sin(state.clock.elapsedTime * 4.2) * 0.08);
      } else {
        ring.current.visible = false;
      }
    }

    const blockedByMap = (x: number, z: number, radius: number) => isOkinawaSceneBlocked(mapId, x, z, radius);
    const offset = okinawaCameraOffset(cameraYaw.current);
    const distance = okinawaCameraClearDistance(
      position.current.x,
      position.current.z,
      offset.x,
      offset.z,
      clampOkinawaCameraDistance(
        cameraDistance.current,
        isInsideShuriCastleHall(position.current.x, position.current.z),
      ),
      blockedByMap,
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
    const look = lookGoal.current.set(position.current.x, targetY, position.current.z);

    const dialogueFocus = dialogueFocusRef.current;
    if (dialogueBlend.current > 0.001 && dialogueFocus) {
      const pose = okinawaDialogueCameraPose(dialogueFocus, position.current.x, position.current.z);
      dialogueCamera.current.set(pose.x, okinawaCameraSafeY(pose.x, pose.z, pose.y), pose.z);
      dialogueLook.current.set(pose.lookX, pose.lookY, pose.lookZ);
      desired.lerp(dialogueCamera.current, dialogueBlend.current);
      look.lerp(dialogueLook.current, dialogueBlend.current);
    }

    if (snapCamera.current) {
      camera.position.copy(desired);
      lookSmooth.current.copy(look);
      snapCamera.current = false;
    } else {
      camera.position.lerp(desired, 1 - Math.exp(-delta * 7));
      lookSmooth.current.lerp(look, 1 - Math.exp(-delta * 9));
    }
    camera.lookAt(lookSmooth.current);

    const nearest = findNearest(position.current, nearTargets)?.id ?? null;
    if (nearest !== nearestRef.current) {
      nearestRef.current = nearest;
      onNearChange(nearest);
    }

    // 單軌月台：只有站在 2m 高的月台踏面上才算，地面上的行人不會誤觸。
    const onPlatform = groundY >= OKINAWA_RAIL_PLATFORM_Y - 0.02;
    const nearestRail = onPlatform ? findNearest(position.current, railTargets)?.id ?? null : null;
    if (nearestRail !== nearestRailRef.current) { nearestRailRef.current = nearestRail; onNearRailChange(nearestRail); }

    const casual = nearestOkinawaCasualNpc(position.current.x, position.current.z, state.clock.elapsedTime);
    setCasualNear(casual && sceneMapForCasualNpc(casual) === mapId ? casual : null);
    // 瀬長島刨冰攤位：站在餐車外帶窗口前才亮起放大版購買提示。
    setShavedIceNear(isNearShavedIceOnMap(mapId, position.current.x, position.current.z));
    // 長椅：靠近時亮起「坐下休息」，坐下後改為「起身繼續觀光」。
    const benchNear = bench.sittingSpot ? null : nearestOkinawaBench(mapId, position.current.x, position.current.z);
    const benchNearId = benchNear?.id ?? null;
    if (benchNearId !== nearestBenchRef.current) {
      nearestBenchRef.current = benchNearId;
      bench.setNearBenchId(benchNearId);
    }
  });

  return <>
    <group ref={group}>
      <Suspense fallback={null}>
        <CharacterModel appearance={appearance} handProp={handProp} heldShavedIce={heldShavedIce} stateRef={stateRef} pose={bench.sittingSpot ? 'sit' : 'none'} />
      </Suspense>
    </group>
    <OkinawaBenchHitboxes benches={benches} onSit={bench.sit} sittingId={bench.sittingId} />
    {/* 點擊移動的柔和目標光圈 */}
    <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
      <ringGeometry args={[0.26, 0.4, 32]} />
      <meshBasicMaterial color="#ffd27a" transparent opacity={0.85} depthWrite={false} />
    </mesh>
  </>;
}

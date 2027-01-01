"use client";

/**
 * 古剎・除夜鐘島的步行控制器：鍵盤／虛擬搖桿移動、五步感應圈判定與跳轉。
 *
 * 走面與碰撞全部交給 `features/culture/temple/engine/templeIslandWalk`：
 * 島台外緣留淨距、石階只能走正面、一步高低差超過上限就退回。
 *
 * 點右側動線或按「下一步 →」時，路徑由 `templeAutoWalkRoute`（內部走
 * `templeApproachRoute`）沿參道算出；一旦出發就一路走到該站定點
 * （`distance <= 0.25m`）才停下並回報 `onArriveStep`，
 * 不會因為單段步長、轉角或短時間超時而中途停住。
 *
 * 演出 3D 禮儀動作時（`poseShot`）角色走到該站站位、轉向鏡頭，
 * 站位與面向都來自 `templeGestureCamera` 的開闊無遮擋機位表。
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { MutableRefObject } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { TEMPLE_PILGRIMAGE_STEPS, type TempleStepId } from "@/data/culture/templePilgrimage";
import {
  TEMPLE_SPAWN,
  templeIslandHeightAt,
  templeIslandWalkable,
  templeStepAllowed,
} from "@/features/culture/temple/engine/templeIslandWalk";
import { TEMPLE_SPAWN_FACING } from "@/features/culture/temple/engine/templeEntranceView";
import {
  NPC_BODY_RADIUS,
  pushActorOutOfCircles,
  type NpcCircle,
} from "@/features/world/engine/npcCollision";
import {
  TEMPLE_AUTO_WALK_SPEED,
  templeAutoWalkRoute,
  templeAutoWalkStep,
  type TempleWalkPose,
} from "@/features/culture/temple/engine/templeAutoWalk";
import type { TempleGestureShot } from "@/features/culture/temple/engine/templeGestureCamera";

const MOVE_KEYS = ["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"];

/** 手動行走速度（公尺／秒）。 */
const MANUAL_SPEED = 4.2;
/** 卡住時重算參道路徑的最短間隔（秒）：不會每一幀都跑一次 Dijkstra。 */
const REPLAN_COOLDOWN = 0.16;
/** 演出禮儀動作時走向站位的速度（公尺／秒）。 */
const POSE_SPEED = 6;

function stepById(stepId: TempleStepId) {
  return TEMPLE_PILGRIMAGE_STEPS.find((entry) => entry.id === stepId);
}

export function useTempleWalker({
  teleport,
  poseShot,
  onReachStep,
  onArriveStep,
  virtualMoveRef,
  resetKey,
  npcCircles,
}: {
  /** 點右側五步動線時遞增；角色會走到該地標前。 */
  teleport?: { step: TempleStepId; key: number } | null;
  /** 演出禮儀動作的特寫站位：角色走到站位並轉向鏡頭。 */
  poseShot?: TempleGestureShot | null;
  /** 換古剎時遞增／變動：角色立刻回到入口山門登島起點並轉回參道方向。 */
  resetKey?: string | number;
  /** 駐守 NPC 的即時圓形碰撞（僧侶、導覽人偶…）：玩家永遠不會走穿 NPC。 */
  npcCircles?: readonly NpcCircle[] | null;
  /** 走進某一步的感應圈時回報該步驟（同一個圈離開後才會再觸發）。 */
  onReachStep?: (stepId: TempleStepId) => void;
  /** 沿參道走到該站定點、站定之後回報一次（頁面此時才彈出該站視窗）。 */
  onArriveStep?: (stepId: TempleStepId) => void;
  /** 虛擬搖桿推力（-1～1）；由頁面的 VirtualJoystick 寫入。 */
  virtualMoveRef?: MutableRefObject<{ x: number; y: number }>;
}) {
  const spawn = useMemo(() => new THREE.Vector3(
    TEMPLE_SPAWN[0],
    templeIslandHeightAt(TEMPLE_SPAWN[0], TEMPLE_SPAWN[1]),
    TEMPLE_SPAWN[1],
  ), []);
  const actor = useRef(spawn.clone());
  const moving = useRef(false);
  const direction = useRef(TEMPLE_SPAWN_FACING);
  const keys = useRef(new Set<string>());
  /** 沿參道的整段路徑（最後一個點就是該站定點）。 */
  const walkQueue = useRef<TempleWalkPose[]>([]);
  /** 這趟自動走位的目的站；真正站定才回報 `onArriveStep`。 */
  const walkStep = useRef<TempleStepId | null>(null);
  const replanCooldown = useRef(0);
  const suppressed = useRef<TempleStepId | null>(null);
  const lastTrigger = useRef(0);
  const [nearStep, setNearStep] = useState<TempleStepId | null>(null);
  const reportedNear = useRef<TempleStepId | null>(null);

  const canStand = useCallback((x: number, z: number) => (
    templeIslandWalkable(x, z)
    && templeStepAllowed(actor.current.y, templeIslandHeightAt(x, z))
  ), []);

  const stopWalking = useCallback(() => {
    walkQueue.current = [];
    walkStep.current = null;
    replanCooldown.current = 0;
  }, []);

  /**
   * 站到 NPC 身旁：把落點推出所有駐守 NPC 的圓（`playerRadius + npcRadius`）。
   * 推出後若會落進牆裡（狹窄參道被 NPC 堵住），寧可停在原地也不穿模。
   */
  const avoidNpcs = useCallback((x: number, z: number) => {
    if (!npcCircles || npcCircles.length === 0) return { x, z };
    const pushed = pushActorOutOfCircles({ x, z }, npcCircles, NPC_BODY_RADIUS);
    if (!pushed.hit) return { x, z };
    return templeIslandWalkable(pushed.x, pushed.z) ? { x: pushed.x, z: pushed.z } : { x, z };
  }, [npcCircles]);

  /** 換古剎（或重新登島）就回到入口山門起點：座標、朝向與自動走位全部歸零。 */
  useEffect(() => {
    actor.current.copy(spawn);
    stopWalking();
    direction.current = TEMPLE_SPAWN_FACING;
    suppressed.current = null;
    reportedNear.current = null;
    setNearStep(null);
  }, [spawn, stopWalking, resetKey]);

  /** 由目前位置重算一次沿參道的路徑；終點一定是該站的感應圈落點。 */
  const planRoute = useCallback((stepId: TempleStepId) => {
    const step = stepById(stepId);
    if (!step) return;
    walkQueue.current = templeAutoWalkRoute(
      { x: actor.current.x, z: actor.current.z },
      { x: step.anchor.x, z: step.anchor.z },
    );
    replanCooldown.current = REPLAN_COOLDOWN;
  }, []);

  /** 沿參道把角色送到某一步的定點。 */
  const walkToStep = useCallback((stepId: TempleStepId) => {
    walkStep.current = stepId;
    planRoute(stepId);
    const step = stepById(stepId);
    if (step) {
      direction.current = Math.atan2(step.anchor.x - actor.current.x, step.anchor.z - actor.current.z)
        || Math.PI / 2;
    }
  }, [planRoute]);

  useEffect(() => {
    if (!teleport) return;
    walkToStep(teleport.step);
    // 走進感應圈不再重複觸發：抵達後由 `onArriveStep` 開啟該站視窗。
    suppressed.current = teleport.step;
  }, [teleport, walkToStep]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (!MOVE_KEYS.includes(key)) return;
      if (event.target instanceof HTMLElement && ["INPUT", "TEXTAREA"].includes(event.target.tagName)) return;
      event.preventDefault();
      keys.current.add(key);
    };
    const onKeyUp = (event: KeyboardEvent) => keys.current.delete(event.key.toLowerCase());
    const onBlur = () => keys.current.clear();
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, []);

  /** 手動一步位移：被擋住就沿單軸滑動，絕不穿牆。 */
  const moveManually = useCallback((moveX: number, moveZ: number, speed: number, delta: number) => {
    const prevX = actor.current.x;
    const prevZ = actor.current.z;
    const nextX = prevX + moveX * speed * delta;
    const nextZ = prevZ + moveZ * speed * delta;
    let resolvedX = prevX;
    let resolvedZ = prevZ;
    if (canStand(nextX, nextZ)) {
      resolvedX = nextX;
      resolvedZ = nextZ;
    } else if (canStand(prevX, nextZ)) {
      resolvedZ = nextZ;
    } else if (canStand(nextX, prevZ)) {
      resolvedX = nextX;
    }
    if (resolvedX === prevX && resolvedZ === prevZ) return;
    const safe = avoidNpcs(resolvedX, resolvedZ);
    actor.current.set(safe.x, templeIslandHeightAt(safe.x, safe.z), safe.z);
    direction.current = Math.atan2(moveX, moveZ);
    moving.current = true;
  }, [avoidNpcs, canStand]);

  useFrame((_, delta) => {
    // 禮儀動作特寫：角色走到該站站位、轉向鏡頭，其他輸入一律不處理。
    if (poseShot) {
      const pose = poseShot.actorPos;
      const poseX = pose.x - actor.current.x;
      const poseZ = pose.z - actor.current.z;
      const distance = Math.hypot(poseX, poseZ);
      if (distance > 0.02) {
        const t = Math.min(1, (POSE_SPEED * delta) / distance);
        const nextX = actor.current.x + poseX * t;
        const nextZ = actor.current.z + poseZ * t;
        actor.current.set(nextX, templeIslandHeightAt(nextX, nextZ), nextZ);
      }
      direction.current = poseShot.actorFacing;
      moving.current = false;
      stopWalking();
      return;
    }

    const analog = virtualMoveRef?.current ?? { x: 0, y: 0 };
    const analogActive = Math.hypot(analog.x, analog.y) > 0.02;
    const keyX = Number(keys.current.has("d") || keys.current.has("arrowright"))
      - Number(keys.current.has("a") || keys.current.has("arrowleft"));
    const keyY = Number(keys.current.has("s") || keys.current.has("arrowdown"))
      - Number(keys.current.has("w") || keys.current.has("arrowup"));
    const inputX = keyX + (analogActive ? analog.x : 0);
    const inputY = keyY + (analogActive ? analog.y : 0);
    const inputLength = Math.hypot(inputX, inputY);

    if (inputLength > 0.05) {
      // 玩家自己接手：取消自動走位（含還沒走完的參道路徑）。
      stopWalking();
      const magnitude = Math.min(1, inputLength);
      moveManually(inputX / inputLength, inputY / inputLength, MANUAL_SPEED * magnitude, delta);
    } else if (walkStep.current) {
      replanCooldown.current = Math.max(0, replanCooldown.current - delta);
      const step = stepById(walkStep.current);
      if (step) {
        const result = templeAutoWalkStep({
          x: actor.current.x,
          z: actor.current.z,
          targetX: step.anchor.x,
          targetZ: step.anchor.z,
          waypoints: walkQueue.current,
        }, delta, TEMPLE_AUTO_WALK_SPEED);
        walkQueue.current = result.waypoints;
        if (result.moved) {
          const safe = avoidNpcs(result.x, result.z);
          actor.current.set(safe.x, templeIslandHeightAt(safe.x, safe.z), safe.z);
          direction.current = result.heading;
        }
        moving.current = result.moved;

        // 真的站進定點半徑才回報抵達：走位途中絕不停下。
        if (result.arrived) {
          const arrived = walkStep.current;
          stopWalking();
          moving.current = false;
          onArriveStep?.(arrived);
          return;
        }
        if (result.needsReplan && replanCooldown.current <= 0) planRoute(walkStep.current);
      }
    } else {
      moving.current = false;
    }

    let nearest: TempleStepId | null = null;
    let nearestDistance = Number.POSITIVE_INFINITY;
    for (const step of TEMPLE_PILGRIMAGE_STEPS) {
      const distance = Math.hypot(actor.current.x - step.anchor.x, actor.current.z - step.anchor.z);
      if (distance < step.anchor.radius && distance < nearestDistance) {
        nearest = step.id;
        nearestDistance = distance;
      }
    }

    if (nearest !== reportedNear.current) {
      reportedNear.current = nearest;
      setNearStep(nearest);
    }

    // 自動走位途中不開任何感應圈視窗：只有走到定點的 `onArriveStep` 才開窗，
    // 角色才不會走到一半被起點或路過的感應圈拉回去。
    if (onReachStep && !walkStep.current && nearest && nearest !== suppressed.current
      && performance.now() - lastTrigger.current > 700) {
      lastTrigger.current = performance.now();
      suppressed.current = nearest;
      onReachStep(nearest);
    }
    if (suppressed.current) {
      const step = stepById(suppressed.current);
      if (step && Math.hypot(actor.current.x - step.anchor.x, actor.current.z - step.anchor.z) > step.anchor.radius + 0.8) {
        suppressed.current = null;
      }
    }
  });

  return { actor, moving, direction, nearStep };
}

"use client";

/**
 * 古剎・除夜鐘島的步行控制器：鍵盤／虛擬搖桿移動、五步感應圈判定與跳轉。
 *
 * 走面與碰撞全部交給 `features/culture/temple/engine/templeIslandWalk`：
 * 島台外緣留淨距、石階只能走正面、一步高低差超過上限就退回。
 *
 * 點右側動線或按「下一步 →」時，路徑由 `templeWalkRoute` 沿參道算出
 * （會繞過常香爐與大本堂基壇），走到該站定點後回報 `onArriveStep`，
 * 讓頁面在角色站定之後才彈出下一站的參拜視窗。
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
import { templeApproachRoute } from "@/features/culture/temple/engine/templeWalkRoute";

const MOVE_KEYS = ["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"];

/** 抵達定點的判定距離（公尺）。 */
const ARRIVE_DISTANCE = 0.16;

export function useTempleWalker({
  teleport,
  onReachStep,
  onArriveStep,
  virtualMoveRef,
}: {
  /** 點右側五步動線時遞增；角色會走到該地標前。 */
  teleport?: { step: TempleStepId; key: number } | null;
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
  const direction = useRef(Math.PI / 2);
  const keys = useRef(new Set<string>());
  const walkTarget = useRef<THREE.Vector3 | null>(null);
  /** 沿參道的整段路徑：抵達一個轉角就換下一個點。 */
  const walkQueue = useRef<THREE.Vector3[]>([]);
  /** 這趟自動走位的目的站；走完要回報 `onArriveStep`。 */
  const walkStep = useRef<TempleStepId | null>(null);
  /** 半路被推開時重算參道路徑的次數（避免無限重試）。 */
  const arrivalRetries = useRef(0);
  const suppressed = useRef<TempleStepId | null>(null);
  const lastTrigger = useRef(0);
  const [nearStep, setNearStep] = useState<TempleStepId | null>(null);
  const reportedNear = useRef<TempleStepId | null>(null);

  const canStand = useCallback((x: number, z: number) => (
    templeIslandWalkable(x, z)
    && templeStepAllowed(actor.current.y, templeIslandHeightAt(x, z))
  ), []);

  const stopWalking = useCallback(() => {
    walkTarget.current = null;
    walkQueue.current = [];
    walkStep.current = null;
    arrivalRetries.current = 0;
  }, []);

  useEffect(() => {
    actor.current.copy(spawn);
    stopWalking();
    direction.current = Math.PI / 2;
  }, [spawn, stopWalking]);

  /** 沿參道把角色送到某一步的定點：路徑由 `templeApproachRoute` 現算。 */
  const walkToStep = useCallback((stepId: TempleStepId) => {
    const step = TEMPLE_PILGRIMAGE_STEPS.find((entry) => entry.id === stepId);
    if (!step) return;
    const { x, z } = step.anchor;
    const route = templeApproachRoute({ x: actor.current.x, z: actor.current.z }, { x, z });
    walkQueue.current = route.points.map((point) => new THREE.Vector3(
      point.x,
      templeIslandHeightAt(point.x, point.z),
      point.z,
    ));
    walkStep.current = stepId;
    walkTarget.current = walkQueue.current.shift() ?? null;
    direction.current = Math.atan2(x - actor.current.x, z - actor.current.z) || Math.PI / 2;
  }, []);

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

  useFrame((_, delta) => {
    const analog = virtualMoveRef?.current ?? { x: 0, y: 0 };
    const analogActive = Math.hypot(analog.x, analog.y) > 0.02;
    const keyX = Number(keys.current.has("d") || keys.current.has("arrowright"))
      - Number(keys.current.has("a") || keys.current.has("arrowleft"));
    const keyY = Number(keys.current.has("s") || keys.current.has("arrowdown"))
      - Number(keys.current.has("w") || keys.current.has("arrowup"));
    const inputX = keyX + (analogActive ? analog.x : 0);
    const inputY = keyY + (analogActive ? analog.y : 0);

    let moveX = 0;
    let moveZ = 0;
    let running = false;

    if (Math.hypot(inputX, inputY) > 0.05) {
      // 玩家自己接手：取消自動走位（含還沒走完的參道路徑）。
      walkTarget.current = null;
      walkQueue.current = [];
      walkStep.current = null;
      const magnitude = Math.min(1, Math.hypot(inputX, inputY));
      moveX = (inputX / Math.hypot(inputX, inputY)) * magnitude;
      moveZ = (inputY / Math.hypot(inputX, inputY)) * magnitude;
    } else if (walkTarget.current) {
      const deltaX = walkTarget.current.x - actor.current.x;
      const deltaZ = walkTarget.current.z - actor.current.z;
      const distance = Math.hypot(deltaX, deltaZ);
      if (distance > ARRIVE_DISTANCE) {
        moveX = deltaX / distance;
        moveZ = deltaZ / distance;
        running = true;
      } else {
        walkTarget.current = null;
      }
    }

    if (moveX || moveZ) {
      const speed = running ? 6.2 : 4.2;
      const nextX = actor.current.x + moveX * speed * delta;
      const nextZ = actor.current.z + moveZ * speed * delta;
      const prevX = actor.current.x;
      const prevZ = actor.current.z;
      let resolvedX = prevX;
      let resolvedZ = prevZ;
      if (canStand(nextX, nextZ)) {
        resolvedX = nextX;
        resolvedZ = nextZ;
      } else if (canStand(actor.current.x, nextZ)) {
        resolvedZ = nextZ;
      } else if (canStand(nextX, actor.current.z)) {
        resolvedX = nextX;
      }
      if (running && resolvedX === prevX && resolvedZ === prevZ) walkTarget.current = null;
      actor.current.set(resolvedX, templeIslandHeightAt(resolvedX, resolvedZ), resolvedZ);
      direction.current = Math.atan2(moveX, moveZ);
      moving.current = true;
    } else {
      moving.current = false;
    }

    // 抵達一個轉角就換下一個路徑點；整條參道路徑走完才算「站定」。
    if (!walkTarget.current && walkQueue.current.length) {
      walkTarget.current = walkQueue.current.shift() ?? null;
    }
    if (!walkTarget.current && walkStep.current) {
      const arrived = walkStep.current;
      const step = TEMPLE_PILGRIMAGE_STEPS.find((entry) => entry.id === arrived);
      const distance = step ? Math.hypot(actor.current.x - step.anchor.x, actor.current.z - step.anchor.z) : 0;
      if (step && distance > step.anchor.radius + 0.4 && arrivalRetries.current < 2) {
        // 半路被推開（例如貼著石階護欄）：用目前位置重算一次參道路徑。
        arrivalRetries.current += 1;
        walkToStep(arrived);
      } else {
        arrivalRetries.current = 0;
        walkStep.current = null;
        onArriveStep?.(arrived);
      }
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

    if (onReachStep && nearest && nearest !== suppressed.current && performance.now() - lastTrigger.current > 700) {
      lastTrigger.current = performance.now();
      suppressed.current = nearest;
      onReachStep(nearest);
    }
    if (suppressed.current) {
      const step = TEMPLE_PILGRIMAGE_STEPS.find((entry) => entry.id === suppressed.current);
      if (step && Math.hypot(actor.current.x - step.anchor.x, actor.current.z - step.anchor.z) > step.anchor.radius + 0.8) {
        suppressed.current = null;
      }
    }
  });

  return { actor, moving, direction, nearStep };
}

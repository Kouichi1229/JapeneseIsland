"use client";

/**
 * 古剎・除夜鐘島的步行控制器：鍵盤／虛擬搖桿移動、五步感應圈判定與跳轉。
 *
 * 走面與碰撞全部交給 `features/culture/temple/engine/templeIslandWalk`：
 * 島台外緣留淨距、石階只能走正面、一步高低差超過上限就退回。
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

const MOVE_KEYS = ["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"];

export function useTempleWalker({
  teleport,
  onReachStep,
  virtualMoveRef,
}: {
  /** 點右側五步動線時遞增；角色會走到該地標前。 */
  teleport?: { step: TempleStepId; key: number } | null;
  /** 走進某一步的感應圈時回報該步驟（同一個圈離開後才會再觸發）。 */
  onReachStep?: (stepId: TempleStepId) => void;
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
  const suppressed = useRef<TempleStepId | null>(null);
  const lastTrigger = useRef(0);
  const [nearStep, setNearStep] = useState<TempleStepId | null>(null);
  const reportedNear = useRef<TempleStepId | null>(null);

  const canStand = useCallback((x: number, z: number) => (
    templeIslandWalkable(x, z)
    && templeStepAllowed(actor.current.y, templeIslandHeightAt(x, z))
  ), []);

  useEffect(() => {
    actor.current.copy(spawn);
    walkTarget.current = null;
    direction.current = Math.PI / 2;
  }, [spawn]);

  useEffect(() => {
    if (!teleport) return;
    const step = TEMPLE_PILGRIMAGE_STEPS.find((entry) => entry.id === teleport.step);
    if (!step) return;
    const { x, z } = step.anchor;
    walkTarget.current = new THREE.Vector3(x, templeIslandHeightAt(x, z), z);
    suppressed.current = step.id;
    direction.current = Math.atan2(x - actor.current.x, z - actor.current.z) || Math.PI / 2;
  }, [teleport]);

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
      walkTarget.current = null;
      const magnitude = Math.min(1, Math.hypot(inputX, inputY));
      moveX = (inputX / Math.hypot(inputX, inputY)) * magnitude;
      moveZ = (inputY / Math.hypot(inputX, inputY)) * magnitude;
    } else if (walkTarget.current) {
      const deltaX = walkTarget.current.x - actor.current.x;
      const deltaZ = walkTarget.current.z - actor.current.z;
      const distance = Math.hypot(deltaX, deltaZ);
      if (distance > 0.16) {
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

"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { MutableRefObject } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import type { ShrineRouteNodeId } from "@/data/culture/shrineRituals";
import { TEMPLE_PILGRIMAGE_STEPS, type TempleStepId } from "@/data/culture/templePilgrimage";
import type { ShrineCultureItem } from "@/features/culture/types";
import {
  SHRINE_WALK_REGION,
  TEMPLE_AREA_MIN_X,
  templeIslandHeightAt,
  templeIslandWalkable,
  templeStepAllowed,
} from "@/features/culture/temple/engine/templeIslandWalk";
import { worshipModeAt, type WorshipMode } from "@/features/culture/temple/engine/templeWorshipMode";
import {
  SPAWN,
  VIEW_EGG_KINDS,
  buildBlockedRects,
  getShrineNodePoints,
  groundHeightFor,
} from "./shrineLayout";
import type { ShrineTeleportRequest } from "./shrineSceneTypes";

/** 參道行走控制器：鍵盤／虛擬搖桿移動、節點接近判定與自動觸發。 */
export function useShrineWalker({
  shrine,
  teleport,
  onReachNode,
  onNearNodeChange,
  virtualMoveRef,
  templeTeleport,
  onWorshipModeChange,
  onReachTempleStep,
}: {
  shrine: ShrineCultureItem;
  teleport: ShrineTeleportRequest | null;
  onReachNode: (node: ShrineRouteNodeId) => void;
  onNearNodeChange?: (node: ShrineRouteNodeId | null) => void;
  virtualMoveRef?: MutableRefObject<{ x: number; y: number }>;
  /** 右側古寺動線的跳轉請求。 */
  templeTeleport?: { step: TempleStepId; key: number } | null;
  /** 玩家跨過連通橋（或走回神社）時回報參拜模式。 */
  onWorshipModeChange?: (mode: WorshipMode) => void;
  /** 走進古寺某一步的感應圈時回報該步驟。 */
  onReachTempleStep?: (stepId: TempleStepId) => void;
}) {
  const points = useMemo(() => getShrineNodePoints(shrine), [shrine]);
  const blocked = useMemo(() => buildBlockedRects(shrine.id), [shrine.id]);
  const spawn = useMemo(() => new THREE.Vector3(SPAWN[0], groundHeightFor(shrine.id, SPAWN[0], SPAWN[1]), SPAWN[1]), [shrine.id]);
  const actor = useRef(spawn.clone());
  const moving = useRef(false);
  const direction = useRef(Math.PI);
  const keys = useRef(new Set<string>());
  const walkTarget = useRef<THREE.Vector3 | null>(null);
  const suppressNode = useRef<ShrineRouteNodeId | null>(null);
  const activeNode = useRef<ShrineRouteNodeId | null>(null);
  const focus = useRef<[number, number, number] | null>(null);
  const focusMode = useRef<"object" | "view" | null>(null);
  const reportedNear = useRef<ShrineRouteNodeId | null>(null);
  const [nearNode, setNearNode] = useState<ShrineRouteNodeId | null>(null);
  const lastAutoTrigger = useRef(0);
  /** 神佛雙模式：目前回報過的參拜模式與古寺步驟的自動觸發壓制。 */
  const reportedMode = useRef<WorshipMode>("shrine");
  const suppressedTempleStep = useRef<TempleStepId | null>(null);
  const lastTempleTrigger = useRef(0);

  const isBlocked = useCallback((x: number, z: number) => blocked.some(
    (rect) => x > rect.x0 && x < rect.x1 && z > rect.z0 && z < rect.z1,
  ), [blocked]);

  /** 腳底高度：左區神社走原有地形，右區古寺走島台／橋面／石階的曲線。 */
  const heightAt = useCallback((x: number, z: number) => (
    x >= TEMPLE_AREA_MIN_X ? templeIslandHeightAt(x, z) : groundHeightFor(shrine.id, x, z)
  ), [shrine.id]);

  /** 這一步能不能站：先在左區神社參道內，或落在古寺區的分區裡，再檢查高低差。 */
  const canStand = useCallback((x: number, z: number) => {
    const inShrinePath = x >= SHRINE_WALK_REGION.x0 && x <= SHRINE_WALK_REGION.x1
      && z >= SHRINE_WALK_REGION.z0 && z <= SHRINE_WALK_REGION.z1;
    if (inShrinePath) {
      if (isBlocked(x, z)) return false;
    } else if (!templeIslandWalkable(x, z)) {
      return false;
    }
    return templeStepAllowed(actor.current.x, actor.current.y, x, heightAt(x, z));
  }, [heightAt, isBlocked]);

  useEffect(() => {
    actor.current.copy(spawn);
    walkTarget.current = null;
    suppressNode.current = "torii";
    lastAutoTrigger.current = performance.now();
    direction.current = Math.PI;
  }, [spawn]);

  useEffect(() => {
    if (!teleport) return;
    const point = points[teleport.node];
    walkTarget.current = new THREE.Vector3(point.x, heightAt(point.x, point.z), point.z);
    suppressNode.current = teleport.node;
    direction.current = Math.atan2(point.x - actor.current.x, point.z - actor.current.z) || Math.PI;
  }, [heightAt, points, teleport]);

  // 古寺動線跳轉：把角色帶到該地標前的參拜落點，並壓住自動觸發直到離開光圈。
  useEffect(() => {
    if (!templeTeleport) return;
    const step = TEMPLE_PILGRIMAGE_STEPS.find((entry) => entry.id === templeTeleport.step);
    if (!step) return;
    const { x, z } = step.anchor;
    walkTarget.current = new THREE.Vector3(x, heightAt(x, z), z);
    suppressedTempleStep.current = step.id;
    direction.current = Math.atan2(x - actor.current.x, z - actor.current.z) || Math.PI;
  }, [heightAt, templeTeleport]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (!["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) return;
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
      if (distance > 0.14) {
        moveX = deltaX / distance;
        moveZ = deltaZ / distance;
        running = true;
      } else {
        walkTarget.current = null;
      }
    }

    if (moveX || moveZ) {
      const speed = running ? 6.4 : 4.4;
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
      // 點擊走位撞牆時直接收掉目標，避免角色貼著牆抖動。
      if (running && resolvedX === prevX && resolvedZ === prevZ) walkTarget.current = null;
      actor.current.set(resolvedX, heightAt(resolvedX, resolvedZ), resolvedZ);
      direction.current = Math.atan2(moveX, moveZ);
      moving.current = true;
    } else {
      moving.current = false;
    }

    // 節點接近判定：靠近時地面亮起光圈、鏡頭平滑拉近，並觸發一次互動。
    let closest: ShrineRouteNodeId | null = null;
    let closestDistance = Number.POSITIVE_INFINITY;
    for (const node of Object.keys(points) as ShrineRouteNodeId[]) {
      const point = points[node];
      const distance = Math.hypot(actor.current.x - point.x, actor.current.z - point.z);
      if (distance < point.radius && distance < closestDistance) {
        closest = node;
        closestDistance = distance;
      }
    }

    if (closest !== activeNode.current) {
      activeNode.current = closest;
      focus.current = closest ? [points[closest].x, 0.2, points[closest].z] : null;
      focusMode.current = closest === "egg"
        ? VIEW_EGG_KINDS.has(shrine.scene.specialEgg.kind) ? "view" : "object"
        : null;
    }
    if (closest !== reportedNear.current) {
      reportedNear.current = closest;
      setNearNode(closest);
      onNearNodeChange?.(closest);
    }

    if (closest && closest !== suppressNode.current && performance.now() - lastAutoTrigger.current > 450) {
      lastAutoTrigger.current = performance.now();
      // 觸發後先壓住，等角色離開光圈才允許再次觸發，避免關閉 Modal 後立刻重開。
      suppressNode.current = closest;
      onReachNode(closest);
    }
    if (suppressNode.current) {
      const point = points[suppressNode.current];
      if (Math.hypot(actor.current.x - point.x, actor.current.z - point.z) > point.radius + 0.8) {
        suppressNode.current = null;
      }
    }

    // 神佛雙模式：踏上古寺島台就回報 temple，走回神社島台再回報 shrine。
    const mode = worshipModeAt(actor.current.x, actor.current.z);
    if (mode !== reportedMode.current) {
      reportedMode.current = mode;
      onWorshipModeChange?.(mode);
    }

    // 古寺五步的感應圈：只在寺廟側判定，同一個光圈要離開後才會再觸發。
    if (onReachTempleStep && mode === "temple") {
      let nearestStep: TempleStepId | null = null;
      let nearestDistance = Number.POSITIVE_INFINITY;
      for (const step of TEMPLE_PILGRIMAGE_STEPS) {
        const distance = Math.hypot(actor.current.x - step.anchor.x, actor.current.z - step.anchor.z);
        if (distance < step.anchor.radius && distance < nearestDistance) {
          nearestStep = step.id;
          nearestDistance = distance;
        }
      }
      if (nearestStep && nearestStep !== suppressedTempleStep.current && performance.now() - lastTempleTrigger.current > 700) {
        lastTempleTrigger.current = performance.now();
        suppressedTempleStep.current = nearestStep;
        onReachTempleStep(nearestStep);
      }
      if (suppressedTempleStep.current) {
        const step = TEMPLE_PILGRIMAGE_STEPS.find((entry) => entry.id === suppressedTempleStep.current);
        if (step && Math.hypot(actor.current.x - step.anchor.x, actor.current.z - step.anchor.z) > step.anchor.radius + 0.8) {
          suppressedTempleStep.current = null;
        }
      }
    }
  });

  return { points, actor, moving, direction, focus, focusMode, nearNode };
}

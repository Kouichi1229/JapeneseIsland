"use client";

/**
 * 古剎・除夜鐘島的環景鏡頭：拖曳可環繞、滾輪可遠近，鏡頭平滑跟著玩家。
 *
 * 相機只看角色（五步感應圈由右側面板負責提示），不會因為靠近地標而突然
 * 把鏡頭推進建築裡，石板參道可以一路看到底。
 *
 * 演出 3D 禮儀動作時（`focus`）鏡頭**不再用相對偏移**：直接插值到
 * `templeGestureCamera` 為該站寫死的絕對機位（`cameraPos`），並把 `lookAt`
 * 鎖到角色胸口，特寫構圖固定、絕不會被常香爐、鐘樓木柱或大本堂紅柱擋住；
 * 演完再回到環景機位。整個過程只插值機位參數，不動任何幾何。
 */
import { useEffect, useRef } from "react";
import type { MutableRefObject } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { TEMPLE_SPAWN } from "@/features/culture/temple/engine/templeIslandWalk";
import { templeEntranceView } from "@/features/culture/temple/engine/templeEntranceView";
import {
  templeShotLookAt,
  type TempleGestureShot,
} from "@/features/culture/temple/engine/templeGestureCamera";

/** 機位表缺資料時的退路：沿角色正面斜角拉近。 */
export const TEMPLE_FOCUS_YAW_OFFSET = 0.42;
export const TEMPLE_FOCUS_PITCH = 0.24;
export const TEMPLE_FOCUS_DISTANCE = 4.6;
export const TEMPLE_FOCUS_DISTANCE_MOBILE = 5.6;

function orbitOffset(yaw: number, pitch: number, distance: number): THREE.Vector3 {
  return new THREE.Vector3(
    Math.sin(yaw) * Math.cos(pitch),
    Math.sin(pitch),
    Math.cos(yaw) * Math.cos(pitch),
  ).multiplyScalar(distance);
}

/** 兩道角度之間的最短插值量（避免鏡頭繞遠路轉半圈）。 */
function shortestAngle(from: number, to: number): number {
  return THREE.MathUtils.euclideanModulo(to - from + Math.PI, Math.PI * 2) - Math.PI;
}

export default function TempleCameraRig({
  actor,
  facing,
  mobile,
  focus = false,
  shot = null,
  resetKey,
}: {
  actor: MutableRefObject<THREE.Vector3>;
  /** 角色面向（弧度）：機位表缺資料時，特寫鏡頭沿這個方向站到角色正面。 */
  facing: MutableRefObject<number>;
  mobile: boolean;
  /** 點「演出 3D 禮儀動作」時為 true：鏡頭平滑拉近成該站的特寫機位。 */
  focus?: boolean;
  /** 該站寫死的開闊無遮擋特寫機位（`templeGestureCamera`）。 */
  shot?: TempleGestureShot | null;
  /** 換古剎時變動：鏡頭平滑轉回入口山門正前方的環景視角。 */
  resetKey?: string | number;
}) {
  const { camera, gl } = useThree();
  const entrance = templeEntranceView(mobile);
  const yaw = useRef(entrance.yaw);
  const pitch = useRef(entrance.pitch);
  const distance = useRef(entrance.distance);
  /** 入口視角的目標值：拖曳時同步更新，換古剎時直接歸位，每幀阻尼收斂。 */
  const yawTarget = useRef(entrance.yaw);
  const pitchTarget = useRef(entrance.pitch);
  const focusWeight = useRef(0);
  const target = useRef(new THREE.Vector3(TEMPLE_SPAWN[0], 1.1, TEMPLE_SPAWN[1]));
  const scratch = useRef(new THREE.Vector3());
  const orbitPosition = useRef(new THREE.Vector3());
  const shotPosition = useRef(new THREE.Vector3());
  const shotTarget = useRef(new THREE.Vector3());
  const blendedPosition = useRef(new THREE.Vector3());
  const lookPoint = useRef(new THREE.Vector3());

  useEffect(() => {
    const element = gl.domElement;
    let drag: { id: number; x: number; y: number } | null = null;
    const onDown = (event: PointerEvent) => {
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
    };
    const onMove = (event: PointerEvent) => {
      if (!drag || drag.id !== event.pointerId) return;
      const deltaX = event.clientX - drag.x;
      const deltaY = event.clientY - drag.y;
      if (Math.abs(deltaX) + Math.abs(deltaY) < 4) return;
      yawTarget.current -= deltaX * 0.005;
      pitchTarget.current = THREE.MathUtils.clamp(pitchTarget.current + deltaY * 0.0035, 0.3, 1.12);
      drag.x = event.clientX;
      drag.y = event.clientY;
    };
    const onUp = () => { drag = null; };
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      distance.current = THREE.MathUtils.clamp(distance.current + event.deltaY * 0.01, 8, 28);
    };
    element.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      element.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      element.removeEventListener("wheel", onWheel);
    };
  }, [gl]);

  /**
   * 換古剎就回到入口山門的環景視角：方位角與俯仰角歸位到角色背後，
   * 跟隨距離回到預設值，角色本身已由 `useTempleWalker` 放回 `TEMPLE_SPAWN`。
   */
  useEffect(() => {
    const view = templeEntranceView(mobile);
    yawTarget.current = view.yaw;
    pitchTarget.current = view.pitch;
    distance.current = view.distance;
  }, [mobile, resetKey]);

  useFrame((_, delta) => {
    const current = actor.current;
    yaw.current = THREE.MathUtils.damp(yaw.current, yawTarget.current, 5.5, delta);
    pitch.current = THREE.MathUtils.damp(pitch.current, pitchTarget.current, 5.5, delta);
    focusWeight.current = THREE.MathUtils.damp(focusWeight.current, focus ? 1 : 0, 4.5, delta);
    const weight = focusWeight.current;

    // 特寫時鏡頭對準胸口，環景時對準身體中段。
    const anchorY = THREE.MathUtils.lerp(1.05, 1.15, weight);
    target.current.lerp(
      scratch.current.set(current.x, current.y + anchorY, current.z),
      1 - Math.exp(-delta * 4.5),
    );

    distance.current = THREE.MathUtils.damp(distance.current, entrance.distance, 3.2, delta);
    orbitPosition.current
      .copy(target.current)
      .add(orbitOffset(yaw.current, pitch.current, distance.current));

    let position = orbitPosition.current;
    lookPoint.current.copy(target.current);

    if (weight > 0.0001 || shot) {
      if (shot) {
        shotPosition.current.set(shot.cameraPos.x, shot.cameraPos.y, shot.cameraPos.z);
        const look = templeShotLookAt(shot);
        shotTarget.current.set(look.x, look.y, look.z);
      } else {
        // 退路：沿角色正面斜角特寫（機位表缺資料時才會走到這裡）。
        const focusYaw = yaw.current + shortestAngle(yaw.current, facing.current + TEMPLE_FOCUS_YAW_OFFSET);
        shotPosition.current
          .copy(target.current)
          .add(orbitOffset(focusYaw, TEMPLE_FOCUS_PITCH, mobile ? TEMPLE_FOCUS_DISTANCE_MOBILE : TEMPLE_FOCUS_DISTANCE));
        shotTarget.current.copy(target.current);
      }
      position = blendedPosition.current.lerpVectors(orbitPosition.current, shotPosition.current, weight);
      lookPoint.current.copy(target.current).lerp(shotTarget.current, weight);
    }

    camera.position.lerp(position, 1 - Math.exp(-delta * 6));
    camera.lookAt(lookPoint.current);
  });

  return null;
}

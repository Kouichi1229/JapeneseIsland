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
}: {
  actor: MutableRefObject<THREE.Vector3>;
  /** 角色面向（弧度）：機位表缺資料時，特寫鏡頭沿這個方向站到角色正面。 */
  facing: MutableRefObject<number>;
  mobile: boolean;
  /** 點「演出 3D 禮儀動作」時為 true：鏡頭平滑拉近成該站的特寫機位。 */
  focus?: boolean;
  /** 該站寫死的開闊無遮擋特寫機位（`templeGestureCamera`）。 */
  shot?: TempleGestureShot | null;
}) {
  const { camera, gl } = useThree();
  const yaw = useRef(0);
  const pitch = useRef(0.62);
  const distance = useRef(mobile ? 18 : 15);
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
      yaw.current -= deltaX * 0.005;
      pitch.current = THREE.MathUtils.clamp(pitch.current + deltaY * 0.0035, 0.3, 1.12);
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

  useFrame((_, delta) => {
    const current = actor.current;
    focusWeight.current = THREE.MathUtils.damp(focusWeight.current, focus ? 1 : 0, 4.5, delta);
    const weight = focusWeight.current;

    // 特寫時鏡頭對準胸口，環景時對準身體中段。
    const anchorY = THREE.MathUtils.lerp(1.05, 1.15, weight);
    target.current.lerp(
      scratch.current.set(current.x, current.y + anchorY, current.z),
      1 - Math.exp(-delta * 4.5),
    );

    const baseDistance = mobile ? 18 : 15;
    distance.current = THREE.MathUtils.damp(distance.current, baseDistance, 3.2, delta);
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

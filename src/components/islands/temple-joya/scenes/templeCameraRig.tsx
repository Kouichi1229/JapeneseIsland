"use client";

/**
 * 古剎・除夜鐘島的環景鏡頭：拖曳可環繞、滾輪可遠近，鏡頭平滑跟著玩家。
 *
 * 相機只看角色（五步感應圈由右側面板負責提示），不會因為靠近地標而突然
 * 把鏡頭推進建築裡，石板參道可以一路看到底。
 * 演出 3D 禮儀動作時（`focus`）鏡頭沿角色正面斜角平滑拉近成特寫，
 * 演完再回到環景機位；整個過程只插值機位參數，不動任何幾何。
 */
import { useEffect, useRef } from "react";
import type { MutableRefObject } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { TEMPLE_SPAWN } from "@/features/culture/temple/engine/templeIslandWalk";

/** 特寫機位與角色正面偏開的斜角（弧度）：正面斜角特寫才看得到雙手與低頭動作。 */
export const TEMPLE_FOCUS_YAW_OFFSET = 0.42;
/** 特寫鏡頭仰角（弧度）與距離（公尺）：桌面近一點、手機退一步才不會被裁掉。 */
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
}: {
  actor: MutableRefObject<THREE.Vector3>;
  /** 角色面向（弧度）：特寫鏡頭沿這個方向站到角色正面。 */
  facing: MutableRefObject<number>;
  mobile: boolean;
  /** 點「演出 3D 禮儀動作」時為 true：鏡頭平滑拉近成角色正面斜角特寫。 */
  focus?: boolean;
}) {
  const { camera, gl } = useThree();
  const yaw = useRef(0);
  const pitch = useRef(0.62);
  const distance = useRef(mobile ? 18 : 15);
  const focusWeight = useRef(0);
  const target = useRef(new THREE.Vector3(TEMPLE_SPAWN[0], 1.1, TEMPLE_SPAWN[1]));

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
    const desiredTarget = new THREE.Vector3(current.x, current.y + anchorY, current.z);
    target.current.lerp(desiredTarget, 1 - Math.exp(-delta * 4.5));

    const baseDistance = mobile ? 18 : 15;
    distance.current = THREE.MathUtils.damp(distance.current, baseDistance, 3.2, delta);

    const focusYaw = facing.current + TEMPLE_FOCUS_YAW_OFFSET;
    const blendedYaw = yaw.current + shortestAngle(yaw.current, focusYaw) * weight;
    const blendedPitch = THREE.MathUtils.lerp(pitch.current, TEMPLE_FOCUS_PITCH, weight);
    const blendedDistance = THREE.MathUtils.lerp(
      distance.current,
      mobile ? TEMPLE_FOCUS_DISTANCE_MOBILE : TEMPLE_FOCUS_DISTANCE,
      weight,
    );

    const desiredPosition = target.current.clone().add(orbitOffset(blendedYaw, blendedPitch, blendedDistance));
    camera.position.lerp(desiredPosition, 1 - Math.exp(-delta * 6));
    camera.lookAt(target.current);
  });

  return null;
}

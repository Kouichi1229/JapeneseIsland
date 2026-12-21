"use client";

import { useEffect, useRef } from "react";
import type { MutableRefObject } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { SPAWN } from "./shrineLayout";

export default function ShrineCameraRig({
  actor,
  focus,
  focusMode,
  mobile,
}: {
  actor: MutableRefObject<THREE.Vector3>;
  focus: MutableRefObject<[number, number, number] | null>;
  focusMode: MutableRefObject<"object" | "view" | null>;
  mobile: boolean;
}) {
  const { camera, gl } = useThree();
  const yaw = useRef(0);
  const pitch = useRef(0.62);
  const distance = useRef(mobile ? 18 : 15);
  const target = useRef(new THREE.Vector3(SPAWN[0], 1.1, SPAWN[1]));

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
      distance.current = THREE.MathUtils.clamp(distance.current + event.deltaY * 0.01, 7, 26);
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
    const focusPoint = focus.current;
    const desiredTarget = focusPoint
      ? new THREE.Vector3(focusPoint[0], focusPoint[1] + 1.2, focusPoint[2])
      : new THREE.Vector3(current.x, current.y + 1.05, current.z);
    target.current.lerp(desiredTarget, 1 - Math.exp(-delta * 4.5));

    const baseDistance = mobile ? 18 : 15;
    const mode = focusMode.current;
    const desiredDistance = focusPoint
      ? mode === "view" ? baseDistance + 2.5 : mode === "object" ? baseDistance - 6.5 : baseDistance - 5.5
      : baseDistance;
    distance.current = THREE.MathUtils.damp(distance.current, desiredDistance, 3.2, delta);

    const offset = new THREE.Vector3(
      Math.sin(yaw.current) * Math.cos(pitch.current),
      Math.sin(pitch.current),
      Math.cos(yaw.current) * Math.cos(pitch.current),
    ).multiplyScalar(distance.current);
    const desiredPosition = target.current.clone().add(offset);
    camera.position.lerp(desiredPosition, 1 - Math.exp(-delta * 6));
    camera.lookAt(target.current);
  });

  return null;
}

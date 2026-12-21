"use client";

import { useRef } from "react";
import * as THREE from "three";
import type { ThreeEvent } from "@react-three/fiber";
import type { Vec3 } from "./types";

/** 隱形命中區材質：射線偵測照樣命中，但完全不擋視線。 */
export const HIT_MATERIAL = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });

/**
 * 大範圍隱形命中區。
 *
 * 3D 物件本體常常很細（欄杆、籤筒、紙片），手指很難精準點中；
 * 這裡在物件外層補一個透明立方體，射線偵測時仍會命中，
 * 讓點擊／觸控一定落在同一個 onClick 上，不會出現「點了沒動靜」的死按鈕。
 */
export function HitBox({ position, size, onClick, onPointerDown, onPointerMove, onPointerUp, children }: {
  position: Vec3;
  size: Vec3;
  onClick: () => void;
  onPointerDown?: (event: ThreeEvent<PointerEvent>) => void;
  onPointerMove?: (event: ThreeEvent<PointerEvent>) => void;
  onPointerUp?: (event: ThreeEvent<PointerEvent>) => void;
  children?: React.ReactNode;
}) {
  const tapStart = useRef<{ x: number; y: number } | null>(null);
  const lastFire = useRef(0);

  const fire = () => {
    const now = performance.now();
    // 只擋掉同一次手勢的 pointerup＋click 連發；150ms 讓四拍手古禮仍能穩定連拍。
    if (now - lastFire.current < 150) return;
    lastFire.current = now;
    onClick();
  };

  return <group
    position={position}
    onClick={(event) => { event.stopPropagation(); fire(); }}
    onPointerDown={(event) => {
      if (onPointerDown) {
        onPointerDown(event);
        return;
      }
      event.stopPropagation();
      tapStart.current = { x: event.clientX, y: event.clientY };
    }}
    onPointerMove={onPointerMove}
    onPointerUp={(event) => {
      if (onPointerUp) {
        onPointerUp(event);
        return;
      }
      event.stopPropagation();
      const start = tapStart.current;
      tapStart.current = null;
      if (!start) return;
      // 手機瀏覽器偶爾不派發 click；pointerup 位移小於 14px 時視為點擊。
      if (Math.hypot(event.clientX - start.x, event.clientY - start.y) < 14) fire();
    }}
    onPointerCancel={(event) => {
      tapStart.current = null;
      onPointerUp?.(event);
    }}
  >
    {children}
    <mesh material={HIT_MATERIAL}>
      <boxGeometry args={size} />
    </mesh>
  </group>;
}

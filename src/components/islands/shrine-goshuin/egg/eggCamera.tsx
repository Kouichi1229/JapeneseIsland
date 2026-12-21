"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import type { Vec3 } from "./types";

/** 一次性把鏡頭放到指定取景位；之後相機完全交給玩家或 OrbitControls。 */
export function PlaceCamera({ position, lookAt }: { position: Vec3; lookAt: Vec3 }) {
  const { camera } = useThree();
  const [px, py, pz] = position;
  const [lx, ly, lz] = lookAt;
  useEffect(() => {
    camera.position.set(px, py, pz);
    camera.lookAt(lx, ly, lz);
    camera.updateProjectionMatrix();
  }, [camera, lx, ly, lz, px, py, pz]);
  return null;
}

/** 開場運鏡：從 from 平滑推到 to，並持續對準 lookAt。 */
export function CineCamera({
  from,
  to,
  lookAt,
  duration = 2.2,
  drift = 0,
}: {
  from: Vec3;
  to: Vec3;
  lookAt: Vec3;
  duration?: number;
  drift?: number;
}) {
  const { camera } = useThree();
  const started = useRef<number | null>(null);
  const [fx, fy, fz] = from;
  const [tx, ty, tz] = to;
  const [lx, ly, lz] = lookAt;
  const fromV = useMemo(() => new THREE.Vector3(fx, fy, fz), [fx, fy, fz]);
  const toV = useMemo(() => new THREE.Vector3(tx, ty, tz), [tx, ty, tz]);
  const lookV = useMemo(() => new THREE.Vector3(lx, ly, lz), [lx, ly, lz]);

  useFrame(({ clock }) => {
    if (started.current === null) started.current = clock.elapsedTime;
    const t = Math.min(1, (clock.elapsedTime - started.current) / duration);
    const eased = t * t * (3 - 2 * t);
    camera.position.lerpVectors(fromV, toV, eased);
    if (drift) camera.position.x += Math.sin(clock.elapsedTime * 0.55) * drift;
    camera.lookAt(lookV);
  });
  return null;
}

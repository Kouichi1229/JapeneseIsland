"use client";

import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import type { ShrineRouteNodeId } from "@/data/culture/shrineRituals";
import { SHRINE_MATERIALS as M } from "../shrineSceneMaterials";
import { WORLD_FLOAT_LABEL_CLASS } from "@/components/world/WorldFloatLabel";
import { HIT_MATERIAL, RING_MATERIALS } from "./sceneResources";
import type { NodePoint } from "./shrineLayout";

export function EggBeacon({
  point,
  label,
  completed,
  onSelect,
}: {
  point: NodePoint;
  label: string;
  completed: boolean;
  onSelect: () => void;
}) {
  const orb = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!orb.current) return;
    orb.current.rotation.y = clock.elapsedTime * 0.9;
    orb.current.position.y = 1.75 + Math.sin(clock.elapsedTime * 2.1) * 0.08;
  });
  return <group position={[point.x, 0, point.z]}>
    <group
      ref={orb}
      position={[0, 1.75, 0]}
      onClick={(event) => {
        event.stopPropagation();
        onSelect();
      }}
    >
      <mesh>
        <octahedronGeometry args={[0.27, 0]} />
        <meshStandardMaterial color={completed ? "#9fe6b0" : "#ffd873"} emissive={completed ? "#5fbf7a" : "#ffb347"} emissiveIntensity={1.25} transparent opacity={0.92} toneMapped={false} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.44, 0.028, 8, 26]} />
        <meshStandardMaterial color="#fff3c9" emissive="#ffd873" emissiveIntensity={1.4} toneMapped={false} />
      </mesh>
    </group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.08, 0]}>
      <ringGeometry args={[0.7, 0.86, 28]} />
      <meshBasicMaterial color={completed ? "#9fe6b0" : "#ffd873"} transparent opacity={0.5} side={THREE.DoubleSide} />
    </mesh>
    <Html position={[0, 2.55, 0]} center distanceFactor={16} style={{ pointerEvents: "none" }} zIndexRange={[1, 10]}>
      <span className={`shrine-landmark-label ${WORLD_FLOAT_LABEL_CLASS} is-egg ${completed ? "is-done" : ""}`}>{label}</span>
    </Html>
  </group>;
}

export function NodeRing({ point, state }: { point: NodePoint; state: "idle" | "current" | "done" | "near" }) {
  const ring = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!ring.current) return;
    const pulse = state === "near" ? 1 + Math.sin(clock.elapsedTime * 4.4) * 0.09 : 1;
    ring.current.scale.setScalar(pulse);
  });
  const material = RING_MATERIALS[state];
  return <group position={[point.x, 0, point.z]}>
    <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.07, 0]} material={material}>
      <ringGeometry args={[0.8, 1.05, 26]} />
    </mesh>
    {state === "near" && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.055, 0]} material={RING_MATERIALS.glow}>
      <circleGeometry args={[1.1, 26]} />
    </mesh>}
  </group>;
}

export function StationMarker({ point }: { point: NodePoint }) {
  return <group position={[point.x, 0, point.z]}>
    <mesh position={[0, 3.3, 0]} rotation={[Math.PI, 0, 0]} material={M.gold}>
      <coneGeometry args={[0.32, 0.7, 5]} />
    </mesh>
    <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M.gold}>
      <ringGeometry args={[0.9, 1.05, 24]} />
    </mesh>
  </group>;
}

export function NodeHitArea({ node, point, onSelect }: { node: ShrineRouteNodeId; point: NodePoint; onSelect: (node: ShrineRouteNodeId) => void }) {
  return <mesh
    position={[point.x, 1.6, point.z]}
    material={HIT_MATERIAL}
    onClick={(event) => {
      event.stopPropagation();
      onSelect(node);
    }}
  >
    <cylinderGeometry args={[point.radius * 0.72, point.radius * 0.72, 3.2, 10]} />
  </mesh>;
}

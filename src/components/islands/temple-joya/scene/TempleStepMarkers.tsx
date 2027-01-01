"use client";

/**
 * 古寺五步的 3D 感應節點：地面暖金光圈＋可點擊的透明圓柱熱區。
 *
 * 光圈狀態與右側面板同步（已完成綠圈、進行中金圈、尚未解鎖淡圈）；
 * 點任一節點會把玩家角色帶到該地標前，並由頁面切換成古寺參拜模式。
 * 座標全部讀 `TEMPLE_PILGRIMAGE_STEPS` 的 `anchor`，不在元件內另寫一套。
 */
import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { TEMPLE_PILGRIMAGE_STEPS, type TempleStepId } from "@/data/culture/templePilgrimage";
import { templeStepState, type TempleStepState } from "@/features/culture/temple/engine/templeWorshipMode";
import { HIT_MATERIAL, RING_MATERIALS } from "@/components/islands/shrine-goshuin/scenes/sceneResources";

const RING_STATE: Record<TempleStepState, keyof typeof RING_MATERIALS> = {
  done: "done",
  current: "current",
  locked: "idle",
};

function StepRing({ x, z, radius, state }: { x: number; z: number; radius: number; state: TempleStepState }) {
  const ring = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!ring.current) return;
    const pulse = state === "current" ? 1 + Math.sin(clock.elapsedTime * 3.2) * 0.08 : 1;
    ring.current.scale.setScalar(pulse);
  });
  return <group position={[x, 0, z]}>
    <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.08, 0]} material={RING_MATERIALS[RING_STATE[state]]}>
      <ringGeometry args={[radius * 0.62, radius * 0.74, 30]} />
    </mesh>
    {state === "current" && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]} material={RING_MATERIALS.glow}>
      <circleGeometry args={[radius * 0.78, 30]} />
    </mesh>}
  </group>;
}

export default function TempleStepMarkers({
  completedSteps,
  onSelectStep,
}: {
  completedSteps: readonly TempleStepId[];
  onSelectStep: (stepId: TempleStepId) => void;
}) {
  return <group name="temple-step-markers">
    {TEMPLE_PILGRIMAGE_STEPS.map((step) => {
      const state = templeStepState(step.id, completedSteps);
      const { x, z, radius } = step.anchor;
      return <group key={`temple-step-${step.id}`}>
        <StepRing x={x} z={z} radius={radius} state={state} />
        <mesh
          position={[x, 1.7, z]}
          material={HIT_MATERIAL}
          onClick={(event) => {
            event.stopPropagation();
            onSelectStep(step.id);
          }}
        >
          <cylinderGeometry args={[radius * 0.8, radius * 0.8, 3.4, 10]} />
        </mesh>
      </group>;
    })}
  </group>;
}

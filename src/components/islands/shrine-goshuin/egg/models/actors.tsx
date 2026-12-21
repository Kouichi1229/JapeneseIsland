"use client";

import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import type { CharacterAppearance } from "@/types";
import CharacterModel from "@/components/world/CharacterModel";
import { SHRINE_MATERIALS as M } from "../../shrineSceneMaterials";

/** 登上大石段的角色：沿 12 階石階往上走，演出結束後站在階頂俯瞰鎌倉參道。 */
export function ClimbingActor({ appearance, phase, hanging = false }: { appearance: CharacterAppearance; phase: "idle" | "climbing" | "view"; hanging?: boolean }) {
  const group = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const progress = useRef(0);
  const state = useRef({ moving: false });

  useFrame(({ clock }, delta) => {
    const target = phase === "idle" ? 0 : 1;
    progress.current = THREE.MathUtils.damp(progress.current, target, 1.9, delta);
    const p = progress.current;
    state.current.moving = phase === "climbing";
    if (!group.current) return;
    group.current.position.set(0, 0.1 + p * 1.95, 3.2 - p * 7.5);
    group.current.rotation.y = Math.PI;
    if (body.current) {
      // 掛繪馬時踮腳抬手，把繪馬送上木架。
      const reach = hanging ? 0.26 : 0;
      body.current.rotation.x = THREE.MathUtils.damp(body.current.rotation.x, reach, 6, delta);
      body.current.position.y = hanging ? Math.abs(Math.sin(clock.elapsedTime * 6)) * 0.06 : 0;
    }
  });

  return <group ref={group} position={[0, 0.1, 3.2]} rotation={[0, Math.PI, 0]}>
    <group ref={body}>
      <CharacterModel appearance={appearance} stateRef={state} showPet={false} scale={0.86} />
    </group>
  </group>;
}

/** 出雲古禮角色：鞠躬（二拜）、雙手合掌拍擊（四拍手）、最後一拜，全部由同一個角色模型演出。 */
export function RitualActor({ appearance, claps, total, pulse, bowPulse, bowed }: { appearance: CharacterAppearance; claps: number; total: number; pulse: number; bowPulse: number; bowed: boolean }) {
  const root = useRef<THREE.Group>(null);
  const left = useRef<THREE.Group>(null);
  const right = useRef<THREE.Group>(null);
  const seen = useRef(0);
  const seenBow = useRef(0);
  const strikeStart = useRef<number | null>(null);
  const bowStart = useRef<number | null>(null);
  const lean = useRef(0);
  const state = useRef({ moving: false });
  const clapsDone = claps >= total;

  useFrame(({ clock }, delta) => {
    const time = clock.elapsedTime;
    if (pulse !== seen.current) {
      seen.current = pulse;
      strikeStart.current = time;
      bowStart.current = time;
    }
    if (bowPulse !== seenBow.current) {
      seenBow.current = bowPulse;
      bowStart.current = time;
    }
    const strikeElapsed = strikeStart.current === null ? 99 : time - strikeStart.current;
    const strike = strikeElapsed < 0.4 ? Math.sin((strikeElapsed / 0.4) * Math.PI) : 0;
    const gap = clapsDone ? 0.035 : 0.3 - 0.26 * strike;
    if (left.current) left.current.position.x = -0.16 - gap / 2;
    if (right.current) right.current.position.x = 0.16 + gap / 2;

    // 前兩拍配合「二拜」深鞠躬，後兩拍是拍手時的自然前傾；完成四拍後由玩家觸發最後一拜。
    const bowElapsed = bowStart.current === null ? 99 : time - bowStart.current;
    const ritualBow = claps > 0 && claps <= 2 ? 0.42 : 0.18;
    const tapBow = bowElapsed < 0.72 ? Math.sin((bowElapsed / 0.72) * Math.PI) * ritualBow : 0;
    lean.current = THREE.MathUtils.damp(lean.current, bowed ? 0.62 : tapBow, 10, delta);
    if (root.current) root.current.rotation.x = lean.current;
  });

  return <group ref={root} position={[0, 0, 1.15]}>
    <CharacterModel appearance={appearance} stateRef={state} showPet={false} scale={0.95} />
    <group position={[0, 0.9, 0.34]}>
      {[-1, 1].map((side) => <group key={`ritual-hand-${side}`} ref={side === -1 ? left : right} position={[side * 0.31, 0, 0]}>
        <mesh castShadow material={M.lightWood}>
          <boxGeometry args={[0.15, 0.21, 0.07]} />
        </mesh>
        {[0, 1, 2, 3].map((index) => <mesh key={`ritual-finger-${index}`} position={[0, 0.15, 0.012]} rotation={[0, 0, (index - 1.5) * 0.06]} material={M.lightWood}>
          <boxGeometry args={[0.032, 0.15 - Math.abs(index - 1.5) * 0.02, 0.05]} />
        </mesh>)}
      </group>)}
    </group>
  </group>;
}

/** 靜心一禮的角色：在正宮前深深鞠躬。 */
export function QuietActor({ appearance, pulse }: { appearance: CharacterAppearance; pulse: number }) {
  const group = useRef<THREE.Group>(null);
  const lean = useRef(0);
  const started = useRef<number | null>(null);
  const seen = useRef(0);
  const state = useRef({ moving: false });

  useFrame(({ clock }, delta) => {
    const time = clock.elapsedTime;
    if (pulse !== seen.current) {
      seen.current = pulse;
      if (pulse > 0) started.current = time;
    }
    const age = started.current === null ? 99 : time - started.current;
    const target = age < 1.7 ? Math.sin(Math.min(1, age / 1.7) * Math.PI) * 0.58 : 0;
    lean.current = THREE.MathUtils.damp(lean.current, target, 8, delta);
    if (group.current) group.current.rotation.x = lean.current;
  });

  return <group ref={group} position={[1.5, 0.05, -3.4]} rotation={[0, -0.5, 0]}>
    <CharacterModel appearance={appearance} stateRef={state} showPet={false} scale={0.9} />
  </group>;
}

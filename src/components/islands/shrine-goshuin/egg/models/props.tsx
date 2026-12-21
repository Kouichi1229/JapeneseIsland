"use client";

import { useCallback, useRef } from "react";
import * as THREE from "three";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { SHRINE_MATERIALS as M } from "../../shrineSceneMaterials";
import { HitBox } from "../eggHitBox";
import type { Vec3 } from "../types";

/** 石燈籠與寶珠：點擊後寶珠在 3D 空間中升起並發光。 */
export function StoneLanternOrb({ phase, onLift }: { phase: "idle" | "lifting" | "done"; onLift: () => void }) {
  const orb = useRef<THREE.Group>(null);
  const glow = useRef<THREE.MeshStandardMaterial>(null);

  useFrame(({ clock }) => {
    if (orb.current) {
      const targetY = phase === "idle" ? 1.74 : 2.62;
      orb.current.position.y = THREE.MathUtils.damp(orb.current.position.y, targetY, 4.2, 0.016);
    }
    if (glow.current) {
      const base = phase === "idle" ? 0.15 : 0.85;
      glow.current.emissiveIntensity = base + Math.sin(clock.elapsedTime * 3.4) * 0.18;
    }
  });

  return <group>
    <mesh position={[0, 0.16, 0]} castShadow material={M.stone}><cylinderGeometry args={[0.6, 0.74, 0.32, 8]} /></mesh>
    <mesh position={[0, 0.72, 0]} castShadow material={M.stone}><cylinderGeometry args={[0.22, 0.28, 0.88, 8]} /></mesh>
    <mesh position={[0, 1.28, 0]} castShadow material={M.stone}><boxGeometry args={[0.62, 0.5, 0.62]} /></mesh>
    <mesh position={[0, 1.58, 0]} castShadow material={M.stone}><coneGeometry args={[0.68, 0.36, 4]} /></mesh>
    <group ref={orb} position={[0, 1.74, 0]}>
      <mesh castShadow>
        <sphereGeometry args={[0.34, 26, 20]} />
        <meshStandardMaterial
          ref={glow}
          color={phase === "idle" ? "#f7efd8" : "#fff4c4"}
          emissive="#ffd873"
          emissiveIntensity={0.15}
          roughness={0.35}
          metalness={0.12}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.38, 0]}>
        <ringGeometry args={[0.38, 0.48, 32]} />
        <meshBasicMaterial color="#ffd873" transparent opacity={phase === "idle" ? 0.25 : 0.7} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
    <HitBox position={[0, 1.95, 0]} size={[1.7, 1.9, 1.7]} onClick={onLift} />
  </group>;
}

/** 水面上的和紙：點擊後沉入水中並浮現「大吉・縁結び」。 */
export function WashiPaper({ phase, onSoak }: { phase: "idle" | "soaking" | "revealed"; onSoak: () => void }) {
  const paper = useRef<THREE.Group>(null);

  useFrame(() => {
    if (!paper.current) return;
    const targetY = phase === "idle" ? 0.5 : 0.12;
    paper.current.position.y = THREE.MathUtils.damp(paper.current.position.y, targetY, 3.4, 0.016);
    paper.current.rotation.z = THREE.MathUtils.damp(paper.current.rotation.z, phase === "idle" ? 0.04 : 0, 3, 0.016);
  });

  return <group ref={paper} position={[0, 0.5, 0.25]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} castShadow>
      <planeGeometry args={[1.7, 1.15]} />
      <meshStandardMaterial color="#fdfaf2" roughness={0.85} side={THREE.DoubleSide} />
    </mesh>
    <Html position={[0, 0.06, 0]} center distanceFactor={6.5} zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
      <div className={`shrine-egg3d-fortune ${phase}`}>
        {"大吉・縁結び".split("").map((char, index) => <b key={`fortune-${index}`} style={{ animationDelay: `${0.12 * index}s` }}>{char}</b>)}
      </div>
    </Html>
    <HitBox position={[0, 0.1, 0]} size={[2.4, 0.9, 1.9]} onClick={onSoak} />
  </group>;
}

export function OmikujiTube({ phase, onShake }: { phase: "idle" | "shaking" | "dropped"; onShake: () => void }) {
  const tube = useRef<THREE.Group>(null);
  const stick = useRef<THREE.Group>(null);
  const startedAt = useRef<number | null>(null);
  const fallAt = useRef<number | null>(null);
  const drag = useRef<{ startX: number; total: number } | null>(null);

  const onPointerDown = useCallback((event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    drag.current = { startX: event.clientX, total: 0 };
  }, []);

  const onPointerMove = useCallback((event: ThreeEvent<PointerEvent>) => {
    if (!drag.current) return;
    drag.current.total = Math.abs(event.clientX - drag.current.startX);
  }, []);

  const onPointerUp = useCallback((event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    const travelled = drag.current?.total ?? 0;
    drag.current = null;
    // 左右搖晃超過 24px 才視為「搖籤筒」；單純點擊由 onClick 觸發。
    if (travelled >= 24) onShake();
  }, [onShake]);

  useFrame(({ clock }) => {
    const now = clock.elapsedTime;
    if (tube.current) {
      if (phase === "idle") {
        tube.current.rotation.z = Math.sin(now * 1.1) * 0.03;
        tube.current.rotation.x = 0;
        tube.current.position.y = 0.98;
      } else {
        if (startedAt.current === null) startedAt.current = now;
        const elapsed = now - startedAt.current;
        const energy = Math.max(0, 1 - elapsed / 1.1);
        tube.current.rotation.z = Math.sin(elapsed * 26) * 0.34 * energy + (phase === "dropped" ? 0.34 : 0);
        tube.current.rotation.x = Math.cos(elapsed * 19) * 0.18 * energy;
        tube.current.position.y = 0.98 + Math.abs(Math.sin(elapsed * 17)) * 0.05 * energy;
      }
    }
    if (stick.current) {
      if (phase === "dropped") {
        if (fallAt.current === null) fallAt.current = now;
        const t = Math.min(1, (now - fallAt.current) / 0.85);
        stick.current.visible = true;
        stick.current.position.set(0.46 + t * 0.2, 0.86 - t * 0.62, 0.52 + t * 0.14);
        stick.current.rotation.z = 0.55 + t * 0.95;
      } else {
        stick.current.visible = false;
      }
    }
  });

  return <>
    <HitBox
      position={[0, 0.98, 0]}
      size={[1.5, 1.9, 1.5]}
      onClick={onShake}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
    >
      <group ref={tube} position={[0, 0.98, 0]}>
        <mesh castShadow material={M.lightWood}>
          <cylinderGeometry args={[0.32, 0.36, 1.2, 6]} />
        </mesh>
        <mesh position={[0, 0.6, 0]} castShadow material={M.wood}>
          <cylinderGeometry args={[0.34, 0.34, 0.07, 6]} />
        </mesh>
        {[-0.12, 0, 0.12].map((x) => <mesh key={`stick-${x}`} position={[x, 0.16, 0]} castShadow material={M.white}>
          <boxGeometry args={[0.06, 0.82, 0.06]} />
        </mesh>)}
        <mesh position={[0, -0.05, 0.33]} material={M.vermilion}>
          <boxGeometry args={[0.2, 0.3, 0.02]} />
        </mesh>
      </group>
    </HitBox>
    <group ref={stick} visible={false} position={[0.46, 0.86, 0.52]}>
      <mesh castShadow material={M.white}>
        <boxGeometry args={[0.08, 0.98, 0.08]} />
      </mesh>
      <mesh position={[0, 0.26, 0]} material={M.vermilion}>
        <boxGeometry args={[0.09, 0.22, 0.09]} />
      </mesh>
    </group>
  </>;
}

/** 蝴蝶結花帶：先繞上欄杆，再長出左右緞帶耳、中央結與垂尾，之後隨風輕擺。 */
export function Ribbon({ x, visible, color, phase, pulse }: { x: number; visible: boolean; color: string; phase: number; pulse: number }) {
  const group = useRef<THREE.Group>(null);
  const band = useRef<THREE.Group>(null);
  const bow = useRef<THREE.Group>(null);
  const seen = useRef(0);
  const started = useRef<number | null>(null);

  useFrame(({ clock }) => {
    if (!group.current) return;
    const t = clock.elapsedTime;
    if (pulse !== seen.current) {
      seen.current = pulse;
      started.current = t;
    }
    const elapsed = started.current === null ? 99 : t - started.current;
    const bandProgress = Math.min(1, elapsed / 0.5);
    const bowProgress = Math.min(1, Math.max(0, (elapsed - 0.45) / 0.75));
    if (band.current) band.current.scale.setScalar(0.2 + bandProgress * 0.8);
    if (bow.current) {
      const eased = bowProgress * bowProgress * (3 - 2 * bowProgress);
      bow.current.scale.setScalar(0.05 + eased * 0.95);
      bow.current.rotation.z = Math.sin(t * 1.6 + phase) * 0.12 * bowProgress;
    }
    group.current.rotation.x = Math.cos(t * 1.2 + phase) * 0.07;
    group.current.rotation.z = Math.sin(t * 1.9 + phase) * 0.05;
  });

  if (!visible) return null;
  return <group ref={group} position={[x, 1.46, 0.04]}>
    <group ref={band}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.13, 0.035, 8, 18]} />
        <meshStandardMaterial color={color} roughness={0.5} />
      </mesh>
    </group>
    <group ref={bow} position={[0, -0.12, 0.05]}>
      {[-1, 1].map((side) => <mesh key={`bow-loop-${side}`} position={[side * 0.1, 0.03, 0]} rotation={[0, 0, side * 0.6]} scale={[1, 0.7, 0.55]}>
        <torusGeometry args={[0.1, 0.036, 8, 16]} />
        <meshStandardMaterial color={color} roughness={0.42} metalness={0.08} />
      </mesh>)}
      <mesh position={[0, 0.01, 0.02]}>
        <sphereGeometry args={[0.052, 10, 8]} />
        <meshStandardMaterial color={color} roughness={0.38} metalness={0.08} />
      </mesh>
      {[-1, 1].map((side) => <mesh key={`bow-tail-${side}`} position={[side * 0.05, -0.32, 0]} rotation={[0.08, 0, side * 0.12]}>
        <boxGeometry args={[0.085, 0.6, 0.022]} />
        <meshStandardMaterial color={color} roughness={0.5} />
      </mesh>)}
    </group>
  </group>;
}

/** 武士繪馬沿弧線飛上木架的短動畫；結束後由木架上的固定繪馬接手。 */
export function HangingEmaPlaque({ from, to, runKey }: { from: Vec3; to: Vec3; runKey: number }) {
  const group = useRef<THREE.Group>(null);
  const started = useRef<number | null>(null);
  const seen = useRef(0);
  const [fx, fy, fz] = from;
  const [tx, ty, tz] = to;

  useFrame(({ clock }) => {
    if (!group.current) return;
    if (runKey !== seen.current) {
      seen.current = runKey;
      started.current = clock.elapsedTime;
    }
    const elapsed = started.current === null ? 99 : clock.elapsedTime - started.current;
    const t = Math.min(1, elapsed / 1.05);
    const eased = t * t * (3 - 2 * t);
    group.current.visible = t < 1;
    group.current.position.set(
      fx + (tx - fx) * eased,
      fy + (ty - fy) * eased + Math.sin(eased * Math.PI) * 0.75,
      fz + (tz - fz) * eased,
    );
    group.current.rotation.y = eased * Math.PI * 0.7;
    group.current.rotation.z = Math.sin(eased * Math.PI) * 0.35;
  });

  return <group ref={group} position={from}>
    <mesh material={M.vermilion}><boxGeometry args={[0.32, 0.24, 0.04]} /></mesh>
    <mesh position={[0, 0.14, 0]} rotation={[0, 0, 0.3]} material={M.vermilion}><boxGeometry args={[0.28, 0.05, 0.03]} /></mesh>
    <mesh position={[0.1, 0.21, 0]} rotation={[0, 0, 0.9]} material={M.vermilion}><boxGeometry args={[0.22, 0.05, 0.03]} /></mesh>
  </group>;
}

/** 拜殿前的金色音波光環：每拍手一次擴散一圈，四次拍手留下四道金色光環。 */
export function ClapSoundWaves({ pulse, claps, total }: { pulse: number; claps: number; total: number }) {
  const group = useRef<THREE.Group>(null);
  const seen = useRef(0);
  const started = useRef<number | null>(null);

  useFrame(({ clock }) => {
    if (!group.current) return;
    if (pulse !== seen.current) {
      seen.current = pulse;
      started.current = clock.elapsedTime;
    }
    const elapsed = started.current === null ? 99 : clock.elapsedTime - started.current;
    group.current.children.forEach((child, index) => {
      const mesh = child as THREE.Mesh;
      const material = mesh.material as THREE.MeshBasicMaterial;
      if (index === 0) {
        mesh.visible = elapsed < 1.1;
        mesh.scale.setScalar(0.45 + elapsed * 1.5);
        material.opacity = Math.max(0, 0.62 * (1 - elapsed / 1.1));
        return;
      }
      mesh.visible = index <= claps;
      material.opacity = 0.24 + 0.46 * Math.min(1, Math.max(0, claps - index + 1));
    });
  });

  return <group ref={group} position={[0, 1.35, 1.5]}>
    <mesh>
      <torusGeometry args={[0.52, 0.04, 6, 40]} />
      <meshBasicMaterial color="#ffd76a" transparent opacity={0.75} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} />
    </mesh>
    {Array.from({ length: total }, (_, index) => <mesh key={`clap-halo-${index}`} scale={0.55 + index * 0.26}>
      <torusGeometry args={[0.52, 0.024, 6, 40]} />
      <meshBasicMaterial color="#ffe6a0" transparent opacity={0.3} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} />
    </mesh>)}
  </group>;
}

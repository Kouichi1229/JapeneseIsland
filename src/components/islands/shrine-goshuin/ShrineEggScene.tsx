"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import type { CharacterAppearance } from "@/types";
import type { ShrineCultureItem } from "@/features/culture/types";
import CharacterModel from "@/components/world/CharacterModel";
import { canvasDpr, canvasGl } from "@/utils/canvasQuality";
import { getSanpaiClapPlan } from "@/features/culture/shrine/sanpaiRhythm";
import {
  playDangoChime,
  playForestBirds,
  playGravelCrunch,
  playIslandTap,
  playKarutaHit,
  playKarutaMiss,
  playSuzuBell,
  playUiClick,
  playWaterPour,
} from "@/utils/soundEffects";

type Vec3 = [number, number, number];

export interface ShrineEggSceneProps {
  shrine: ShrineCultureItem;
  appearance: CharacterAppearance;
  finished: boolean;
  onFinish: () => void;
  onOpenOmikuji?: () => void;
  onOpenEma?: () => void;
}

function EggLights() {
  return <>
    <ambientLight intensity={0.72} />
    <hemisphereLight args={["#fff7e4", "#8d7d64", 0.7]} />
    <directionalLight position={[5, 9, 6]} intensity={1.15} color="#fff1d6" castShadow />
    <pointLight position={[0, 3.2, 3]} intensity={9} distance={13} decay={2} color="#ffcf8a" />
  </>;
}

function CineCamera({
  from,
  to,
  lookAt,
  duration = 2.4,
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
  const fromV = useMemo(() => new THREE.Vector3(...from), [from]);
  const toV = useMemo(() => new THREE.Vector3(...to), [to]);
  const lookV = useMemo(() => new THREE.Vector3(...lookAt), [lookAt]);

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

function OrbitCamera({
  target,
  radius,
  height,
  speed = 0.16,
  paused = false,
}: {
  target: Vec3;
  radius: number;
  height: number;
  speed?: number;
  paused?: boolean;
}) {
  const { camera } = useThree();
  const lookV = useMemo(() => new THREE.Vector3(...target), [target]);
  const frozen = useRef(0);
  useFrame(({ clock }) => {
    const angle = paused ? frozen.current : clock.elapsedTime * speed;
    if (!paused) frozen.current = angle;
    camera.position.set(target[0] + Math.cos(angle) * radius, height, target[2] + Math.sin(angle) * radius);
    camera.lookAt(lookV);
  });
  return null;
}

function Ripple({ active, delay = 0, color = "#bfe9f5", y = 0.02 }: { active: boolean; delay?: number; color?: string; y?: number }) {
  const mesh = useRef<THREE.Mesh>(null);
  const started = useRef<number | null>(null);
  useFrame(({ clock }) => {
    if (!mesh.current) return;
    if (!active) {
      mesh.current.visible = false;
      return;
    }
    if (started.current === null) started.current = clock.elapsedTime + delay;
    const elapsed = clock.elapsedTime - started.current;
    if (elapsed < 0) {
      mesh.current.visible = false;
      return;
    }
    mesh.current.visible = true;
    const cycle = elapsed % 2.2;
    mesh.current.scale.setScalar(0.25 + cycle * 1.15);
    (mesh.current.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.46 * (1 - cycle / 2.2));
  });
  return <mesh ref={mesh} rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]}>
    <ringGeometry args={[0.78, 1, 48]} />
    <meshBasicMaterial color={color} transparent opacity={0.4} side={THREE.DoubleSide} />
  </mesh>;
}

function Ground({ color = "#d8cbb2", y = 0 }: { color?: string; y?: number }) {
  return <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]} receiveShadow>
    <planeGeometry args={[40, 40]} />
    <meshStandardMaterial color={color} roughness={0.95} />
  </mesh>;
}

function FloatingTag({ children, position, tone = "light" }: { children: React.ReactNode; position: Vec3; tone?: "light" | "dark" }) {
  return <Html position={position} center distanceFactor={9} zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
    <div className={`shrine-egg3d-tag ${tone === "dark" ? "is-dark" : ""}`}>{children}</div>
  </Html>;
}

// ---------------------------------------------------------------- 1. 伏見稻荷・輕重石

function LiftStoneEgg({ shrine, finished, onFinish }: { shrine: ShrineCultureItem; finished: boolean; onFinish: () => void }) {
  const [charge, setCharge] = useState(0);
  const [result, setResult] = useState<"light" | "heavy" | null>(null);
  const chargeRef = useRef(0);
  const startRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const [pressed, setPressed] = useState(false);

  const stop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  useEffect(() => stop, [stop]);

  const start = useCallback(() => {
    if (finished || result) return;
    playUiClick();
    startRef.current = performance.now();
    setPressed(true);
    stop();
    const loop = (now: number) => {
      if (startRef.current === null) return;
      const value = Math.min(1.6, (now - startRef.current) / 1000);
      chargeRef.current = value;
      setCharge(value);
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
  }, [finished, result, stop]);

  const finishWith = useCallback((value: number) => {
    if (result || finished) return;
    const verdict = value >= 0.6 && value <= 1.15 ? "light" : "heavy";
    setResult(verdict);
    if (verdict === "light") {
      playDangoChime();
      navigator.vibrate?.(30);
    } else {
      playKarutaMiss();
    }
    onFinish();
  }, [finished, onFinish, result]);

  const release = useCallback(() => {
    const startedAt = startRef.current;
    stop();
    setPressed(false);
    if (startedAt === null || result || finished) return;
    startRef.current = null;
    const held = performance.now() - startedAt;
    if (held < 200) {
      // 反覆點擊也能累積舉起量；第 4 次點擊（約 1.0）落在輕重石的甜蜜區。
      const next = Math.min(1.6, chargeRef.current + 0.25);
      chargeRef.current = next;
      setCharge(next);
      if (next >= 0.85) finishWith(next);
      return;
    }
    finishWith(chargeRef.current);
  }, [finishWith, finished, result, stop]);

  useEffect(() => {
    if (!pressed) return;
    const onUp = () => release();
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [pressed, release]);

  const lift = Math.min(1, charge / 1.2);

  return <>
    <Canvas shadows dpr={canvasDpr(false)} gl={canvasGl(false)} camera={{ position: [3.6, 2.9, 4.6], fov: 42 }}>
      <color attach="background" args={[shrine.scene.skyTint]} />
      <EggLights />
      <CineCamera from={[3.6, 2.9, 4.6]} to={[2.3, 2.25, 3.4]} lookAt={[0, 1.45, 0]} duration={2.2} />
      <Ground color="#cbbfa8" />
      <group position={[0, 0, 0]}>
        <mesh position={[0, 0.16, 0]} castShadow>
          <cylinderGeometry args={[0.56, 0.7, 0.32, 8]} />
          <meshStandardMaterial color="#9b968b" roughness={0.9} flatShading />
        </mesh>
        <mesh position={[0, 0.72, 0]} castShadow>
          <cylinderGeometry args={[0.2, 0.26, 0.86, 8]} />
          <meshStandardMaterial color="#8f8a80" roughness={0.9} flatShading />
        </mesh>
        <mesh position={[0, 1.28, 0]} castShadow>
          <boxGeometry args={[0.58, 0.48, 0.58]} />
          <meshStandardMaterial color="#a7a196" roughness={0.86} flatShading />
        </mesh>
        <mesh position={[0, 1.56, 0]} castShadow>
          <coneGeometry args={[0.62, 0.34, 4]} />
          <meshStandardMaterial color="#8c877c" roughness={0.9} flatShading />
        </mesh>
        <group
          position={[0, 1.72 + lift * 0.92, 0]}
          onPointerDown={(event) => { event.stopPropagation(); start(); }}
          onPointerUp={(event) => { event.stopPropagation(); release(); }}
        >
          <mesh castShadow>
            <sphereGeometry args={[0.31, 28, 22]} />
            <meshStandardMaterial
              color={result === "heavy" ? "#b3ad9f" : "#f7efd8"}
              emissive={result === "light" ? "#ffd873" : "#3a2f1c"}
              emissiveIntensity={result === "light" ? 0.8 : 0.12}
              roughness={0.35}
              metalness={0.12}
            />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.34, 0]}>
            <ringGeometry args={[0.34, 0.42, 32]} />
            <meshBasicMaterial color="#ffd873" transparent opacity={0.55} side={THREE.DoubleSide} />
          </mesh>
        </group>
        <FloatingTag position={[0, 2.42, 0]}>おもかる石</FloatingTag>
      </group>
    </Canvas>
    <div className="shrine-egg3d-hud">
      <p className="shrine-egg3d-instruction">按住 3D 寶珠向上舉起，或反覆點擊感受它的重量</p>
      <div className="shrine-egg3d-meter" aria-hidden="true">
        <span style={{ width: `${Math.min(100, (charge / 1.6) * 100)}%` }} />
        <i className="shrine-egg3d-sweet" />
      </div>
      <div className="shrine-egg-actions">
        <button
          type="button"
          className="shrine-primary-button"
          disabled={finished || Boolean(result)}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            start();
          }}
          onPointerUp={release}
          onPointerCancel={() => { stop(); setPressed(false); setCharge(0); chargeRef.current = 0; }}
        >
          {result ? (result === "light" ? "比想像中輕！" : "比想像中重…") : "按住舉起おもかる石"}
        </button>
      </div>
      {result && <p className="shrine-egg-result" role="status">
        {result === "light"
          ? "思ったより軽い！願いが叶いそうです。"
          : "思ったより重い…もう少し頑張りが必要です。"}
      </p>}
    </div>
  </>;
}

// ---------------------------------------------------------------- 2. 下鴨神社・水占卜

function WaterFortuneEgg({ shrine, finished, onFinish }: { shrine: ShrineCultureItem; finished: boolean; onFinish: () => void }) {
  const [phase, setPhase] = useState<"idle" | "soaking" | "revealed">(finished ? "revealed" : "idle");
  const timerRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
  }, []);

  const soak = useCallback(() => {
    if (finished || phase !== "idle") return;
    playWaterPour();
    setPhase("soaking");
    timerRef.current = window.setTimeout(() => {
      setPhase("revealed");
      playDangoChime();
      onFinish();
    }, 1600);
  }, [finished, onFinish, phase]);

  return <>
    <Canvas shadows dpr={canvasDpr(false)} gl={canvasGl(false)} camera={{ position: [0, 6.2, 3.4], fov: 44 }}>
      <color attach="background" args={[shrine.scene.skyTint]} />
      <EggLights />
      <CineCamera from={[0, 6.2, 3.4]} to={[0, 3.4, 2.6]} lookAt={[0, 0, 0]} duration={2.4} />
      <Ground color="#9fae94" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
        <planeGeometry args={[7.6, 4.4]} />
        <meshStandardMaterial color="#79b6c9" roughness={0.25} metalness={0.1} transparent opacity={0.92} />
      </mesh>
      {[-3.2, 3.2].map((x) => <mesh key={`bank-${x}`} position={[x, 0.1, 0]} castShadow>
        <boxGeometry args={[1.2, 0.2, 4.8]} />
        <meshStandardMaterial color="#8d8a7d" roughness={0.95} flatShading />
      </mesh>)}
      {[0, 1, 2].map((index) => <Ripple key={`ripple-${index}`} active={phase !== "idle"} delay={index * 0.34} y={0.04} />)}
      <group
        position={[0, phase === "idle" ? 0.42 : 0.08, 0.5]}
        onClick={(event) => { event.stopPropagation(); soak(); }}
      >
        <mesh rotation={[-Math.PI / 2, 0, 0]} castShadow>
          <planeGeometry args={[1.5, 1.0]} />
          <meshStandardMaterial color="#fdfaf2" roughness={0.85} side={THREE.DoubleSide} />
        </mesh>
        <Html position={[0, 0.05, 0]} center distanceFactor={6} zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
          <div className={`shrine-egg3d-fortune ${phase}`}>
            {"大吉・縁結び".split("").map((char, index) => <b key={`fortune-${index}`} style={{ animationDelay: `${0.12 * index}s` }}>{char}</b>)}
          </div>
        </Html>
      </group>
      <group position={[0, 0.55, -1.7]}>
        <mesh castShadow><boxGeometry args={[2.4, 0.12, 0.8]} /><meshStandardMaterial color="#8a6136" roughness={0.8} /></mesh>
        <mesh position={[-1.0, -0.2, 0]}><boxGeometry args={[0.12, 0.5, 0.12]} /><meshStandardMaterial color="#6d4a2a" /></mesh>
        <mesh position={[1.0, -0.2, 0]}><boxGeometry args={[0.12, 0.5, 0.12]} /><meshStandardMaterial color="#6d4a2a" /></mesh>
      </group>
      <FloatingTag position={[0, 1.9, 0]}>水みくじ</FloatingTag>
    </Canvas>
    <div className="shrine-egg3d-hud">
      <p className="shrine-egg3d-instruction">點擊水面上的空白和紙，讓御手洗川的清水慢慢浮現運勢</p>
      <div className="shrine-egg-actions">
        <button type="button" className="shrine-primary-button" onClick={soak} disabled={finished || phase !== "idle"}>
          {phase === "idle" ? "浸入御手洗川" : phase === "soaking" ? "字跡正在浮現…" : "運勢已浮現"}
        </button>
      </div>
      {phase === "revealed" && <p className="shrine-egg-result" role="status">
        水面上浮現「大吉・縁結び」，把好緣分記在心裡就好。
      </p>}
    </div>
  </>;
}

// ---------------------------------------------------------------- 3. 淺草神社・六角籤筒

function ShakeOmikujiEgg({ shrine, finished, onFinish, onOpenOmikuji }: { shrine: ShrineCultureItem; finished: boolean; onFinish: () => void; onOpenOmikuji?: () => void }) {
  const [shakes, setShakes] = useState(finished ? 5 : 0);
  const [lastShakeAt, setLastShakeAt] = useState(0);
  const [dropped, setDropped] = useState(finished);
  const timerRef = useRef<number | null>(null);
  const target = 5;

  useEffect(() => () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
  }, []);

  const shake = useCallback(() => {
    if (shakes >= target) return;
    playIslandTap();
    navigator.vibrate?.(16);
    setLastShakeAt(performance.now());
    setShakes((value) => {
      const next = Math.min(target, value + 1);
      if (next >= target) {
        playKarutaHit(target);
        timerRef.current = window.setTimeout(() => setDropped(true), 360);
        onFinish();
      }
      return next;
    });
  }, [onFinish, shakes, target]);

  return <>
    <Canvas shadows dpr={canvasDpr(false)} gl={canvasGl(false)} camera={{ position: [2.1, 2.5, 3.4], fov: 42 }}>
      <color attach="background" args={[shrine.scene.skyTint]} />
      <EggLights />
      <CineCamera from={[2.1, 2.5, 3.4]} to={[1.15, 1.75, 2.5]} lookAt={[0, 0.9, 0]} duration={2.1} />
      <Ground color="#b9a68a" />
      <mesh position={[0, 0.22, 0]} receiveShadow>
        <boxGeometry args={[2.8, 0.24, 1.9]} />
        <meshStandardMaterial color="#7a4e2c" roughness={0.8} />
      </mesh>
      <OmikujiTube shakes={shakes} lastShakeAt={lastShakeAt} onShake={shake} dropped={dropped} />
      <FloatingTag position={[0, 2.3, 0]}>浅草おみくじ</FloatingTag>
      {dropped && <Html position={[0.8, 0.7, 0.5]} center distanceFactor={7} zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
        <div className="shrine-egg3d-poem" lang="ja">人の和を<br />大切にすれば<br />道は開く</div>
      </Html>}
    </Canvas>
    <div className="shrine-egg3d-hud">
      <p className="shrine-egg3d-instruction">點擊 3D 六角木籤筒搖晃 {target} 次，木籤就會掉出來</p>
      <div className="shrine-egg-dots" aria-label={`搖動進度 ${shakes} / ${target}`}>
        {Array.from({ length: target }, (_, index) => <span key={`shake-dot-${index}`} className={index < shakes ? "is-hit" : ""} />)}
      </div>
      <div className="shrine-egg-actions">
        <button type="button" className="shrine-primary-button" onClick={shake} disabled={shakes >= target}>
          {shakes >= target ? "籤筒已搖勻" : "搖動籤筒"}
        </button>
        {shakes >= target && onOpenOmikuji && <button type="button" className="shrine-ghost-button" onClick={onOpenOmikuji}>
          打開御神籤所抽籤
        </button>}
      </div>
    </div>
  </>;
}

function OmikujiTube({ shakes, lastShakeAt, onShake, dropped }: { shakes: number; lastShakeAt: number; onShake: () => void; dropped: boolean }) {
  const tube = useRef<THREE.Group>(null);
  const stick = useRef<THREE.Group>(null);
  const droppedAt = useRef<number | null>(null);
  useFrame(({ clock }) => {
    const now = performance.now();
    if (tube.current) {
      const since = now - lastShakeAt;
      const energy = lastShakeAt > 0 && since < 420 ? Math.exp(-since / 190) : 0;
      tube.current.rotation.z = Math.sin(since / 42) * 0.26 * energy;
      tube.current.rotation.x = Math.cos(since / 55) * 0.16 * energy;
      tube.current.position.y = 0.95 + Math.abs(Math.sin(since / 50)) * 0.06 * energy;
    }
    if (stick.current) {
      if (dropped) {
        if (droppedAt.current === null) droppedAt.current = clock.elapsedTime;
        const t = Math.min(1, (clock.elapsedTime - droppedAt.current) / 0.9);
        stick.current.visible = true;
        stick.current.position.set(0.42 + t * 0.18, 0.72 - t * 0.5, 0.46 + t * 0.12);
        stick.current.rotation.z = 0.5 + t * 0.9;
      } else {
        stick.current.visible = false;
      }
    }
  });
  return <>
    <group ref={tube} position={[0, 0.95, 0]} onClick={(event) => { event.stopPropagation(); onShake(); }}>
      <mesh castShadow>
        <cylinderGeometry args={[0.3, 0.34, 1.15, 6]} />
        <meshStandardMaterial color="#c49a63" roughness={0.72} flatShading />
      </mesh>
      <mesh position={[0, 0.56, 0]} castShadow>
        <cylinderGeometry args={[0.32, 0.32, 0.06, 6]} />
        <meshStandardMaterial color="#8a6136" roughness={0.8} flatShading />
      </mesh>
      {[-0.12, 0, 0.12].map((x) => <mesh key={`stick-${x}`} position={[x, 0.12, 0]} castShadow>
        <boxGeometry args={[0.06, 0.78, 0.06]} />
        <meshStandardMaterial color="#fdf7ea" roughness={0.7} />
      </mesh>)}
      <mesh position={[0, -0.05, 0.31]} rotation={[0, 0, 0]}>
        <boxGeometry args={[0.18, 0.28, 0.02]} />
        <meshStandardMaterial color="#a93232" roughness={0.7} />
      </mesh>
    </group>
    <group ref={stick} visible={false} position={[0.42, 0.72, 0.46]}>
      <mesh castShadow>
        <boxGeometry args={[0.07, 0.92, 0.07]} />
        <meshStandardMaterial color="#fdf7ea" roughness={0.68} />
      </mesh>
      <mesh position={[0, 0.24, 0]}>
        <boxGeometry args={[0.08, 0.2, 0.08]} />
        <meshStandardMaterial color="#a93232" roughness={0.7} />
      </mesh>
    </group>
  </>;
}

// ---------------------------------------------------------------- 4. 桜神宮・結緣花帶

function TieRibbonEgg({ shrine, finished, onFinish }: { shrine: ShrineCultureItem; finished: boolean; onFinish: () => void }) {
  const [color, setColor] = useState<"sakura" | "rose" | "peach">("sakura");
  const [tied, setTied] = useState(finished ? 1 : 0);
  const [message, setMessage] = useState<string | null>(null);
  const palette = { sakura: "#f2a6bd", rose: "#d9648a", peach: "#f6c1a8" } as const;

  const tie = useCallback(() => {
    if (tied >= 3) return;
    playSuzuBell();
    navigator.vibrate?.(24);
    const next = tied + 1;
    setTied(next);
    setMessage("花帯を結びました。願いが風に揺れています。");
    if (next === 1 && !finished) onFinish();
  }, [finished, onFinish, tied]);

  return <>
    <Canvas shadows dpr={canvasDpr(false)} gl={canvasGl(false)} camera={{ position: [2.3, 1.9, 3.3], fov: 42 }}>
      <color attach="background" args={[shrine.scene.skyTint]} />
      <EggLights />
      <CineCamera from={[2.3, 1.9, 3.3]} to={[1.15, 1.45, 2.4]} lookAt={[0, 1.15, 0]} duration={2.1} />
      <Ground color="#e3c6d0" />
      {[-1.7, 1.7].map((x) => <mesh key={`post-${x}`} position={[x, 0.8, 0]} castShadow>
        <boxGeometry args={[0.16, 1.6, 0.16]} />
        <meshStandardMaterial color="#7a4e2c" roughness={0.85} />
      </mesh>)}
      <mesh position={[0, 1.42, 0]} castShadow>
        <boxGeometry args={[3.7, 0.14, 0.18]} />
        <meshStandardMaterial color="#8a6136" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.98, 0]} castShadow>
        <boxGeometry args={[3.5, 0.1, 0.14]} />
        <meshStandardMaterial color="#8a6136" roughness={0.8} />
      </mesh>
      <group onClick={(event) => { event.stopPropagation(); tie(); }}>
        {[-0.75, 0, 0.75].map((x, index) => <Ribbon key={`ribbon-${x}`} x={x} visible={index < tied} color={palette[color]} phase={index} />)}
        {[-0.75, 0, 0.75].map((x) => <mesh key={`knot-hit-${x}`} position={[x, 1.34, 0]}>
          <sphereGeometry args={[0.1, 10, 8]} />
          <meshStandardMaterial color="#e88fb0" roughness={0.6} />
        </mesh>)}
      </group>
      <FloatingTag position={[0, 2.2, 0]}>えんむすび花帯</FloatingTag>
    </Canvas>
    <div className="shrine-egg3d-hud">
      <p className="shrine-egg3d-instruction">點擊 3D 欄杆，親手繫上會隨風擺動的粉紅結緣花帶</p>
      <div className="shrine-egg-swatches" role="group" aria-label="花帶顏色">
        {(Object.keys(palette) as Array<keyof typeof palette>).map((key) => <button
          key={key}
          type="button"
          className={`shrine-egg-swatch ${color === key ? "is-active" : ""}`}
          style={{ background: palette[key] }}
          aria-label={`花帶顏色 ${key}`}
          onClick={() => { setColor(key); playUiClick(); }}
        />)}
      </div>
      <div className="shrine-egg-actions">
        <button type="button" className="shrine-primary-button" onClick={tie} disabled={tied >= 3}>
          {tied >= 3 ? "花帶已繫滿" : "繫上結緣花帶"}
        </button>
      </div>
      {message && <p className="shrine-egg-result" role="status">{message}</p>}
    </div>
  </>;
}

function Ribbon({ x, visible, color, phase }: { x: number; visible: boolean; color: string; phase: number }) {
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    const t = clock.elapsedTime;
    group.current.rotation.z = Math.sin(t * 1.7 + phase) * 0.14;
    group.current.rotation.x = Math.cos(t * 1.3 + phase) * 0.08;
  });
  if (!visible) return null;
  return <group ref={group} position={[x, 1.34, 0]}>
    <mesh position={[0, -0.38, 0]} castShadow>
      <boxGeometry args={[0.17, 0.76, 0.025]} />
      <meshStandardMaterial color={color} roughness={0.72} />
    </mesh>
    <mesh position={[0, -0.78, 0]} rotation={[0.1, 0, 0.16]}>
      <boxGeometry args={[0.15, 0.18, 0.025]} />
      <meshStandardMaterial color={color} roughness={0.72} />
    </mesh>
    <mesh position={[0, -0.03, 0]}>
      <torusGeometry args={[0.09, 0.035, 8, 14]} />
      <meshStandardMaterial color={color} roughness={0.6} />
    </mesh>
  </group>;
}

// ---------------------------------------------------------------- 5. 鶴岡八幡宮・大石段俯瞰

function ClimbViewEgg({ shrine, finished, onFinish, onOpenEma }: { shrine: ShrineCultureItem; finished: boolean; onFinish: () => void; onOpenEma?: () => void }) {
  const [phase, setPhase] = useState<"idle" | "climbing" | "view">(finished ? "view" : "idle");
  const [hung, setHung] = useState(finished);
  const timerRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
  }, []);

  const climb = useCallback(() => {
    if (phase !== "idle") return;
    playIslandTap();
    setPhase("climbing");
    timerRef.current = window.setTimeout(() => {
      setPhase("view");
      playDangoChime();
      onFinish();
    }, 1500);
  }, [onFinish, phase]);

  const hangEma = useCallback(() => {
    if (hung) return;
    playSuzuBell();
    navigator.vibrate?.(20);
    setHung(true);
  }, [hung]);

  return <>
    <Canvas shadows dpr={canvasDpr(false)} gl={canvasGl(false)} camera={{ position: [0, 3.2, 7.5], fov: 45 }}>
      <color attach="background" args={[shrine.scene.skyTint]} />
      <EggLights />
      {phase === "view" || phase === "climbing"
        ? <CineCamera key={phase} from={[0, 3.4, 7.5]} to={[0, 8.2, 15.5]} lookAt={[0, 0.8, -8]} duration={2.2} />
        : <CineCamera from={[0, 3.6, 8.5]} to={[0, 2.8, 6.6]} lookAt={[0, 2.0, -3]} duration={2.0} />}
      <Ground color="#e7e3d6" />
      {Array.from({ length: 12 }, (_, index) => <mesh key={`step-${index}`} position={[0, 0.1 + index * 0.16, 3.4 - index * 0.72]} receiveShadow>
        <boxGeometry args={[3.4, 0.18 + index * 0.02, 0.74]} />
        <meshStandardMaterial color={index % 2 === 0 ? "#cfcabb" : "#bdb8a9"} roughness={0.95} />
      </mesh>)}
      <group position={[0, 2.1, -5.4]}>
        <mesh position={[0, 0.05, 0]} receiveShadow><boxGeometry args={[5.4, 0.12, 3.2]} /><meshStandardMaterial color="#e9e5d8" roughness={0.9} /></mesh>
        <mesh position={[0, 0.7, -0.8]} castShadow><boxGeometry args={[2.6, 1.2, 1.4]} /><meshStandardMaterial color="#b23a2c" roughness={0.8} /></mesh>
        <mesh position={[0, 1.42, -0.8]} castShadow><boxGeometry args={[3.2, 0.24, 1.9]} /><meshStandardMaterial color="#4a4f47" roughness={0.8} /></mesh>
      </group>
      <group position={[0, 0.6, 6.4]}>
        <mesh position={[-1.1, 1.2, 0]}><boxGeometry args={[0.14, 2.4, 0.14]} /><meshStandardMaterial color="#b23a2c" /></mesh>
        <mesh position={[1.1, 1.2, 0]}><boxGeometry args={[0.14, 2.4, 0.14]} /><meshStandardMaterial color="#b23a2c" /></mesh>
        <mesh position={[0, 2.4, 0]}><boxGeometry args={[2.7, 0.16, 0.2]} /><meshStandardMaterial color="#b23a2c" /></mesh>
      </group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 9]} receiveShadow>
        <planeGeometry args={[4.2, 16]} />
        <meshStandardMaterial color="#d8d3c4" roughness={0.95} />
      </mesh>
      {Array.from({ length: 9 }, (_, index) => <mesh key={`city-${index}`} position={[-9 + (index % 3) * 3.4, 0.7 + (index % 2) * 0.4, -10 - Math.floor(index / 3) * 2.4]}>
        <boxGeometry args={[1.6, 1.4 + (index % 3) * 0.5, 1.4]} />
        <meshStandardMaterial color="#b9c0bd" roughness={0.9} />
      </mesh>)}
      <group position={[3.3, 2.1, -3.4]} onClick={(event) => { event.stopPropagation(); hangEma(); }}>
        <mesh position={[0, 0.7, 0]}><boxGeometry args={[0.14, 1.4, 0.14]} /><meshStandardMaterial color="#7a4e2c" /></mesh>
        <mesh position={[0.9, 0.7, 0]}><boxGeometry args={[0.14, 1.4, 0.14]} /><meshStandardMaterial color="#7a4e2c" /></mesh>
        <mesh position={[0.45, 1.35, 0]}><boxGeometry args={[1.3, 0.12, 0.12]} /><meshStandardMaterial color="#8a6136" /></mesh>
        <mesh position={[0.45, 1.06, 0.02]}>
          <boxGeometry args={[0.9, 0.1, 0.06]} />
          <meshStandardMaterial color="#8a6136" />
        </mesh>
        {[0.18, 0.48, 0.78].map((x, index) => <mesh key={`ema-${x}`} position={[x, 0.84, 0.02]} visible={hung || index === 0}>
          <boxGeometry args={[0.22, 0.16, 0.03]} />
          <meshStandardMaterial color={index === 0 || hung ? "#d8b26a" : "#c7a45a"} />
        </mesh>)}
        {hung && <mesh position={[0.45, 0.78, 0.03]}>
          <boxGeometry args={[0.24, 0.18, 0.035]} />
          <meshStandardMaterial color="#b23a2c" />
        </mesh>}
      </group>
      <FloatingTag position={[0, 4.4, -3]}>大石段の眺め</FloatingTag>
    </Canvas>
    <div className="shrine-egg3d-hud">
      <p className="shrine-egg3d-instruction">登上大石段後鏡頭會拉遠俯瞰鎌倉參道；再點擊右側 3D 繪馬架掛上武士繪馬</p>
      <div className="shrine-egg-actions">
        <button type="button" className="shrine-primary-button" onClick={climb} disabled={phase !== "idle"}>
          {phase === "idle" ? "登上大石段" : phase === "climbing" ? "一步步往上走…" : "俯瞰完成"}
        </button>
        {phase === "view" && <button type="button" className="shrine-ghost-button" onClick={hangEma} disabled={hung}>
          {hung ? "武士繪馬已掛上" : "掛上武士繪馬"}
        </button>}
        {hung && onOpenEma && <button type="button" className="shrine-ghost-button" onClick={onOpenEma}>
          前往繪馬掛所
        </button>}
      </div>
      {hung && <p className="shrine-egg-result" role="status">武士繪馬在風中輕輕擺動，鎌倉參道一覽無遺。</p>}
    </div>
  </>;
}

// ---------------------------------------------------------------- 6. 出雲大社・四拍手古禮

function FourClapEgg({ shrine, finished, onFinish }: { shrine: ShrineCultureItem; finished: boolean; onFinish: () => void }) {
  const plan = getSanpaiClapPlan(shrine.id);
  const [claps, setClaps] = useState(finished ? plan.clapCount : 0);
  const [hint, setHint] = useState<string | null>(null);
  const [pulse, setPulse] = useState(0);
  const lastRef = useRef(0);

  const clap = useCallback(() => {
    if (claps >= plan.clapCount) return;
    const now = performance.now();
    const gap = lastRef.current > 0 ? now - lastRef.current : Number.POSITIVE_INFINITY;
    if (gap < plan.minGapMs) {
      playKarutaMiss();
      setHint("古礼一拍一拍要清楚，再慢一點。");
      return;
    }
    lastRef.current = now;
    playKarutaHit(claps + 1);
    navigator.vibrate?.(20);
    setPulse((value) => value + 1);
    const next = claps + 1;
    setClaps(next);
    setHint(null);
    if (next >= plan.clapCount) {
      playSuzuBell();
      onFinish();
    }
  }, [claps, onFinish, plan.clapCount, plan.minGapMs]);

  return <>
    <Canvas shadows dpr={canvasDpr(false)} gl={canvasGl(false)} camera={{ position: [0, 1.1, 6.6], fov: 50 }}>
      <color attach="background" args={[shrine.scene.skyTint]} />
      <EggLights />
      <CineCamera from={[0, 1.0, 6.8]} to={[0, 1.55, 5.2]} lookAt={[0, 3.1, 0]} duration={2.6} drift={0.12} />
      <Ground color="#cbbfa4" />
      <ShimenawaScene />
      <ClapPulse pulse={pulse} />
      <FloatingTag position={[0, 4.5, 0]}>二拝四拍手一拝</FloatingTag>
    </Canvas>
    <div className="shrine-egg3d-hud">
      <p className="shrine-egg-chant" lang="ja">{plan.chantJa}</p>
      <p className="shrine-egg3d-instruction">點擊 3D 拜殿前的拍手區，依古禮完成四次清楚的拍手</p>
      <div className="shrine-egg-dots" aria-label={`拍手進度 ${claps} / ${plan.clapCount}`}>
        {Array.from({ length: plan.clapCount }, (_, index) => <span key={`clap-dot-${index}`} className={index < claps ? "is-hit" : ""} />)}
      </div>
      <div className="shrine-egg-actions">
        <button type="button" className="shrine-primary-button" onClick={clap} disabled={claps >= plan.clapCount}>
          {claps >= plan.clapCount ? "四拍手完成" : `第 ${claps + 1} 次拍手`}
        </button>
      </div>
      {hint && <p className="shrine-egg-hint" role="status">{hint}</p>}
    </div>
  </>;
}

function ShimenawaScene() {
  const shide = useMemo(() => [0, 1, 2], []);
  return <group>
    <mesh position={[-2.4, 1.8, 0]} castShadow><cylinderGeometry args={[0.18, 0.22, 3.6, 8]} /><meshStandardMaterial color="#7a4e2c" roughness={0.85} /></mesh>
    <mesh position={[2.4, 1.8, 0]} castShadow><cylinderGeometry args={[0.18, 0.22, 3.6, 8]} /><meshStandardMaterial color="#7a4e2c" roughness={0.85} /></mesh>
    <mesh position={[0, 3.4, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
      <cylinderGeometry args={[0.34, 0.42, 4.9, 10]} />
      <meshStandardMaterial color="#c9ae78" roughness={0.9} />
    </mesh>
    {[-1.6, -0.55, 0.55, 1.6].map((x, index) => <group key={`shide-${x}`} position={[x, 2.9 - index * 0.06, 0]}>
      <mesh position={[0, -0.4, 0]}><boxGeometry args={[0.34, 0.62, 0.03]} /><meshStandardMaterial color="#fbf7ee" roughness={0.8} /></mesh>
      <mesh position={[0.14, -0.78, 0]} rotation={[0, 0, -0.35]}><boxGeometry args={[0.3, 0.34, 0.03]} /><meshStandardMaterial color="#fbf7ee" roughness={0.8} /></mesh>
    </group>)}
    <mesh position={[0, 0.45, 1.5]} castShadow>
      <boxGeometry args={[1.7, 0.9, 0.8]} />
      <meshStandardMaterial color="#7a4e2c" roughness={0.85} />
    </mesh>
    <mesh position={[0, 0.95, 1.5]}>
      <boxGeometry args={[1.4, 0.08, 0.5]} />
      <meshStandardMaterial color="#3c2a1a" roughness={0.7} />
    </mesh>
    {shide.map((index) => <mesh key={`rope-twist-${index}`} position={[-1.4 + index * 1.4, 3.35, 0.02]} rotation={[0, 0, 0.5]}>
      <torusGeometry args={[0.24, 0.06, 6, 12]} />
      <meshStandardMaterial color="#b79b63" roughness={0.9} />
    </mesh>)}
  </group>;
}

function ClapPulse({ pulse }: { pulse: number }) {
  const group = useRef<THREE.Group>(null);
  const seen = useRef(0);
  const started = useRef<number | null>(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    if (pulse !== seen.current) {
      seen.current = pulse;
      started.current = clock.elapsedTime;
    }
    if (started.current === null) {
      group.current.visible = false;
      return;
    }
    const t = clock.elapsedTime - started.current;
    group.current.visible = t < 1.1;
    group.current.scale.setScalar(0.3 + t * 1.4);
    group.current.children.forEach((child) => {
      const mesh = child as THREE.Mesh;
      if (mesh.material && "opacity" in mesh.material) {
        (mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.5 * (1 - t / 1.1));
      }
    });
  });
  return <group ref={group} position={[0, 1.1, 1.9]} visible={false}>
    {[0, 1].map((index) => <mesh key={`pulse-${index}`} rotation={[-Math.PI / 2, 0, 0]} position={[index * 0.1, index * 0.2, 0]}>
      <ringGeometry args={[0.4, 0.48, 32]} />
      <meshBasicMaterial color="#ffe0a0" transparent opacity={0.5} side={THREE.DoubleSide} />
    </mesh>)}
  </group>;
}

// ---------------------------------------------------------------- 7. 伊勢神宮・玉砂利靜謐

function GravelListenEgg({ shrine, finished, onFinish }: { shrine: ShrineCultureItem; finished: boolean; onFinish: () => void }) {
  const [listened, setListened] = useState<Record<string, boolean>>(finished
    ? { gravel: true, birds: true, quiet: true }
    : {});
  const done = Object.keys(listened).length >= 3;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        playGravelCrunch();
      } catch {
        /* 行動瀏覽器可能尚未解鎖音訊，玩家點擊熱點時仍會再觸發。 */
      }
    }, 500);
    return () => window.clearTimeout(timer);
  }, []);

  const listen = useCallback((key: "gravel" | "birds" | "quiet") => {
    if (key === "gravel") playGravelCrunch();
    if (key === "birds") playForestBirds();
    if (key === "quiet") playSuzuBell();
    navigator.vibrate?.(14);
    setListened((value) => {
      const next = { ...value, [key]: true };
      if (Object.keys(next).length >= 3 && !finished) onFinish();
      return next;
    });
  }, [finished, onFinish]);

  return <>
    <Canvas shadows dpr={canvasDpr(false)} gl={canvasGl(false)} camera={{ position: [0, 1.5, 7.2], fov: 46 }}>
      <color attach="background" args={[shrine.scene.skyTint]} />
      <EggLights />
      <CineCamera from={[0, 1.4, 7.4]} to={[0, 3.2, 4.6]} lookAt={[0, 2.4, -4]} duration={3.4} drift={0.08} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
        <planeGeometry args={[7.5, 24]} />
        <meshStandardMaterial color="#f6f4ea" roughness={0.98} />
      </mesh>
      {Array.from({ length: 40 }, (_, index) => <mesh key={`gravel-${index}`} position={[Math.sin(index * 2.4) * 2.8, 0.04, 6 - (index % 20) * 0.8]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.08 + (index % 3) * 0.03, 6]} />
        <meshStandardMaterial color={index % 2 === 0 ? "#dedacb" : "#cfcaba"} roughness={1} />
      </mesh>)}
      <group position={[-3.1, 0, -1.5]} onClick={(event) => { event.stopPropagation(); listen("gravel"); }}>
        {[-0.5, 0, 0.5].map((z, index) => <mesh key={`stone-${z}`} position={[0, 0.12 + index * 0.03, z]} castShadow>
          <dodecahedronGeometry args={[0.3 - index * 0.04, 0]} />
          <meshStandardMaterial color="#cfc9b8" roughness={1} flatShading />
        </mesh>)}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
          <ringGeometry args={[0.62, 0.72, 32]} />
          <meshBasicMaterial color={listened.gravel ? "#8fcf9f" : "#ffd873"} transparent opacity={0.55} side={THREE.DoubleSide} />
        </mesh>
        <FloatingTag position={[0, 1.0, 0]}>玉砂利</FloatingTag>
      </group>
      <group position={[3.2, 0, -2.2]} onClick={(event) => { event.stopPropagation(); listen("birds"); }}>
        <CedarTree />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
          <ringGeometry args={[0.7, 0.8, 32]} />
          <meshBasicMaterial color={listened.birds ? "#8fcf9f" : "#ffd873"} transparent opacity={0.55} side={THREE.DoubleSide} />
        </mesh>
        <FloatingTag position={[0, 2.6, 0]}>杉林の鳥</FloatingTag>
      </group>
      <group position={[0, 0, -6.4]} onClick={(event) => { event.stopPropagation(); listen("quiet"); }}>
        <mesh position={[0, 1.3, 0]} castShadow><boxGeometry args={[5.2, 2.6, 3.2]} /><meshStandardMaterial color="#b08a5b" roughness={0.9} /></mesh>
        <mesh position={[0, 2.85, 0]} castShadow><boxGeometry args={[6.4, 0.4, 4.2]} /><meshStandardMaterial color="#6f5a3f" roughness={0.85} /></mesh>
        <mesh position={[0, 1.55, 1.65]}><boxGeometry args={[3.2, 1.2, 0.06]} /><meshStandardMaterial color="#fbf7ee" roughness={0.8} /></mesh>
        <mesh position={[0, 2.15, 1.7]}><torusGeometry args={[0.16, 0.05, 8, 16]} /><meshStandardMaterial color="#c9a227" roughness={0.5} metalness={0.3} /></mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 1.9]}>
          <ringGeometry args={[0.8, 0.92, 32]} />
          <meshBasicMaterial color={listened.quiet ? "#8fcf9f" : "#ffd873"} transparent opacity={0.55} side={THREE.DoubleSide} />
        </mesh>
        <FloatingTag position={[0, 3.6, 1.6]}>神明造の正宮</FloatingTag>
      </group>
    </Canvas>
    <div className="shrine-egg3d-hud">
      <p className="shrine-egg3d-instruction">{done ? "三種聲音都聽完了，心也安靜下來。" : "點擊 3D 場景中的玉砂利、古杉與正宮，依序體驗三種境內聲音"}</p>
      <ul className="shrine-egg-listen">
        {[
          { key: "gravel" as const, label: "踩踏玉砂利", description: "沙沙作響的白石腳步聲" },
          { key: "birds" as const, label: "聆聽杉林鳥鳴", description: "古杉林間短促的鳥啼" },
          { key: "quiet" as const, label: "靜心一禮", description: "把呼吸放慢，聽風穿過樹梢" },
        ].map((item) => <li key={item.key}>
          <button type="button" className={`shrine-egg-listen-button ${listened[item.key] ? "is-done" : ""}`} onClick={() => listen(item.key)}>
            <span><strong>{item.label}</strong><small>{item.description}</small></span>
          </button>
        </li>)}
      </ul>
    </div>
  </>;
}

function CedarTree() {
  return <group>
    <mesh position={[0, 0.7, 0]} castShadow><cylinderGeometry args={[0.1, 0.14, 1.4, 6]} /><meshStandardMaterial color="#6b4a35" roughness={0.9} /></mesh>
    {[0, 1, 2].map((index) => <mesh key={`cedar-${index}`} position={[0, 1.35 + index * 0.52, 0]} castShadow>
      <coneGeometry args={[0.72 - index * 0.15, 0.86, 7]} />
      <meshStandardMaterial color={index % 2 === 0 ? "#4c6b4a" : "#5a7a55"} roughness={0.9} flatShading />
    </mesh>)}
  </group>;
}

// ---------------------------------------------------------------- 8. 嚴島神社・海上同框

function PhotoSpotEgg({ shrine, appearance, finished, onFinish }: { shrine: ShrineCultureItem; appearance: CharacterAppearance; finished: boolean; onFinish: () => void }) {
  const [phase, setPhase] = useState<"idle" | "flash" | "captured">(finished ? "captured" : "idle");
  const timerRef = useRef<number | null>(null);
  const stateRef = useRef({ moving: false });

  useEffect(() => () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
  }, []);

  const shoot = useCallback(() => {
    if (phase !== "idle") return;
    playUiClick();
    setPhase("flash");
    timerRef.current = window.setTimeout(() => {
      setPhase("captured");
      playDangoChime();
      onFinish();
    }, 760);
  }, [onFinish, phase]);

  return <>
    <Canvas shadows dpr={canvasDpr(false)} gl={canvasGl(false)} camera={{ position: [5.4, 3.2, 8.2], fov: 44 }}>
      <color attach="background" args={["#f6c08a"]} />
      <EggLights />
      <OrbitCamera target={[0, 1.4, -0.6]} radius={8.2} height={3.4} speed={0.1} paused={phase !== "idle"} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
        <planeGeometry args={[34, 34]} />
        <meshStandardMaterial color="#4a7f9c" roughness={0.18} metalness={0.15} transparent opacity={0.96} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 2.2]} receiveShadow>
        <planeGeometry args={[5.4, 4.2]} />
        <meshStandardMaterial color="#c9955f" roughness={0.85} />
      </mesh>
      {[0, 1, 2].map((index) => <mesh key={`wave-${index}`} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.08, 0]} scale={[1 + index * 0.4, 1 + index * 0.4, 1]}>
        <ringGeometry args={[5.6, 5.7, 48]} />
        <meshBasicMaterial color="#9fd3e3" transparent opacity={0.35} side={THREE.DoubleSide} />
      </mesh>)}
      <group position={[0, 0.4, -4.2]}>
        <mesh position={[-1.9, 2.0, 0]} castShadow><boxGeometry args={[0.34, 4.0, 0.34]} /><meshStandardMaterial color="#b23a2c" roughness={0.8} /></mesh>
        <mesh position={[1.9, 2.0, 0]} castShadow><boxGeometry args={[0.34, 4.0, 0.34]} /><meshStandardMaterial color="#b23a2c" roughness={0.8} /></mesh>
        <mesh position={[0, 4.05, 0]} castShadow><boxGeometry args={[5.2, 0.34, 0.6]} /><meshStandardMaterial color="#b23a2c" roughness={0.8} /></mesh>
        <mesh position={[0, 3.55, 0]}><boxGeometry args={[4.6, 0.24, 0.42]} /><meshStandardMaterial color="#b23a2c" roughness={0.8} /></mesh>
        <mesh position={[0, 3.0, 0.04]}><boxGeometry args={[0.5, 1.0, 0.08]} /><meshStandardMaterial color="#d8b26a" roughness={0.6} /></mesh>
      </group>
      <group position={[0.5, 0.24, 1.6]}>
        <CharacterModel appearance={appearance} stateRef={stateRef} pose="peace" showPet={false} scale={1.15} />
      </group>
      <mesh position={[4.6, 5.6, -8]}>
        <sphereGeometry args={[1.4, 24, 18]} />
        <meshBasicMaterial color="#ffe1a6" toneMapped={false} />
      </mesh>
      <mesh position={[4.6, 5.6, -8]}>
        <sphereGeometry args={[2.6, 24, 18]} />
        <meshBasicMaterial color="#ffcf8a" transparent opacity={0.28} toneMapped={false} />
      </mesh>
      <FloatingTag position={[0, 5.6, -3.4]} tone="dark">海上大鳥居の記念撮影</FloatingTag>
    </Canvas>
    <div className="shrine-egg3d-hud">
      <p className="shrine-egg3d-instruction">夕陽與滿潮同框運鏡中，按下快門讓角色與遠方海上大鳥居一起入鏡</p>
      <div className="shrine-egg-actions">
        <button type="button" className="shrine-primary-button" onClick={shoot} disabled={phase !== "idle"}>
          {phase === "idle" ? "按下快門" : phase === "flash" ? "喀嚓！" : "紀念照已收藏"}
        </button>
      </div>
      {phase === "captured" && <p className="shrine-egg-result" role="status">
        夕陽把朱紅鳥居染成金色，這張海上大鳥居紀念照已記在參拜回憶裡。
      </p>}
    </div>
    {phase !== "idle" && <div className={`shrine-egg3d-flash ${phase}`} aria-hidden="true" />}
  </>;
}

// ---------------------------------------------------------------- dispatcher

/**
 * 八社專屬彩蛋的 3D 互動舞台。
 *
 * 每座神社都有專屬鏡頭運鏡與可點擊的 3D 物件：
 * 輕重石、水占卜、六角籤筒、結緣花帶、大石段俯瞰、四拍手古禮、玉砂利音景、海上同框。
 * 完成後由外層寫入 CultureProgress.completedShrineEggIds。
 */
export default function ShrineEggScene(props: ShrineEggSceneProps) {
  const kind = props.shrine.scene.specialEgg.kind;
  const content = (() => {
    switch (kind) {
      case "lift-stone": return <LiftStoneEgg shrine={props.shrine} finished={props.finished} onFinish={props.onFinish} />;
      case "water-fortune": return <WaterFortuneEgg shrine={props.shrine} finished={props.finished} onFinish={props.onFinish} />;
      case "shake-omikuji": return <ShakeOmikujiEgg shrine={props.shrine} finished={props.finished} onFinish={props.onFinish} onOpenOmikuji={props.onOpenOmikuji} />;
      case "tie-ribbon": return <TieRibbonEgg shrine={props.shrine} finished={props.finished} onFinish={props.onFinish} />;
      case "climb-view": return <ClimbViewEgg shrine={props.shrine} finished={props.finished} onFinish={props.onFinish} onOpenEma={props.onOpenEma} />;
      case "four-clap": return <FourClapEgg shrine={props.shrine} finished={props.finished} onFinish={props.onFinish} />;
      case "gravel-listen": return <GravelListenEgg shrine={props.shrine} finished={props.finished} onFinish={props.onFinish} />;
      case "photo-spot": return <PhotoSpotEgg shrine={props.shrine} appearance={props.appearance} finished={props.finished} onFinish={props.onFinish} />;
      default: return null;
    }
  })();

  return <div className="shrine-egg3d" data-egg-kind={kind}>{content}</div>;
}

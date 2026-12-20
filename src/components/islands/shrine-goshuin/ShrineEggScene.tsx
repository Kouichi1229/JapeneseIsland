"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { CharacterAppearance } from "@/types";
import type { ShrineCultureItem } from "@/features/culture/types";
import CharacterModel from "@/components/world/CharacterModel";
import { canvasDpr, canvasGl } from "@/utils/canvasQuality";
import { SHRINE_MATERIALS } from "./shrineSceneMaterials";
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

const M = SHRINE_MATERIALS;

/** 隱形命中區材質：射線偵測照樣命中，但完全不擋視線。 */
const HIT_MATERIAL = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });

function EggLights() {
  return <>
    <ambientLight intensity={0.72} />
    <hemisphereLight args={["#fff7e4", "#8d7d64", 0.7]} />
    <directionalLight position={[5, 9, 6]} intensity={1.15} color="#fff1d6" castShadow />
    <pointLight position={[0, 3.2, 3]} intensity={9} distance={13} decay={2} color="#ffcf8a" />
  </>;
}

/** 一次性把鏡頭放到指定取景位；之後相機完全交給玩家或 OrbitControls。 */
function PlaceCamera({ position, lookAt }: { position: Vec3; lookAt: Vec3 }) {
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
function CineCamera({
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

/** 擴散波紋：水面、玉砂利與拍手都用同一組低面數環形動畫。 */
function Ripple({ active, delay = 0, color = "#bfe9f5", y = 0.02, maxScale = 1.6 }: { active: boolean; delay?: number; color?: string; y?: number; maxScale?: number }) {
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
    mesh.current.scale.setScalar(0.25 + cycle * maxScale);
    (mesh.current.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.46 * (1 - cycle / 2.2));
  });
  return <mesh ref={mesh} rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]}>
    <ringGeometry args={[0.78, 1, 40]} />
    <meshBasicMaterial color={color} transparent opacity={0.4} side={THREE.DoubleSide} depthWrite={false} />
  </mesh>;
}

function Ground({ color = "#d8cbb2", y = 0 }: { color?: string; y?: number }) {
  return <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]} receiveShadow>
    <planeGeometry args={[60, 60]} />
    <meshStandardMaterial color={color} roughness={0.95} />
  </mesh>;
}

function FloatingTag({ children, position, tone = "light" }: { children: React.ReactNode; position: Vec3; tone?: "light" | "dark" }) {
  return <Html position={position} center distanceFactor={9} zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
    <div className={`shrine-egg3d-tag ${tone === "dark" ? "is-dark" : ""}`}>{children}</div>
  </Html>;
}

/**
 * 大範圍隱形命中區。
 *
 * 3D 物件本體常常很細（欄杆、籤筒、紙片），手指很難精準點中；
 * 這裡在物件外層補一個透明立方體，射線偵測時仍會命中，
 * 讓點擊／觸控一定落在同一個 onClick 上，不會出現「點了沒動靜」的死按鈕。
 */
function HitBox({ position, size, onClick, children }: {
  position: Vec3;
  size: Vec3;
  onClick: () => void;
  children?: React.ReactNode;
}) {
  return <group position={position} onClick={(event) => { event.stopPropagation(); onClick(); }}>
    {children}
    <mesh material={HIT_MATERIAL}>
      <boxGeometry args={size} />
    </mesh>
  </group>;
}

// ---------------------------------------------------------------- 1. 伏見稻荷・石燈籠寶珠

function LiftStoneEgg({ shrine, finished, onFinish }: { shrine: ShrineCultureItem; finished: boolean; onFinish: () => void }) {
  const [phase, setPhase] = useState<"idle" | "lifting" | "done">(finished ? "done" : "idle");
  const timerRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
  }, []);

  const lift = useCallback(() => {
    if (phase !== "idle") return;
    playIslandTap();
    navigator.vibrate?.(18);
    setPhase("lifting");
    timerRef.current = window.setTimeout(() => {
      setPhase("done");
      playDangoChime();
      onFinish();
    }, 1100);
  }, [onFinish, phase]);

  return <>
    <Canvas shadows dpr={canvasDpr(false)} gl={canvasGl(false)} camera={{ position: [3.4, 2.6, 4.4], fov: 44 }} onPointerMissed={lift}>
      <color attach="background" args={[shrine.scene.skyTint]} />
      <EggLights />
      <CineCamera from={[3.6, 2.9, 4.8]} to={[2.1, 2.15, 3.2]} lookAt={[0, 1.95, 0]} duration={1.9} />
      <Ground color="#cbbfa8" />
      <StoneLanternOrb phase={phase} onLift={lift} />
      <FloatingTag position={[0, 2.9, 0]}>おもかる石</FloatingTag>
    </Canvas>
    <div className="shrine-egg-hud">
      <p className="shrine-egg-hud-hint">{phase === "idle" ? "點擊 3D 石燈籠上的寶珠，把它舉起來" : phase === "lifting" ? "寶珠正被舉起、發出暖光…" : "思ったより軽い！願いが叶いそうです。"}</p>
      <div className="shrine-egg-hud-actions">
        <button type="button" className="shrine-primary-button" onClick={lift} disabled={phase !== "idle"}>
          {phase === "idle" ? "舉起おもかる石寶珠" : phase === "lifting" ? "舉起中…" : "比想像中輕！"}
        </button>
      </div>
    </div>
  </>;
}

/** 石燈籠與寶珠：點擊後寶珠在 3D 空間中升起並發光。 */
function StoneLanternOrb({ phase, onLift }: { phase: "idle" | "lifting" | "done"; onLift: () => void }) {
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

// ---------------------------------------------------------------- 2. 下鴨神社・御手洗川水占卜

function WaterFortuneEgg({ shrine, finished, onFinish }: { shrine: ShrineCultureItem; finished: boolean; onFinish: () => void }) {
  const [phase, setPhase] = useState<"idle" | "soaking" | "revealed">(finished ? "revealed" : "idle");
  const timerRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
  }, []);

  const soak = useCallback(() => {
    if (phase !== "idle") return;
    playWaterPour();
    navigator.vibrate?.(16);
    setPhase("soaking");
    timerRef.current = window.setTimeout(() => {
      setPhase("revealed");
      playDangoChime();
      onFinish();
    }, 1700);
  }, [onFinish, phase]);

  return <>
    <Canvas shadows dpr={canvasDpr(false)} gl={canvasGl(false)} camera={{ position: [0, 4.4, 4.2], fov: 46 }} onPointerMissed={soak}>
      <color attach="background" args={[shrine.scene.skyTint]} />
      <EggLights />
      <CineCamera from={[0, 5.2, 4.6]} to={[0, 3.1, 2.9]} lookAt={[0, 0.3, 0.2]} duration={2.0} />
      <Ground color="#9fae94" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
        <planeGeometry args={[8.4, 5.2]} />
        <meshStandardMaterial color="#79b6c9" roughness={0.25} metalness={0.1} transparent opacity={0.92} />
      </mesh>
      {[-3.4, 3.4].map((x) => <mesh key={`bank-${x}`} position={[x, 0.1, 0]} castShadow material={M.stone}>
        <boxGeometry args={[1.2, 0.2, 5.2]} />
      </mesh>)}
      {[0, 1, 2].map((index) => <Ripple key={`ripple-${index}`} active={phase !== "idle"} delay={index * 0.34} y={0.05} />)}
      <WashiPaper phase={phase} onSoak={soak} />
      <group position={[0, 0.55, -1.9]}>
        <mesh castShadow material={M.wood}><boxGeometry args={[2.6, 0.12, 0.8]} /></mesh>
        <mesh position={[-1.1, -0.2, 0]} material={M.darkWood}><boxGeometry args={[0.12, 0.5, 0.12]} /></mesh>
        <mesh position={[1.1, -0.2, 0]} material={M.darkWood}><boxGeometry args={[0.12, 0.5, 0.12]} /></mesh>
      </group>
      <FloatingTag position={[0, 2.0, 0]}>御手洗川・水みくじ</FloatingTag>
    </Canvas>
    <div className="shrine-egg-hud">
      <p className="shrine-egg-hud-hint">{phase === "idle" ? "點擊漂浮在水面的空白和紙，讓御手洗川的清水浮現運勢" : phase === "soaking" ? "和紙沉入水面，字跡正一筆一筆浮現…" : "水面浮現「大吉・縁結び」"}</p>
      <div className="shrine-egg-hud-actions">
        <button type="button" className="shrine-primary-button" onClick={soak} disabled={phase !== "idle"}>
          {phase === "idle" ? "把和紙浸入御手洗川" : phase === "soaking" ? "字跡浮現中…" : "運勢已浮現"}
        </button>
      </div>
    </div>
  </>;
}

/** 水面上的和紙：點擊後沉入水中並浮現「大吉・縁結び」。 */
function WashiPaper({ phase, onSoak }: { phase: "idle" | "soaking" | "revealed"; onSoak: () => void }) {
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

// ---------------------------------------------------------------- 3. 淺草神社・六角籤筒

function ShakeOmikujiEgg({ shrine, finished, onFinish, onOpenOmikuji }: { shrine: ShrineCultureItem; finished: boolean; onFinish: () => void; onOpenOmikuji?: () => void }) {
  const [phase, setPhase] = useState<"idle" | "shaking" | "dropped">(finished ? "dropped" : "idle");
  const timers = useRef<number[]>([]);

  useEffect(() => () => {
    timers.current.forEach((id) => window.clearTimeout(id));
  }, []);

  const shake = useCallback(() => {
    if (phase !== "idle") return;
    playIslandTap();
    navigator.vibrate?.([16, 40, 16]);
    setPhase("shaking");
    timers.current.push(window.setTimeout(() => {
      playKarutaHit(3);
      setPhase("dropped");
      onFinish();
    }, 1000));
  }, [onFinish, phase]);

  return <>
    <Canvas shadows dpr={canvasDpr(false)} gl={canvasGl(false)} camera={{ position: [2.0, 2.4, 3.6], fov: 44 }} onPointerMissed={shake}>
      <color attach="background" args={[shrine.scene.skyTint]} />
      <EggLights />
      <CineCamera from={[2.2, 2.6, 3.9]} to={[1.1, 1.8, 2.6]} lookAt={[0, 1.0, 0]} duration={1.9} />
      <Ground color="#b9a68a" />
      <mesh position={[0, 0.22, 0]} receiveShadow material={M.wood}>
        <boxGeometry args={[3.0, 0.24, 2.1]} />
      </mesh>
      <OmikujiTube phase={phase} onShake={shake} />
      <FloatingTag position={[0, 2.5, 0]}>浅草おみくじ</FloatingTag>
      {phase === "dropped" && <Html position={[1.05, 0.95, 0.55]} center distanceFactor={7} zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
        <div className="shrine-egg3d-poem" lang="ja">人の和を<br />大切にすれば<br />道は開く</div>
      </Html>}
    </Canvas>
    <div className="shrine-egg-hud">
      <p className="shrine-egg-hud-hint">{phase === "idle" ? "點擊 3D 六角木籤筒，搖晃後會掉出一支木籤" : phase === "shaking" ? "籤筒左右搖晃，木籤快要掉出來了…" : "江戶風籤詩：人の和を大切にすれば道は開く"}</p>
      <div className="shrine-egg-hud-actions">
        <button type="button" className="shrine-primary-button" onClick={shake} disabled={phase !== "idle"}>
          {phase === "idle" ? "搖動六角籤筒" : phase === "shaking" ? "籤筒搖晃中…" : "木籤已掉出"}
        </button>
        {phase === "dropped" && onOpenOmikuji && <button type="button" className="shrine-ghost-button" onClick={onOpenOmikuji}>
          打開御神籤所抽籤
        </button>}
      </div>
    </div>
  </>;
}

function OmikujiTube({ phase, onShake }: { phase: "idle" | "shaking" | "dropped"; onShake: () => void }) {
  const tube = useRef<THREE.Group>(null);
  const stick = useRef<THREE.Group>(null);
  const startedAt = useRef<number | null>(null);
  const fallAt = useRef<number | null>(null);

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
    <HitBox position={[0, 0.98, 0]} size={[1.5, 1.9, 1.5]} onClick={onShake}>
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

// ---------------------------------------------------------------- 4. 桜神宮・結緣花帶

function TieRibbonEgg({ shrine, finished, onFinish }: { shrine: ShrineCultureItem; finished: boolean; onFinish: () => void }) {
  const [color, setColor] = useState<"sakura" | "rose" | "peach">("sakura");
  const [tied, setTied] = useState(finished ? 1 : 0);
  const palette = { sakura: "#f2a6bd", rose: "#d9648a", peach: "#f6c1a8" } as const;

  const tie = useCallback(() => {
    if (tied >= 3) return;
    playSuzuBell();
    navigator.vibrate?.(22);
    const next = tied + 1;
    setTied(next);
    if (next === 1 && !finished) onFinish();
  }, [finished, onFinish, tied]);

  return <>
    <Canvas shadows dpr={canvasDpr(false)} gl={canvasGl(false)} camera={{ position: [2.2, 1.9, 3.5], fov: 44 }} onPointerMissed={tie}>
      <color attach="background" args={[shrine.scene.skyTint]} />
      <EggLights />
      <CineCamera from={[2.4, 2.0, 3.7]} to={[1.1, 1.5, 2.5]} lookAt={[0, 1.25, 0]} duration={1.9} />
      <Ground color="#e3c6d0" />
      {[-1.8, 1.8].map((x) => <mesh key={`post-${x}`} position={[x, 0.85, 0]} castShadow material={M.wood}>
        <boxGeometry args={[0.17, 1.7, 0.17]} />
      </mesh>)}
      <mesh position={[0, 1.46, 0]} castShadow material={M.lightWood}>
        <boxGeometry args={[3.9, 0.15, 0.19]} />
      </mesh>
      <mesh position={[0, 1.02, 0]} castShadow material={M.lightWood}>
        <boxGeometry args={[3.7, 0.11, 0.15]} />
      </mesh>
      <HitBox position={[0, 1.2, 0]} size={[4.2, 2.0, 1.1]} onClick={tie}>
        {[-0.9, 0, 0.9].map((x, index) => <Ribbon key={`ribbon-${x}`} x={x} visible={index < tied} color={palette[color]} phase={index} />)}
        {[-0.9, 0, 0.9].map((x) => <mesh key={`knot-${x}`} position={[x, 1.4, 0]} material={M.sakuraDeep}>
          <sphereGeometry args={[0.11, 10, 8]} />
        </mesh>)}
      </HitBox>
      <FloatingTag position={[0, 2.3, 0]}>えんむすび花帯</FloatingTag>
    </Canvas>
    <div className="shrine-egg-hud">
      <p className="shrine-egg-hud-hint">{tied === 0 ? "點擊 3D 拜殿木欄杆，親手繫上隨風擺動的結緣花帶" : "花帶在風中輕輕擺動，願望正被繫在欄杆上"}</p>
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
      <div className="shrine-egg-hud-actions">
        <button type="button" className="shrine-primary-button" onClick={tie} disabled={tied >= 3}>
          {tied >= 3 ? "花帶已繫滿" : tied === 0 ? "繫上結緣花帶" : "再繫一條花帶"}
        </button>
      </div>
    </div>
  </>;
}

function Ribbon({ x, visible, color, phase }: { x: number; visible: boolean; color: string; phase: number }) {
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    const t = clock.elapsedTime;
    group.current.rotation.z = Math.sin(t * 1.7 + phase) * 0.16;
    group.current.rotation.x = Math.cos(t * 1.3 + phase) * 0.09;
  });
  if (!visible) return null;
  return <group ref={group} position={[x, 1.4, 0]}>
    <mesh position={[0, -0.4, 0]} castShadow>
      <boxGeometry args={[0.18, 0.8, 0.03]} />
      <meshStandardMaterial color={color} roughness={0.72} />
    </mesh>
    <mesh position={[0, -0.82, 0]} rotation={[0.1, 0, 0.16]}>
      <boxGeometry args={[0.16, 0.2, 0.03]} />
      <meshStandardMaterial color={color} roughness={0.72} />
    </mesh>
    <mesh position={[0, -0.04, 0]}>
      <torusGeometry args={[0.1, 0.038, 8, 14]} />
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
    }, 1400);
  }, [onFinish, phase]);

  const hangEma = useCallback(() => {
    if (hung) return;
    playSuzuBell();
    navigator.vibrate?.(20);
    setHung(true);
  }, [hung]);

  return <>
    <Canvas shadows dpr={canvasDpr(false)} gl={canvasGl(false)} camera={{ position: [0, 3.0, 7.4], fov: 46 }} onPointerMissed={climb}>
      <color attach="background" args={[shrine.scene.skyTint]} />
      <EggLights />
      {phase === "idle"
        ? <CineCamera from={[0, 3.4, 8.2]} to={[0, 2.6, 6.4]} lookAt={[0, 1.9, -2.4]} duration={1.8} />
        : <CineCamera key={phase} from={[0, 3.2, 7.4]} to={[0, 8.0, 15.0]} lookAt={[0, 0.9, -8]} duration={2.1} />}
      <Ground color="#e7e3d6" />
      {Array.from({ length: 12 }, (_, index) => <mesh key={`step-${index}`} position={[0, 0.09 + index * 0.16, 3.4 - index * 0.72]} receiveShadow material={index % 2 === 0 ? M.stone : M.whiteStone}>
        <boxGeometry args={[3.6, 0.18 + index * 0.02, 0.74]} />
      </mesh>)}
      <HitBox position={[0, 1.2, 0.4]} size={[3.9, 3.0, 8.2]} onClick={climb} />
      <group position={[0, 2.1, -5.4]}>
        <mesh position={[0, 0.05, 0]} receiveShadow material={M.whiteStone}><boxGeometry args={[5.6, 0.12, 3.2]} /></mesh>
        <mesh position={[0, 0.7, -0.8]} castShadow material={M.vermilion}><boxGeometry args={[2.8, 1.2, 1.4]} /></mesh>
        <mesh position={[0, 1.44, -0.8]} castShadow material={M.roof}><boxGeometry args={[3.4, 0.26, 1.9]} /></mesh>
      </group>
      <group position={[0, 0.6, 6.6]}>
        <mesh position={[-1.1, 1.2, 0]} material={M.vermilion}><boxGeometry args={[0.15, 2.4, 0.15]} /></mesh>
        <mesh position={[1.1, 1.2, 0]} material={M.vermilion}><boxGeometry args={[0.15, 2.4, 0.15]} /></mesh>
        <mesh position={[0, 2.4, 0]} material={M.vermilion}><boxGeometry args={[2.8, 0.17, 0.2]} /></mesh>
      </group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 9]} receiveShadow>
        <planeGeometry args={[4.4, 16]} />
        <meshStandardMaterial color="#d8d3c4" roughness={0.95} />
      </mesh>
      {Array.from({ length: 9 }, (_, index) => <mesh key={`city-${index}`} position={[-9 + (index % 3) * 3.4, 0.7 + (index % 2) * 0.4, -10 - Math.floor(index / 3) * 2.4]} material={M.whiteStone}>
        <boxGeometry args={[1.6, 1.4 + (index % 3) * 0.5, 1.4]} />
      </mesh>)}
      <HitBox position={[3.3, 2.1, -3.4]} size={[2.4, 2.2, 1.4]} onClick={hangEma}>
        <group>
          <mesh position={[0, 0.7, 0]} material={M.wood}><boxGeometry args={[0.15, 1.4, 0.15]} /></mesh>
          <mesh position={[0.9, 0.7, 0]} material={M.wood}><boxGeometry args={[0.15, 1.4, 0.15]} /></mesh>
          <mesh position={[0.45, 1.35, 0]} material={M.lightWood}><boxGeometry args={[1.3, 0.12, 0.12]} /></mesh>
          {[0.16, 0.5, 0.84].map((x, index) => <mesh key={`ema-${x}`} position={[x, 1.12, 0.02]} visible={hung || index === 0} material={M.lightWood}>
            <boxGeometry args={[0.24, 0.18, 0.03]} />
          </mesh>)}
          {hung && <group position={[0.5, 1.12, 0.06]} rotation={[0, 0, 0.04]}>
            <mesh material={M.vermilion}><boxGeometry args={[0.3, 0.22, 0.035]} /></mesh>
            <mesh position={[0, 0.13, 0]} rotation={[0, 0, 0.3]} material={M.vermilion}><boxGeometry args={[0.26, 0.05, 0.03]} /></mesh>
            <mesh position={[0.09, 0.2, 0]} rotation={[0, 0, 0.9]} material={M.vermilion}><boxGeometry args={[0.2, 0.05, 0.03]} /></mesh>
          </group>}
        </group>
      </HitBox>
      <FloatingTag position={[0, 4.6, -3]} tone="dark">大石段の眺め</FloatingTag>
    </Canvas>
    <div className="shrine-egg-hud">
      <p className="shrine-egg-hud-hint">{phase === "idle" ? "點擊 3D 大石段走上階梯，鏡頭會拉遠俯瞰鎌倉參道" : hung ? "武士繪馬在風中輕輕擺動，鎌倉參道一覽無遺" : "俯瞰鎌倉參道後，點擊右側 3D 繪馬架掛上武士繪馬"}</p>
      <div className="shrine-egg-hud-actions">
        <button type="button" className="shrine-primary-button" onClick={climb} disabled={phase !== "idle"}>
          {phase === "idle" ? "登上大石段" : phase === "climbing" ? "一步步往上走…" : "俯瞰完成"}
        </button>
        {phase === "view" && <button type="button" className="shrine-ghost-button" onClick={hangEma} disabled={hung}>
          {hung ? "武士繪馬已掛上" : "掛上武士繪馬"}
        </button>}
        {hung && onOpenEma && <button type="button" className="shrine-ghost-button" onClick={onOpenEma}>前往繪馬掛所</button>}
      </div>
    </div>
  </>;
}

// ---------------------------------------------------------------- 6. 出雲大社・二拜四拍手一拜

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
    <Canvas shadows dpr={canvasDpr(false)} gl={canvasGl(false)} camera={{ position: [0, 1.05, 6.6], fov: 52 }} onPointerMissed={clap}>
      <color attach="background" args={[shrine.scene.skyTint]} />
      <EggLights />
      <CineCamera from={[0, 0.95, 6.9]} to={[0, 1.45, 5.0]} lookAt={[0, 3.05, 0]} duration={2.4} drift={0.1} />
      <Ground color="#cbbfa4" />
      <ShimenawaScene />
      <ClapPulse pulse={pulse} />
      <HitBox position={[0, 0.7, 2.0]} size={[3.6, 1.6, 2.2]} onClick={clap}>
        <mesh position={[0, -0.62, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[1.05, 28]} />
          <meshStandardMaterial color={claps > 0 ? "#f0dcae" : "#e4cf9f"} roughness={0.95} />
        </mesh>
      </HitBox>
      <FloatingTag position={[0, 4.6, 0]} tone="dark">二拝四拍手一拝</FloatingTag>
    </Canvas>
    <div className="shrine-egg-hud">
      <p className="shrine-egg-chant" lang="ja">{plan.chantJa}</p>
      <p className="shrine-egg-hud-hint">點擊 3D 拜殿前的拍手區，依古禮完成四次清楚的拍手</p>
      <div className="shrine-egg-dots" aria-label={`拍手進度 ${claps} / ${plan.clapCount}`}>
        {Array.from({ length: plan.clapCount }, (_, index) => <span key={`clap-dot-${index}`} className={index < claps ? "is-hit" : ""} />)}
      </div>
      <div className="shrine-egg-hud-actions">
        <button type="button" className="shrine-primary-button" onClick={clap} disabled={claps >= plan.clapCount}>
          {claps >= plan.clapCount ? "四拍手完成" : `第 ${claps + 1} 次拍手`}
        </button>
      </div>
      {hint && <p className="shrine-egg-hint" role="status">{hint}</p>}
    </div>
  </>;
}

function ShimenawaScene() {
  return <group>
    <mesh position={[-2.5, 1.8, 0]} castShadow material={M.wood}><cylinderGeometry args={[0.18, 0.22, 3.6, 8]} /></mesh>
    <mesh position={[2.5, 1.8, 0]} castShadow material={M.wood}><cylinderGeometry args={[0.18, 0.22, 3.6, 8]} /></mesh>
    <mesh position={[0, 3.45, 0]} rotation={[0, 0, Math.PI / 2]} castShadow material={M.rope}>
      <cylinderGeometry args={[0.36, 0.44, 5.2, 10]} />
    </mesh>
    {[-1.7, -0.58, 0.58, 1.7].map((x, index) => <group key={`shide-${x}`} position={[x, 2.95 - index * 0.06, 0]}>
      <mesh position={[0, -0.42, 0]} material={M.shide}><boxGeometry args={[0.36, 0.64, 0.03]} /></mesh>
      <mesh position={[0.15, -0.82, 0]} rotation={[0, 0, -0.35]} material={M.shide}><boxGeometry args={[0.32, 0.36, 0.03]} /></mesh>
    </group>)}
    <mesh position={[0, 0.45, -0.3]} castShadow material={M.wood}><boxGeometry args={[1.9, 0.9, 0.8]} /></mesh>
    <mesh position={[0, 0.95, -0.3]} material={M.darkWood}><boxGeometry args={[1.6, 0.08, 0.5]} /></mesh>
    {[0, 1, 2].map((index) => <mesh key={`rope-twist-${index}`} position={[-1.5 + index * 1.5, 3.4, 0.02]} rotation={[0, 0, 0.5]} material={M.rope}>
      <torusGeometry args={[0.26, 0.06, 6, 12]} />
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
    group.current.scale.setScalar(0.3 + t * 1.5);
    group.current.children.forEach((child) => {
      const mesh = child as THREE.Mesh;
      if (mesh.material && "opacity" in mesh.material) {
        (mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.55 * (1 - t / 1.1));
      }
    });
  });
  return <group ref={group} position={[0, 1.2, 2.1]} visible={false}>
    {[0, 1, 2].map((index) => <mesh key={`pulse-${index}`} rotation={[-Math.PI / 2, 0, 0]} position={[index * 0.08, index * 0.16, 0]}>
      <ringGeometry args={[0.4, 0.5, 32]} />
      <meshBasicMaterial color="#ffe0a0" transparent opacity={0.55} side={THREE.DoubleSide} depthWrite={false} />
    </mesh>)}
  </group>;
}

// ---------------------------------------------------------------- 7. 伊勢神宮・玉砂利音景

function GravelListenEgg({ shrine, finished, onFinish }: { shrine: ShrineCultureItem; finished: boolean; onFinish: () => void }) {
  const [listened, setListened] = useState<Record<string, boolean>>(finished
    ? { gravel: true, birds: true, quiet: true }
    : {});
  const done = Object.keys(listened).length >= 3;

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
    <Canvas shadows dpr={canvasDpr(false)} gl={canvasGl(false)} camera={{ position: [0, 2.6, 7.6], fov: 50 }}>
      <color attach="background" args={[shrine.scene.skyTint]} />
      <EggLights />
      {/* 鏡頭略為仰角：前景玉砂利、右側古杉與後方正宮同時入鏡，三處都能直接點中。 */}
      <CineCamera from={[0, 3.2, 8.4]} to={[0, 2.6, 7.6]} lookAt={[0, 1.5, -3]} duration={2.6} drift={0.06} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
        <planeGeometry args={[8.5, 26]} />
        <meshStandardMaterial color="#f6f4ea" roughness={0.98} />
      </mesh>
      {Array.from({ length: 44 }, (_, index) => <mesh key={`gravel-${index}`} position={[Math.sin(index * 2.4) * 3.0, 0.04, 6.4 - (index % 22) * 0.8]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.09 + (index % 3) * 0.03, 6]} />
        <meshStandardMaterial color={index % 2 === 0 ? "#dedacb" : "#cfcaba"} roughness={1} />
      </mesh>)}
      <HitBox position={[-2.7, 0.35, -0.6]} size={[2.4, 1.1, 4.2]} onClick={() => listen("gravel")}>
        {[-0.6, 0, 0.6].map((z, index) => <mesh key={`stone-${z}`} position={[0, 0.12 + index * 0.03, z]} castShadow material={M.stone}>
          <dodecahedronGeometry args={[0.32 - index * 0.04, 0]} />
        </mesh>)}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
          <ringGeometry args={[0.72, 0.84, 32]} />
          <meshBasicMaterial color={listened.gravel ? "#8fcf9f" : "#ffd873"} transparent opacity={0.55} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
        <Ripple active={Boolean(listened.gravel)} color="#ffffff" y={0.07} maxScale={1.9} />
        <FloatingTag position={[0, 1.15, 0]}>玉砂利</FloatingTag>
      </HitBox>
      <HitBox position={[3.0, 1.1, -2.0]} size={[2.2, 2.4, 2.2]} onClick={() => listen("birds")}>
        <CedarTree />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
          <ringGeometry args={[0.8, 0.92, 32]} />
          <meshBasicMaterial color={listened.birds ? "#8fcf9f" : "#ffd873"} transparent opacity={0.55} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
        <FloatingTag position={[0, 2.5, 0]}>杉林の鳥</FloatingTag>
      </HitBox>
      <HitBox position={[0, 1.4, -6.2]} size={[5.6, 3.4, 3.4]} onClick={() => listen("quiet")}>
        <mesh position={[0, 1.3, 0]} castShadow material={M.unpaintedWood}><boxGeometry args={[5.4, 2.6, 3.2]} /></mesh>
        <mesh position={[0, 2.85, 0]} castShadow material={M.thatch}><boxGeometry args={[6.6, 0.4, 4.2]} /></mesh>
        <mesh position={[0, 1.55, 1.65]} material={M.white}><boxGeometry args={[3.2, 1.2, 0.06]} /></mesh>
        <mesh position={[0, 2.15, 1.7]} material={M.gold}><torusGeometry args={[0.17, 0.05, 8, 16]} /></mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 1.9]}>
          <ringGeometry args={[0.85, 0.97, 32]} />
          <meshBasicMaterial color={listened.quiet ? "#8fcf9f" : "#ffd873"} transparent opacity={0.55} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
        <FloatingTag position={[0, 3.7, 1.6]}>神明造の正宮</FloatingTag>
      </HitBox>
    </Canvas>
    <div className="shrine-egg-hud">
      <p className="shrine-egg-hud-hint">{done ? "三種聲音都聽完了，心也安靜下來。" : "點擊 3D 玉砂利、古杉與正宮，依序體驗三種境內聲音"}</p>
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
    <mesh position={[0, 0.7, 0]} castShadow material={M.trunk}><cylinderGeometry args={[0.1, 0.14, 1.4, 6]} /></mesh>
    {[0, 1, 2].map((index) => <mesh key={`cedar-${index}`} position={[0, 1.35 + index * 0.52, 0]} castShadow material={index % 2 === 0 ? M.moss : M.ground}>
      <coneGeometry args={[0.74 - index * 0.15, 0.88, 7]} />
    </mesh>)}
  </group>;
}

// ---------------------------------------------------------------- 8. 嚴島神社・海上大鳥居自由取景

function PhotoSpotEgg({ shrine, appearance, finished, onFinish }: { shrine: ShrineCultureItem; appearance: CharacterAppearance; finished: boolean; onFinish: () => void }) {
  const [phase, setPhase] = useState<"idle" | "flash" | "captured">(finished ? "captured" : "idle");
  const [shots, setShots] = useState(finished ? 1 : 0);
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
      setShots((value) => value + 1);
      playDangoChime();
      onFinish();
    }, 720);
  }, [onFinish, phase]);

  return <>
    <Canvas shadows dpr={canvasDpr(false)} gl={canvasGl(false)} camera={{ position: [3.6, 2.2, 6.4], fov: 46 }}>
      <color attach="background" args={["#f6c08a"]} />
      <EggLights />
      {/* 進入拍照模式直接切換到平舞台取景位，不強制自動運鏡；玩家可自由拖曳 360° 與縮放。 */}
      <PlaceCamera position={[3.6, 2.2, 6.4]} lookAt={[0, 1.7, -1.4]} />
      <OrbitControls
        enablePan={false}
        enableDamping
        dampingFactor={0.09}
        minDistance={3.4}
        maxDistance={16}
        minPolarAngle={0.25}
        maxPolarAngle={Math.PI * 0.52}
        target={[0, 1.7, -1.4]}
      />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
        <planeGeometry args={[44, 44]} />
        <meshStandardMaterial color="#4a7f9c" roughness={0.18} metalness={0.15} transparent opacity={0.96} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 2.6]} receiveShadow material={M.lightWood}>
        <planeGeometry args={[6.0, 4.6]} />
      </mesh>
      {[0, 1, 2].map((index) => <mesh key={`wave-${index}`} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.08, 0]} scale={[1 + index * 0.4, 1 + index * 0.4, 1]}>
        <ringGeometry args={[5.6, 5.7, 48]} />
        <meshBasicMaterial color="#9fd3e3" transparent opacity={0.35} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>)}
      <group position={[0, 0.4, -4.2]}>
        <mesh position={[-1.9, 2.0, 0]} castShadow material={M.vermilion}><boxGeometry args={[0.34, 4.0, 0.34]} /></mesh>
        <mesh position={[1.9, 2.0, 0]} castShadow material={M.vermilion}><boxGeometry args={[0.34, 4.0, 0.34]} /></mesh>
        <mesh position={[0, 4.05, 0]} castShadow material={M.vermilion}><boxGeometry args={[5.2, 0.34, 0.6]} /></mesh>
        <mesh position={[0, 3.55, 0]} material={M.vermilionDark}><boxGeometry args={[4.6, 0.24, 0.42]} /></mesh>
        <mesh position={[0, 3.0, 0.04]} material={M.gold}><boxGeometry args={[0.5, 1.0, 0.08]} /></mesh>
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
    <div className="shrine-egg-hud">
      <p className="shrine-egg-hud-hint">{phase === "idle" ? "拖曳畫面 360° 自由取景、雙指縮放，把角色與海上大鳥居一起收進鏡頭" : phase === "flash" ? "喀嚓！" : `第 ${shots} 張海上大鳥居紀念照已收藏，可再換個角度重拍`}</p>
      <div className="shrine-egg-hud-actions">
        <button type="button" className="shrine-primary-button" onClick={shoot} disabled={phase !== "idle"}>
          {phase === "idle" ? "按下快門" : phase === "flash" ? "喀嚓！" : "紀念照已收藏"}
        </button>
        {phase === "captured" && <button type="button" className="shrine-ghost-button" onClick={() => setPhase("idle")}>再次拍攝</button>}
      </div>
    </div>
    {phase !== "idle" && <div className={`shrine-egg3d-flash ${phase}`} aria-hidden="true" />}
  </>;
}

// ---------------------------------------------------------------- dispatcher

/**
 * 八社專屬彩蛋的 3D 互動舞台。
 *
 * 每座神社都有專屬鏡頭運鏡與可點擊的 3D 物件：
 * 輕重石寶珠、水占卜和紙、六角籤筒、結緣花帶、大石段俯瞰、四拍手古禮、
 * 玉砂利音景、海上同框自由取景。所有物件都補上大範圍隱形命中區，
 * 並以 Canvas onPointerMissed 作為備援，確保點擊一定會有反應。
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

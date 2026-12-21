"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Html, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { CharacterAppearance } from "@/types";
import type { ShrineCultureItem } from "@/features/culture/types";
import CharacterModel from "@/components/world/CharacterModel";
import { GameIcon } from "@/components/ui/GameIcons";
import { canvasDpr, canvasGl, canvasShadowMapSize } from "@/utils/canvasQuality";
import { SceneResourceCleanup, guardWebGLContext } from "@/utils/threeResources";
import { usePageHidden } from "@/hooks/usePageVisibility";
import { useMobileViewport } from "@/hooks/useMobileViewport";
import { SHRINE_MATERIALS } from "./shrineSceneMaterials";
import { getSanpaiClapPlan } from "@/features/culture/shrine/sanpaiRhythm";
import {
  playCameraShutter,
  playDangoChime,
  playForestBirds,
  playGravelCrunch,
  playIslandTap,
  playKarutaHit,
  playKarutaMiss,
  playSuzuBell,
  playTempleBell,
  playUiClick,
  playWaterPour,
  playWindChime,
  playWoodClap,
} from "@/utils/soundEffects";

type Vec3 = [number, number, number];

export interface ShrineEggSceneProps {
  shrine: ShrineCultureItem;
  appearance: CharacterAppearance;
  finished: boolean;
  onFinish: () => void;
  onReset?: () => void;
  onOpenOmikuji?: () => void;
  onOpenEma?: () => void;
}

const M = SHRINE_MATERIALS;

/** 隱形命中區材質：射線偵測照樣命中，但完全不擋視線。 */
const HIT_MATERIAL = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });

/** 八座彩蛋共用同一組模組層級材質，卸載時不可釋放，否則下次開啟要重新上傳。 */
const EGG_SHARED_MATERIALS: ReadonlySet<THREE.Material> = new Set<THREE.Material>([
  ...Object.values(M),
  HIT_MATERIAL,
]);

type EggCamera = { position: Vec3; fov: number };

/**
 * 所有彩蛋共用同一個 Canvas 外殼：統一 PCF 陰影、context 遺失防護與卸載釋放。
 * 八座神社一次只會掛載一個 EggCanvas，不會與背景主場景同時爭奪 GPU 記憶體。
 * capture=true 時開啟 preserveDrawingBuffer，讓嚴島神社能直接 toDataURL 存成 PNG。
 */
function EggCanvas({ camera, capture = false, children }: { camera: EggCamera; capture?: boolean; children: React.ReactNode }) {
  const pageHidden = usePageHidden();
  const mobile = useMobileViewport();
  const gl = useMemo(() => (capture ? { ...canvasGl(mobile), preserveDrawingBuffer: true } : canvasGl(mobile)), [capture, mobile]);
  return <Canvas
    shadows="percentage"
    frameloop={pageHidden ? "never" : "always"}
    dpr={canvasDpr(mobile)}
    gl={gl}
    onCreated={guardWebGLContext}
    camera={camera}
  >
    <SceneResourceCleanup keepMaterials={EGG_SHARED_MATERIALS} />
    {children}
  </Canvas>;
}

/** 把 WebGL renderer／scene／camera 交給外層，供拍照彩蛋同步重繪後擷取畫面。 */
function CaptureBridge({ onReady }: { onReady: (context: { gl: THREE.WebGLRenderer; scene: THREE.Scene; camera: THREE.Camera }) => void }) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);
  useEffect(() => { onReady({ gl, scene, camera }); }, [camera, gl, onReady, scene]);
  return null;
}

/**
 * 已完成狀態徽章：霧面柔綠、無高光外框，附勾選 SVG，避免被誤認為可按的黃色按鈕。
 * 仍使用 disabled button，讓「不可再點擊」在語意與鍵盤焦點上都成立。
 */
function DoneBadge({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <button type="button" className={`shrine-egg-done-badge ${className}`.trim()} disabled>
    <GameIcon name="check" size={14} />
    <span>{children}</span>
  </button>;
}

function EggLights() {
  const mobile = useMobileViewport();
  return <>
    <ambientLight intensity={0.72} />
    <hemisphereLight args={["#fff7e4", "#8d7d64", 0.7]} />
    <directionalLight position={[5, 9, 6]} intensity={1.15} color="#fff1d6" castShadow shadow-mapSize-width={canvasShadowMapSize(mobile)} shadow-mapSize-height={canvasShadowMapSize(mobile)} />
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
function HitBox({ position, size, onClick, onPointerDown, onPointerMove, onPointerUp, children }: {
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
    <EggCanvas camera={{ position: [3.4, 2.6, 4.4], fov: 44 }}>
      <color attach="background" args={[shrine.scene.skyTint]} />
      <EggLights />
      <CineCamera from={[3.6, 2.9, 4.8]} to={[2.1, 2.15, 3.2]} lookAt={[0, 1.95, 0]} duration={1.9} />
      <Ground color="#cbbfa8" />
      <StoneLanternOrb phase={phase} onLift={lift} />
      <FloatingTag position={[1.75, 2.55, 0]}>おもかる石</FloatingTag>
    </EggCanvas>
    <div className="shrine-egg-hud">
      <p className="shrine-egg-hud-hint">{phase === "idle" ? "點擊 3D 石燈籠上的寶珠，把它舉起來" : phase === "lifting" ? "寶珠正被舉起、發出暖光…" : "思ったより軽い！願いが叶いそうです。"}</p>
      <div className="shrine-egg-hud-actions">
        {phase === "done"
          ? <DoneBadge>比想像中輕！おもかる石已舉起</DoneBadge>
          : <button type="button" className="shrine-primary-button" onClick={lift} disabled={phase !== "idle"}>
            {phase === "idle" ? "舉起おもかる石寶珠" : "舉起中…"}
          </button>}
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
    <EggCanvas camera={{ position: [0, 4.4, 4.2], fov: 46 }}>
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
      <FloatingTag position={[1.8, 1.9, 0.2]}>御手洗川・水みくじ</FloatingTag>
    </EggCanvas>
    <div className="shrine-egg-hud">
      <p className="shrine-egg-hud-hint">{phase === "idle" ? "點擊漂浮在水面的空白和紙，讓御手洗川的清水浮現運勢" : phase === "soaking" ? "和紙沉入水面，字跡正一筆一筆浮現…" : "水面浮現「大吉・縁結び」"}</p>
      <div className="shrine-egg-hud-actions">
        {phase === "revealed"
          ? <DoneBadge>運勢已浮現・大吉</DoneBadge>
          : <button type="button" className="shrine-primary-button" onClick={soak} disabled={phase !== "idle"}>
            {phase === "idle" ? "把和紙浸入御手洗川" : "字跡浮現中…"}
          </button>}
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
  // 不論網頁版或手機版，進入彩蛋一律先呈現完整籤筒；必須由玩家點擊或左右搖晃才會掉出木籤。
  const [phase, setPhase] = useState<"idle" | "shaking" | "dropped">("idle");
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
    <EggCanvas camera={{ position: [2.0, 2.4, 3.6], fov: 44 }}>
      <color attach="background" args={[shrine.scene.skyTint]} />
      <EggLights />
      <CineCamera from={[2.2, 2.6, 3.9]} to={[1.1, 1.8, 2.6]} lookAt={[0, 1.0, 0]} duration={1.9} />
      <Ground color="#b9a68a" />
      <mesh position={[0, 0.22, 0]} receiveShadow material={M.wood}>
        <boxGeometry args={[3.0, 0.24, 2.1]} />
      </mesh>
      <OmikujiTube phase={phase} onShake={shake} />
      <FloatingTag position={[1.5, 2.4, 0.2]}>浅草おみくじ</FloatingTag>
      {phase === "dropped" && <Html position={[1.55, 1.9, 0.55]} center distanceFactor={7} zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
        <div className="shrine-egg3d-poem" lang="ja">人の和を<br />大切にすれば<br />道は開く</div>
      </Html>}
    </EggCanvas>
    <div className="shrine-egg-hud">
      <p className="shrine-egg-hud-hint">{phase === "idle" ? (finished ? "彩蛋已完成，可再點擊或左右搖晃 3D 六角木籤筒回味一次" : "點擊或左右搖晃 3D 六角木籤筒，搖晃後會掉出一支木籤") : phase === "shaking" ? "籤筒左右搖晃，木籤快要掉出來了…" : "江戶風籤詩：人の和を大切にすれば道は開く"}</p>
      <div className="shrine-egg-hud-actions">
        {phase === "dropped"
          ? <DoneBadge>木籤已掉出</DoneBadge>
          : <button type="button" className="shrine-primary-button" onClick={shake} disabled={phase !== "idle"}>
            {phase === "idle" ? "搖動六角籤筒" : "籤筒搖晃中…"}
          </button>}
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

// ---------------------------------------------------------------- 4. 桜神宮・結緣花帶

/** 河津櫻：深粉色花冠層層堆疊，背景整排種植就能同時入鏡。 */
function KawazuCherry({ position, scale = 1, phase = 0 }: { position: Vec3; scale?: number; phase?: number }) {
  const crown = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!crown.current) return;
    crown.current.rotation.z = Math.sin(clock.elapsedTime * 0.7 + phase) * 0.03;
  });
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.75, 0]} castShadow material={M.trunk}>
      <cylinderGeometry args={[0.11, 0.17, 1.5, 6]} />
    </mesh>
    <mesh position={[0.32, 1.35, 0.05]} rotation={[0, 0, -0.6]} material={M.trunk}>
      <cylinderGeometry args={[0.06, 0.09, 0.7, 5]} />
    </mesh>
    <group ref={crown} position={[0, 1.75, 0]}>
      {[[0, 0, 0, 0.78], [-0.46, -0.18, 0.1, 0.5], [0.48, -0.1, -0.08, 0.54], [0.16, 0.34, 0.12, 0.44]].map(([x, y, z, radius], index) => <mesh
        key={`kawazu-crown-${index}`}
        position={[x, y, z]}
        castShadow
      >
        <icosahedronGeometry args={[radius, 1]} />
        <meshStandardMaterial color={index % 2 === 0 ? "#f278a9" : "#f7a8c6"} roughness={0.85} flatShading />
      </mesh>)}
      {[[-0.24, 0.16, 0.5], [0.34, 0.02, 0.46], [0.02, -0.28, 0.52]].map(([x, y, z], index) => <mesh key={`kawazu-blossom-${index}`} position={[x, y, z]}>
        <sphereGeometry args={[0.1, 8, 6]} />
        <meshStandardMaterial color="#ffe0ec" roughness={0.8} />
      </mesh>)}
    </group>
  </group>;
}

/** 漫天飄落的花瓣：粉紅花瓣循環落下；burst 觸發時加速並提高密度，形成一陣花瓣雨。 */
function FallingPetals({ count = 34, color = "#ffb3cd", burst = 0 }: { count?: number; color?: string; burst?: number }) {
  const group = useRef<THREE.Group>(null);
  const burstStart = useRef<number | null>(null);
  const seenBurst = useRef(0);
  const seeds = useMemo(() => Array.from({ length: count }, (_, index) => ({
    x: Math.sin(index * 2.37) * 3.6,
    z: -0.8 + Math.cos(index * 1.71) * 2.6,
    speed: 0.28 + (index % 5) * 0.07,
    drift: 0.25 + (index % 4) * 0.12,
    offset: (index / count) * 4.2,
    spin: 0.6 + (index % 3) * 0.35,
  })), [count]);

  useFrame(({ clock }) => {
    if (!group.current) return;
    const time = clock.elapsedTime;
    if (burst !== seenBurst.current) {
      seenBurst.current = burst;
      if (burst > 0) burstStart.current = time;
    }
    const burstAge = burstStart.current === null ? 99 : time - burstStart.current;
    const boost = burstAge < 2.4 ? 1 + (1 - burstAge / 2.4) * 2.2 : 1;
    group.current.children.forEach((child, index) => {
      const seed = seeds[index];
      const life = ((time * seed.speed * boost + seed.offset) % 4.2) / 4.2;
      child.position.set(
        seed.x + Math.sin(time * 0.9 * boost + index) * seed.drift * (0.6 + boost * 0.4),
        3.1 - life * 3.2,
        seed.z + Math.cos(time * 0.7 + index) * seed.drift * 0.5,
      );
      child.rotation.set(time * seed.spin * boost, time * seed.spin * 0.7, time * seed.spin * 1.3);
      const mesh = child as THREE.Mesh;
      const material = mesh.material as THREE.MeshBasicMaterial;
      material.opacity = burstAge < 2.4 ? 0.95 : 0.78;
      mesh.visible = burstAge < 2.4 || index % 2 === 0;
    });
  });

  return <group ref={group}>
    {seeds.map((seed, index) => <mesh key={`petal-${index}`}>
      <planeGeometry args={[0.11, 0.085]} />
      <meshBasicMaterial color={color} transparent opacity={0.85} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
    </mesh>)}
  </group>;
}

function TieRibbonEgg({ shrine, finished, onFinish }: { shrine: ShrineCultureItem; finished: boolean; onFinish: () => void }) {
  const [color, setColor] = useState<"sakura" | "rose" | "peach">("sakura");
  const [tied, setTied] = useState(finished);
  const [tying, setTying] = useState(false);
  const [burst, setBurst] = useState(0);
  const [pulse, setPulse] = useState(0);
  const timerRef = useRef<number | null>(null);
  const palette = { sakura: "#ff5f9e", rose: "#d9648a", peach: "#ffb0c8" } as const;

  useEffect(() => () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
  }, []);

  const tie = useCallback(() => {
    if (tied || tying) return;
    playWindChime();
    playSuzuBell();
    navigator.vibrate?.([18, 40, 18]);
    setTying(true);
    setBurst((value) => value + 1);
    setPulse((value) => value + 1);
    timerRef.current = window.setTimeout(() => {
      setTying(false);
      setTied(true);
      playDangoChime();
      onFinish();
    }, 1400);
  }, [finished, onFinish, tied, tying]);

  return <>
    <EggCanvas camera={{ position: [0, 2.8, 8.0], fov: 48 }}>
      <color attach="background" args={[shrine.scene.skyTint]} />
      <EggLights />
      {/* 鏡頭拉遠的全景取景：整排滿開河津櫻、木欄杆與飄落花瓣同時入鏡。 */}
      <CineCamera from={[0, 3.5, 10.2]} to={[0, 2.75, 8.0]} lookAt={[0, 1.5, -0.8]} duration={2.2} />
      <Ground color="#e9cfd8" />
      <KawazuCherry position={[-3.6, 0, -3.0]} scale={1.15} phase={0.4} />
      <KawazuCherry position={[0, 0, -3.9]} scale={1.25} phase={1.6} />
      <KawazuCherry position={[3.6, 0, -3.0]} scale={1.1} phase={2.7} />
      <KawazuCherry position={[-5.2, 0, -1.4]} scale={0.95} phase={1.1} />
      <KawazuCherry position={[5.2, 0, -1.4]} scale={0.95} phase={3.2} />
      <FallingPetals burst={burst} />
      {[-2.2, 2.2].map((x) => <mesh key={`post-${x}`} position={[x, 0.85, 0]} castShadow material={M.wood}>
        <boxGeometry args={[0.17, 1.7, 0.17]} />
      </mesh>)}
      <mesh position={[0, 1.46, 0]} castShadow material={M.lightWood}>
        <boxGeometry args={[4.7, 0.15, 0.19]} />
      </mesh>
      <mesh position={[0, 1.02, 0]} castShadow material={M.lightWood}>
        <boxGeometry args={[4.5, 0.11, 0.15]} />
      </mesh>
      {Array.from({ length: 11 }, (_, index) => <mesh key={`slat-${index}`} position={[-2.0 + index * 0.4, 0.76, -0.01]} material={M.lightWood}>
        <boxGeometry args={[0.075, 1.36, 0.09]} />
      </mesh>)}
      <HitBox position={[0, 1.25, 0]} size={[5.2, 2.2, 1.3]} onClick={tie}>
        <Ribbon x={-0.85} color={palette[color]} phase={0} visible={tied || tying} pulse={pulse} />
        <Ribbon x={0.85} color={palette[color]} phase={1.4} visible={tied || tying} pulse={pulse} />
      </HitBox>
      {/* 文字牌移到畫面上緣外側，完整露出中央的欄杆與蝴蝶結。 */}
      <FloatingTag position={[0, 3.15, 0]}>えんむすび花帯</FloatingTag>
    </EggCanvas>
    <div className="shrine-egg-hud">
      <p className="shrine-egg-hud-hint">{tied ? "粉紅花帶在河津櫻花瓣間繫成蝴蝶結，隨風輕輕擺動" : tying ? "花帶正繞過木欄杆，慢慢繫成蝴蝶結…" : "點擊 3D 木欄杆或下方按鈕，親手繫上結緣花帶"}</p>
      {!tied && <div className="shrine-egg-swatches" role="group" aria-label="花帶顏色">
        {(Object.keys(palette) as Array<keyof typeof palette>).map((key) => <button
          key={key}
          type="button"
          className={`shrine-egg-swatch ${color === key ? "is-active" : ""}`}
          style={{ background: palette[key] }}
          aria-label={`花帶顏色 ${key}`}
          onClick={() => { setColor(key); playUiClick(); }}
        />)}
      </div>}
      <div className="shrine-egg-hud-actions">
        {tied
          ? <DoneBadge>結緣花帶已繫上</DoneBadge>
          : <button type="button" className="shrine-primary-button" onClick={tie} disabled={tying}>
            {tying ? "花帶繫上中…" : "繫上結緣花帶"}
          </button>}
      </div>
    </div>
  </>;
}

/** 蝴蝶結花帶：先繞上欄杆，再長出左右緞帶耳、中央結與垂尾，之後隨風輕擺。 */
function Ribbon({ x, visible, color, phase, pulse }: { x: number; visible: boolean; color: string; phase: number; pulse: number }) {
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

// ---------------------------------------------------------------- 5. 鶴岡八幡宮・大石段俯瞰

/** 登上大石段的角色：沿 12 階石階往上走，演出結束後站在階頂俯瞰鎌倉參道。 */
function ClimbingActor({ appearance, phase, hanging = false }: { appearance: CharacterAppearance; phase: "idle" | "climbing" | "view"; hanging?: boolean }) {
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

function ClimbViewEgg({ shrine, appearance, finished, onFinish, onOpenEma }: { shrine: ShrineCultureItem; appearance: CharacterAppearance; finished: boolean; onFinish: () => void; onOpenEma?: () => void }) {
  const [phase, setPhase] = useState<"idle" | "climbing" | "view">(finished ? "view" : "idle");
  const [hung, setHung] = useState(finished);
  const [hanging, setHanging] = useState(false);
  const [hangKey, setHangKey] = useState(0);
  const pendingHang = useRef(false);
  const climbStarted = useRef(false);
  const timers = useRef<number[]>([]);

  useEffect(() => () => {
    timers.current.forEach((id) => window.clearTimeout(id));
  }, []);

  const climb = useCallback(() => {
    if (climbStarted.current) return;
    climbStarted.current = true;
    playIslandTap();
    navigator.vibrate?.(12);
    setPhase("climbing");
    timers.current.push(window.setTimeout(() => {
      setPhase("view");
      playDangoChime();
    }, 2600));
  }, []);

  const stuntHang = useCallback(() => {
    if (hung || hanging) return;
    playSuzuBell();
    navigator.vibrate?.(20);
    setHanging(true);
    setHangKey((value) => value + 1);
    timers.current.push(window.setTimeout(() => {
      setHanging(false);
      setHung(true);
      playDangoChime();
      // 鶴岡八幡宮的彩蛋完成條件就是「掛上武士繪馬」，登階俯瞰只是前置演出。
      onFinish();
    }, 1150));
  }, [hanging, hung, onFinish]);

  // 玩家在登階前就點繪馬架時，先自動登階，抵達山頂再親手掛上繪馬。
  useEffect(() => {
    if (phase === "view" && pendingHang.current && !hung) {
      pendingHang.current = false;
      stuntHang();
    }
  }, [hung, phase, stuntHang]);

  const requestHang = useCallback(() => {
    if (hung || hanging) return;
    if (phase === "idle") {
      pendingHang.current = true;
      climb();
      return;
    }
    if (phase === "climbing") {
      pendingHang.current = true;
      return;
    }
    stuntHang();
  }, [climb, hanging, hung, phase, stuntHang]);

  const emaReady = phase === "view";

  return <>
    <EggCanvas camera={{ position: [0, 3.0, 7.4], fov: 46 }}>
      <color attach="background" args={[shrine.scene.skyTint]} />
      <EggLights />
      {phase === "idle"
        ? <CineCamera from={[0, 3.4, 8.2]} to={[0, 2.6, 6.4]} lookAt={[0, 1.9, -2.4]} duration={1.8} />
        : <CineCamera key={phase} from={[0, 3.2, 7.4]} to={[0, 6.6, 12.4]} lookAt={[0, 1.9, -3.2]} duration={2.4} />}
      <Ground color="#e7e3d6" />
      {Array.from({ length: 12 }, (_, index) => <mesh key={`step-${index}`} position={[0, 0.09 + index * 0.16, 3.4 - index * 0.72]} receiveShadow material={index % 2 === 0 ? M.stone : M.whiteStone}>
        <boxGeometry args={[3.6, 0.18 + index * 0.02, 0.74]} />
      </mesh>)}
      <HitBox position={[0, 1.2, 0.4]} size={[3.9, 3.0, 8.2]} onClick={climb} />
      <ClimbingActor appearance={appearance} phase={phase} hanging={hanging} />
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
      <group position={[3.3, 2.16, -3.4]}>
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
        {hung && <FloatingTag position={[0.45, 1.95, 0]}>武士絵馬</FloatingTag>}
      </group>
      {/* 角色親手把武士繪馬從手中送上木架。 */}
      {hanging && <HangingEmaPlaque runKey={hangKey} from={[0.45, 3.05, -4.0]} to={[3.8, 3.28, -3.34]} />}
      {/* 山頂右側整片區域都可點擊掛繪馬；登階前點擊會自動先登階再掛繪馬。 */}
      <HitBox position={[3.0, 1.9, -3.4]} size={[5.0, 4.2, 4.2]} onClick={requestHang} />
      <FloatingTag position={[0, 4.6, -3]} tone="dark">大石段の眺め</FloatingTag>
    </EggCanvas>
    <div className="shrine-egg-hud">
      <p className="shrine-egg-hud-hint">
        {hung
          ? "武士繪馬在風中輕輕擺動，鎌倉參道一覽無遺"
          : hanging
            ? "武士繪馬正被雙手捧上木架…"
            : phase === "idle"
              ? "點擊 3D 大石段或繪馬架，角色會登上石階並親手掛上武士繪馬"
              : phase === "climbing"
                ? "角色正踩著石階往上走，鏡頭慢慢拉遠…"
                : "已登上大石段俯瞰鎌倉參道，現在可以掛上武士繪馬"}
      </p>
      <div className="shrine-egg-hud-actions">
        {hung
          ? <DoneBadge>武士繪馬已掛上</DoneBadge>
          : <button type="button" className="shrine-primary-button" onClick={requestHang} disabled={hanging}>
            {hanging ? "繪馬掛上中…" : phase === "idle" ? "登上大石段並掛上繪馬" : phase === "climbing" ? "登階中，準備掛繪馬…" : "懸掛武士繪馬"}
          </button>}
        {hung && onOpenEma && <button type="button" className="shrine-ghost-button" onClick={onOpenEma}>前往繪馬掛所</button>}
      </div>
    </div>
  </>;
}

/** 武士繪馬沿弧線飛上木架的短動畫；結束後由木架上的固定繪馬接手。 */
function HangingEmaPlaque({ from, to, runKey }: { from: Vec3; to: Vec3; runKey: number }) {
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

// ---------------------------------------------------------------- 6. 出雲大社・二拜四拍手一拜

function FourClapEgg({ shrine, appearance, onFinish, onReset }: { shrine: ShrineCultureItem; appearance: CharacterAppearance; onFinish: () => void; onReset?: () => void }) {
  const plan = getSanpaiClapPlan(shrine.id);
  // 每次開啟都從第一拍開始，不繼承已完成的存檔進度，讓古禮可以完整重複體驗。
  const [claps, setClaps] = useState(0);
  const [bowed, setBowed] = useState(false);
  const [hint, setHint] = useState<string | null>(null);
  const [pulse, setPulse] = useState(0);
  const [bowPulse, setBowPulse] = useState(0);
  const lastRef = useRef(0);
  const clapsDone = claps >= plan.clapCount;
  const done = clapsDone && bowed;

  const clap = useCallback(() => {
    if (clapsDone) return;
    const now = performance.now();
    const gap = lastRef.current > 0 ? now - lastRef.current : Number.POSITIVE_INFINITY;
    if (gap < plan.minGapMs) {
      playKarutaMiss();
      setHint("古礼一拍一拍要清楚，再慢一點。");
      return;
    }
    lastRef.current = now;
    // 每一拍都是獨立的清脆木質拍手聲，音量隨拍數微微加大。
    playWoodClap(1 + claps * 0.12);
    navigator.vibrate?.(20);
    setPulse((value) => value + 1);
    const next = claps + 1;
    setClaps(next);
    setHint(next >= plan.clapCount ? "四拍手完成，請深深一鞠躬。" : null);
  }, [claps, clapsDone, plan.clapCount, plan.minGapMs]);

  const bow = useCallback(() => {
    if (!clapsDone || bowed) return;
    setBowed(true);
    setBowPulse((value) => value + 1);
    playSuzuBell();
    navigator.vibrate?.(30);
    setHint(null);
    onFinish();
  }, [bowed, clapsDone, onFinish]);

  const advance = clapsDone ? bow : clap;

  const reset = () => {
    setClaps(0);
    setBowed(false);
    setHint(null);
    lastRef.current = 0;
    onReset?.();
  };

  return <>
    <EggCanvas camera={{ position: [0, 1.7, 6.6], fov: 50 }}>
      <color attach="background" args={[shrine.scene.skyTint]} />
      <EggLights />
      <CineCamera from={[0, 1.95, 7.8]} to={[0, 1.65, 6.2]} lookAt={[0, 1.35, 0.6]} duration={2.4} drift={0.05} />
      <Ground color="#cbbfa4" />
      <ShimenawaScene />
      <RitualActor appearance={appearance} claps={claps} total={plan.clapCount} pulse={pulse} bowPulse={bowPulse} bowed={bowed} />
      <ClapSoundWaves pulse={pulse} claps={claps} total={plan.clapCount} />
      {/* 拍手祈福區：整片畫面都可點，不再因為只點到空地而毫無反應。 */}
      <mesh position={[0, 0.02, 1.75]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[1.15, 32]} />
        <meshStandardMaterial color={claps > 0 ? "#f0dcae" : "#e4cf9f"} roughness={0.95} />
      </mesh>
      <HitBox position={[0, 1.5, 3.4]} size={[18, 12, 0.3]} onClick={advance} />
      {/* 文字牌移到畫面上緣，主體與音波光環完全露出。 */}
      <FloatingTag position={[0, 3.7, 0]} tone="dark">二拝四拍手一拝</FloatingTag>
    </EggCanvas>
    <div className="shrine-egg-hud">
      <p className="shrine-egg-chant" lang="ja">{plan.chantJa}</p>
      <p className="shrine-egg-hud-hint">
        {done
          ? "四拍手與一鞠躬已完成，可再次體驗出雲古禮。"
          : clapsDone
            ? "四拍手完成！點擊 3D 拜殿前任何位置（或下方按鈕），深深一鞠躬"
            : "點擊 3D 拜殿前任何位置（或下方按鈕），依古禮完成四次清楚的拍手"}
      </p>
      <div className="shrine-egg-dots" aria-label={`拍手進度 ${claps} / ${plan.clapCount}${bowed ? "，已完成一鞠躬" : ""}`}>
        {Array.from({ length: plan.clapCount }, (_, index) => <span key={`clap-dot-${index}`} className={index < claps ? "is-hit" : ""} />)}
        <span className={`shrine-egg-bow-dot ${bowed ? "is-hit" : ""}`}>礼</span>
      </div>
      <div className="shrine-egg-hud-actions">
        {done
          ? <>
            <DoneBadge>四拍手完成・一鞠躬</DoneBadge>
            <button type="button" className="shrine-ghost-button" onClick={reset}>再次體驗古禮</button>
          </>
          : clapsDone
            ? <button type="button" className="shrine-primary-button" onClick={bow}>
              深深一鞠躬
            </button>
            : <button type="button" className="shrine-primary-button" onClick={clap}>
              第 {claps + 1} 次拍手
            </button>}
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

/** 出雲古禮角色：鞠躬（二拜）、雙手合掌拍擊（四拍手）、最後一拜，全部由同一個角色模型演出。 */
function RitualActor({ appearance, claps, total, pulse, bowPulse, bowed }: { appearance: CharacterAppearance; claps: number; total: number; pulse: number; bowPulse: number; bowed: boolean }) {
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

/** 拜殿前的金色音波光環：每拍手一次擴散一圈，四次拍手留下四道金色光環。 */
function ClapSoundWaves({ pulse, claps, total }: { pulse: number; claps: number; total: number }) {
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

// ---------------------------------------------------------------- 7. 伊勢神宮・玉砂利音景

function GravelListenEgg({ shrine, appearance, finished, onFinish }: { shrine: ShrineCultureItem; appearance: CharacterAppearance; finished: boolean; onFinish: () => void }) {
  const [listened, setListened] = useState<Record<string, boolean>>(finished
    ? { gravel: true, birds: true, quiet: true }
    : {});
  const [pulses, setPulses] = useState({ gravel: 0, birds: 0, quiet: 0 });
  const done = Object.keys(listened).length >= 3;

  const listen = useCallback((key: "gravel" | "birds" | "quiet") => {
    if (key === "gravel") playGravelCrunch();
    if (key === "birds") playForestBirds();
    if (key === "quiet") playTempleBell();
    navigator.vibrate?.(14);
    setPulses((value) => ({ ...value, [key]: value[key] + 1 }));
    setListened((value) => {
      const next = { ...value, [key]: true };
      if (Object.keys(next).length >= 3 && !finished) onFinish();
      return next;
    });
  }, [finished, onFinish]);

  return <>
    <EggCanvas camera={{ position: [0, 2.6, 7.6], fov: 50 }}>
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
        {/* 白石子泛起白色微光漣漪：每次踩踏都重新啟動三圈錯開的光環。 */}
        {[0, 0.28, 0.56].map((delay, index) => <Ripple
          key={`gravel-ripple-${pulses.gravel}-${index}`}
          active={pulses.gravel > 0}
          delay={delay}
          color="#ffffff"
          y={0.07}
          maxScale={1.9}
        />)}
        <FloatingTag position={[0, 1.15, 0]}>玉砂利</FloatingTag>
      </HitBox>
      <HitBox position={[3.0, 1.1, -2.0]} size={[2.2, 2.4, 2.2]} onClick={() => listen("birds")}>
        <SwayingCedar pulse={pulses.birds} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
          <ringGeometry args={[0.8, 0.92, 32]} />
          <meshBasicMaterial color={listened.birds ? "#8fcf9f" : "#ffd873"} transparent opacity={0.55} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
        <FloatingTag position={[0, 2.5, 0]}>杉林の鳥</FloatingTag>
      </HitBox>
      {/* 靜心一禮的綠色落葉粒子，只在杉林鳥鳴時飄落。 */}
      <FallingLeaves pulse={pulses.birds} position={[3.0, 2.9, -2.0]} />
      <HitBox position={[0, 1.4, -6.2]} size={[5.6, 3.4, 3.4]} onClick={() => listen("quiet")}>
        <mesh position={[0, 1.3, 0]} castShadow material={M.unpaintedWood}><boxGeometry args={[5.4, 2.6, 3.2]} /></mesh>
        <mesh position={[0, 2.85, 0]} castShadow material={M.thatch}><boxGeometry args={[6.6, 0.4, 4.2]} /></mesh>
        <mesh position={[0, 1.55, 1.65]} material={M.white}><boxGeometry args={[3.2, 1.2, 0.06]} /></mesh>
        <ShrineCurtain pulse={pulses.quiet} />
        <mesh position={[0, 2.15, 1.7]} material={M.gold}><torusGeometry args={[0.17, 0.05, 8, 16]} /></mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 1.9]}>
          <ringGeometry args={[0.85, 0.97, 32]} />
          <meshBasicMaterial color={listened.quiet ? "#8fcf9f" : "#ffd873"} transparent opacity={0.55} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
        <FloatingTag position={[0, 3.7, 1.6]}>神明造の正宮</FloatingTag>
      </HitBox>
      {/* 靜心一禮：角色在正宮前鞠躬。 */}
      <QuietActor appearance={appearance} pulse={pulses.quiet} />
    </EggCanvas>
    <div className="shrine-egg-hud">
      <p className="shrine-egg-hud-hint">{done ? "三種聲音都聽完了，心也安靜下來。" : "點擊 3D 玉砂利、古杉與正宮，依序體驗三種境內聲音"}</p>
      <ul className="shrine-egg-listen">
        {[
          { key: "gravel" as const, label: "踩踏玉砂利", description: "沙沙作響的白石腳步聲" },
          { key: "birds" as const, label: "聆聽杉林鳥鳴", description: "古杉林間短促的鳥啼" },
          { key: "quiet" as const, label: "靜心一禮", description: "把呼吸放慢，聽風穿過樹梢" },
        ].map((item) => <li key={item.key}>
          <button type="button" className={`shrine-egg-listen-button ${listened[item.key] ? "is-done" : ""}`} onClick={() => listen(item.key)}>
            <span>
              <strong>{listened[item.key] && <GameIcon name="check" size={12} />}{item.label}</strong>
              <small>{item.description}</small>
            </span>
          </button>
        </li>)}
      </ul>
    </div>
  </>;
}

/** 古杉：鳥鳴時樹冠隨風搖曳。 */
function SwayingCedar({ pulse }: { pulse: number }) {
  const crown = useRef<THREE.Group>(null);
  const started = useRef<number | null>(null);
  const seen = useRef(0);

  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    if (pulse !== seen.current) {
      seen.current = pulse;
      if (pulse > 0) started.current = time;
    }
    const age = started.current === null ? 99 : time - started.current;
    const energy = age < 2.4 ? 1 - age / 2.4 : 0;
    if (!crown.current) return;
    crown.current.rotation.z = Math.sin(time * 2.4) * (0.02 + energy * 0.16);
    crown.current.rotation.x = Math.cos(time * 1.9) * (0.01 + energy * 0.05);
  });

  return <group>
    <mesh position={[0, 0.7, 0]} castShadow material={M.trunk}><cylinderGeometry args={[0.1, 0.14, 1.4, 6]} /></mesh>
    <group ref={crown}>
      {[0, 1, 2].map((index) => <mesh key={`cedar-${index}`} position={[0, 1.35 + index * 0.52, 0]} castShadow material={index % 2 === 0 ? M.moss : M.ground}>
        <coneGeometry args={[0.74 - index * 0.15, 0.88, 7]} />
      </mesh>)}
    </group>
  </group>;
}

/** 杉林飄落的綠色葉片粒子。 */
function FallingLeaves({ pulse, position }: { pulse: number; position: Vec3 }) {
  const group = useRef<THREE.Group>(null);
  const started = useRef<number | null>(null);
  const seen = useRef(0);
  const leaves = useMemo(() => Array.from({ length: 16 }, (_, index) => ({
    x: Math.sin(index * 1.9) * 1.0,
    z: Math.cos(index * 2.3) * 0.9,
    speed: 0.5 + (index % 4) * 0.18,
    offset: (index / 16) * 2.4,
    spin: 1.1 + (index % 3) * 0.6,
  })), []);

  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    if (pulse !== seen.current) {
      seen.current = pulse;
      if (pulse > 0) started.current = time;
    }
    if (!group.current) return;
    const age = started.current === null ? 99 : time - started.current;
    const active = age < 3.2;
    group.current.visible = active;
    if (!active) return;
    group.current.children.forEach((child, index) => {
      const leaf = leaves[index];
      const life = ((time * leaf.speed + leaf.offset) % 2.4) / 2.4;
      child.position.set(leaf.x + Math.sin(time * 1.4 + index) * 0.24, 3.0 - life * 3.1, leaf.z);
      child.rotation.set(time * leaf.spin, time * leaf.spin * 0.8, time * leaf.spin * 1.2);
    });
  });

  return <group ref={group} position={position} visible={false}>
    {leaves.map((leaf, index) => <mesh key={`leaf-${index}`}>
      <planeGeometry args={[0.1, 0.055]} />
      <meshStandardMaterial color="#7fae5a" side={THREE.DoubleSide} roughness={0.9} />
    </mesh>)}
  </group>;
}

/** 正宮御幌（白色布簾）：靜心一禮時隨風輕拂。 */
function ShrineCurtain({ pulse }: { pulse: number }) {
  const pivot = useRef<THREE.Group>(null);
  const started = useRef<number | null>(null);
  const seen = useRef(0);

  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    if (pulse !== seen.current) {
      seen.current = pulse;
      if (pulse > 0) started.current = time;
    }
    if (!pivot.current) return;
    const age = started.current === null ? 99 : time - started.current;
    const energy = age < 2.6 ? 1 - age / 2.6 : 0;
    pivot.current.rotation.z = Math.sin(time * 1.6) * 0.02 + Math.sin(time * 4.2) * 0.16 * energy;
    pivot.current.rotation.x = Math.cos(time * 3.4) * 0.08 * energy;
  });

  return <group ref={pivot} position={[0, 2.15, 1.72]}>
    <mesh position={[0, -0.6, 0]}>
      <planeGeometry args={[3.0, 1.2]} />
      <meshStandardMaterial color="#fdfbf4" roughness={0.85} side={THREE.DoubleSide} />
    </mesh>
  </group>;
}

/** 靜心一禮的角色：在正宮前深深鞠躬。 */
function QuietActor({ appearance, pulse }: { appearance: CharacterAppearance; pulse: number }) {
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

// ---------------------------------------------------------------- 8. 嚴島神社・海上大鳥居自由取景

function PhotoSpotEgg({ shrine, appearance, finished, onFinish }: { shrine: ShrineCultureItem; appearance: CharacterAppearance; finished: boolean; onFinish: () => void }) {
  const [phase, setPhase] = useState<"idle" | "flash" | "captured">(finished ? "captured" : "idle");
  const [shots, setShots] = useState(finished ? 1 : 0);
  const [photo, setPhoto] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [flashKey, setFlashKey] = useState(0);
  const mobile = useMobileViewport();
  const timerRef = useRef<number[]>([]);
  const captureRef = useRef<{ gl: THREE.WebGLRenderer; scene: THREE.Scene; camera: THREE.Camera } | null>(null);
  const stateRef = useRef({ moving: false });

  useEffect(() => () => {
    timerRef.current.forEach((id) => window.clearTimeout(id));
  }, []);

  const handleCaptureReady = useCallback((context: { gl: THREE.WebGLRenderer; scene: THREE.Scene; camera: THREE.Camera }) => {
    captureRef.current = context;
  }, []);

  const snapshot = useCallback(() => {
    const context = captureRef.current;
    if (!context) return null;
    try {
      // preserveDrawingBuffer 只在下一帧前有效，先同步重繪再擷取。
      context.gl.render(context.scene, context.camera);
      return context.gl.domElement.toDataURL("image/png");
    } catch {
      return null;
    }
  }, []);

  const shoot = useCallback(() => {
    if (phase !== "idle") return;
    // 在觸控手勢內解鎖音訊並播放合成快門聲，手機版才不會無聲。
    playCameraShutter();
    navigator.vibrate?.(18);
    setFlashKey((value) => value + 1);
    setPhase("flash");
    timerRef.current.push(window.setTimeout(() => {
      const dataUrl = snapshot();
      setPhase("captured");
      setShots((value) => value + 1);
      playDangoChime();
      if (dataUrl) {
        setPhoto(dataUrl);
        downloadPhoto(dataUrl);
        if (mobile) setPreviewOpen(true);
      }
      onFinish();
    }, 240));
  }, [mobile, onFinish, phase, snapshot]);

  const retake = useCallback(() => {
    playUiClick();
    setPreviewOpen(false);
    setPhase("idle");
  }, []);

  const sharePhoto = useCallback(async () => {
    if (!photo) return;
    try {
      const response = await fetch(photo);
      const blob = await response.blob();
      const file = new File([blob], "itsukushima-goshuin-photo.png", { type: "image/png" });
      const data: ShareData = { files: [file], title: "嚴島神社・海上大鳥居紀念照" };
      if (navigator.canShare?.(data)) await navigator.share(data);
      else downloadPhoto(photo);
    } catch {
      downloadPhoto(photo);
    }
  }, [photo]);

  return <>
    <EggCanvas camera={{ position: [3.6, 2.2, 6.4], fov: 46 }} capture>
      <CaptureBridge onReady={handleCaptureReady} />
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
    </EggCanvas>
    <div className="shrine-egg-hud">
      <p className="shrine-egg-hud-hint">{phase === "idle" ? "拖曳畫面 360° 自由取景、雙指縮放，把角色與海上大鳥居一起收進鏡頭" : phase === "flash" ? "喀嚓！" : `第 ${shots} 張海上大鳥居紀念照已收藏，可再換個角度重拍`}</p>
      <div className="shrine-egg-hud-actions">
        {phase === "captured"
          ? <DoneBadge>紀念照已收藏</DoneBadge>
          : <button type="button" className="shrine-primary-button" onClick={shoot} disabled={phase === "flash"}>
            {phase === "flash" ? "喀嚓！" : "按下快門"}
          </button>}
        {phase === "captured" && <button type="button" className="shrine-ghost-button" onClick={retake}>再次拍攝</button>}
        {photo && <button type="button" className="shrine-ghost-button" onClick={() => setPreviewOpen(true)}>檢視照片</button>}
      </div>
      {photo && <a className="shrine-egg-photo-download" href={photo} download="itsukushima-goshuin-photo.png">下載 PNG 紀念照</a>}
    </div>
    {phase === "flash" && <div key={`photo-flash-${flashKey}`} className="shrine-photo-flash" aria-hidden="true" />}
    {photo && previewOpen && <div className="shrine-photo-preview" role="dialog" aria-modal="true" aria-label="海上大鳥居紀念照預覽" onClick={() => setPreviewOpen(false)}>
      <figure className="shrine-photo-preview-card" onClick={(event) => event.stopPropagation()}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo} alt="嚴島神社海上大鳥居紀念照" />
        <figcaption>
          <strong>海上大鳥居紀念照</strong>
          <small>{mobile ? "長按圖片即可存進手機相簿" : "已自動下載 itsukushima-goshuin-photo.png"}</small>
        </figcaption>
        <div className="shrine-photo-preview-actions">
          <a href={photo} download="itsukushima-goshuin-photo.png">下載 PNG</a>
          <button type="button" onClick={sharePhoto}>分享照片</button>
          <button type="button" onClick={() => setPreviewOpen(false)}>關閉</button>
        </div>
      </figure>
    </div>}
  </>;
}

/** 觸發瀏覽器下載 PNG；手機與電腦共用同一段邏輯。 */
function downloadPhoto(dataUrl: string) {
  if (typeof document === "undefined") return;
  const anchor = document.createElement("a");
  anchor.href = dataUrl;
  anchor.download = "itsukushima-goshuin-photo.png";
  anchor.rel = "noopener";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
}

// ---------------------------------------------------------------- dispatcher

/**
 * 八社專屬彩蛋的 3D 互動舞台。
 *
 * 每座神社都有專屬鏡頭運鏡與可點擊的 3D 物件：
 * 輕重石寶珠、水占卜和紙、六角籤筒、結緣花帶、大石段俯瞰、四拍手古禮、
 * 玉砂利音景、海上同框自由取景。所有物件都補上大範圍隱形命中區，
 * 網頁版與手機版一律由玩家主動點擊 3D 物件或按鈕觸發，沒有任何裝置差異的捷徑。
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
      case "climb-view": return <ClimbViewEgg shrine={props.shrine} appearance={props.appearance} finished={props.finished} onFinish={props.onFinish} onOpenEma={props.onOpenEma} />;
      case "four-clap": return <FourClapEgg shrine={props.shrine} appearance={props.appearance} onFinish={props.onFinish} onReset={props.onReset} />;
      case "gravel-listen": return <GravelListenEgg shrine={props.shrine} appearance={props.appearance} finished={props.finished} onFinish={props.onFinish} />;
      case "photo-spot": return <PhotoSpotEgg shrine={props.shrine} appearance={props.appearance} finished={props.finished} onFinish={props.onFinish} />;
      default: return null;
    }
  })();

  return <div className="shrine-egg3d" data-egg-kind={kind}>{content}</div>;
}

"use client";

import { Component, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent, ReactNode } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { CraftDefinition } from "@/features/culture/types";
import {
  WAGASHI_GOLD_TARGET,
  WAGASHI_KNEAD_TURNS,
  WAGASHI_PRESS_MIN_LENGTH,
  WAGASHI_PRESS_TARGET,
  WAGASHI_SEASONS,
  accumulateWagashiKnead,
  addWagashiPress,
  buildWagashiDoughPath,
  createWagashiState,
  getWagashiPetalAngles,
  getWagashiSeason,
  isWagashiComplete,
  isWagashiShaped,
  placeWagashiGold,
  wagashiKneadProgress,
  type WagashiPoint,
  type WagashiPressStroke,
  type WagashiSeason,
  type WagashiSeasonId,
  type WagashiState,
} from "@/features/culture/crafts/wagashiSculpt";
import { playBeatHit, playDangoChime, playIslandTap, playKarutaVictory, playUiClick } from "@/utils/soundEffects";
import { canvasDpr, canvasGl } from "@/utils/canvasQuality";
import { CraftBurstLayer, useCraftFeedback } from "./craftFeedback";
import { clamp, mixHex, svgPoint, toPercent, type CraftPoint as Point } from "./craftMath";

type WagashiStep = "season" | "shape" | "press" | "gold" | "done";
type GlStatus = "checking" | "ok" | "unsupported";

const WAGASHI_VIEW = { w: 200, h: 200 };
const PRESS_START_RADIUS = 32;

const STEP_LABELS = ["① 選季節", "② 揉捏塑形", "③ 三角棒壓紋", "④ 點綴金箔", "⑤ 完成"];
const STEP_ORDER: WagashiStep[] = ["season", "shape", "press", "gold", "done"];
const EMPTY_STROKES: WagashiPressStroke[] = [];
const EMPTY_GOLD: WagashiPoint[] = [];

function angleOf(point: Point): number {
  return (Math.atan2(point.y - 100, point.x - 100) * 180) / Math.PI;
}

function shortestAngleDelta(current: number, previous: number): number {
  let delta = current - previous;
  while (delta > 180) delta -= 360;
  while (delta < -180) delta += 360;
  return delta;
}

function groovePath(angleDeg: number, length: number): string {
  const radians = (angleDeg * Math.PI) / 180;
  const inner = 5;
  const outer = 5 + clamp(length, 0, 1) * 49;
  const sweep = 0.16;
  const midRadius = (inner + outer) / 2;
  const x1 = 100 + Math.cos(radians) * inner;
  const y1 = 100 + Math.sin(radians) * inner;
  const cx = 100 + Math.cos(radians + sweep) * midRadius;
  const cy = 100 + Math.sin(radians + sweep) * midRadius;
  const x2 = 100 + Math.cos(radians) * outer;
  const y2 = 100 + Math.sin(radians) * outer;
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} Q ${cx.toFixed(2)} ${cy.toFixed(2)} ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

function polarPoint(radius: number, degrees: number): Point {
  const radians = (degrees * Math.PI) / 180;
  return { x: 100 + Math.cos(radians) * radius, y: 100 + Math.sin(radians) * radius };
}

/** 三角棒壓出的立體花瓣輪廓：由中心向外張開的飽滿水滴形。 */
function petalPath(angleDeg: number, length: number): string {
  const ratio = clamp(length, 0, 1);
  const inner = 8;
  const outer = 12 + ratio * 44;
  const halfSpread = 13 + ratio * 9;
  const shoulder = (inner + outer) * 0.56;
  const baseLeft = polarPoint(inner, angleDeg - 5);
  const baseRight = polarPoint(inner, angleDeg + 5);
  const shoulderLeft = polarPoint(shoulder, angleDeg - halfSpread);
  const shoulderRight = polarPoint(shoulder, angleDeg + halfSpread);
  const tip = polarPoint(outer, angleDeg);
  return `M ${baseLeft.x.toFixed(2)} ${baseLeft.y.toFixed(2)}`
    + ` Q ${shoulderLeft.x.toFixed(2)} ${shoulderLeft.y.toFixed(2)} ${tip.x.toFixed(2)} ${tip.y.toFixed(2)}`
    + ` Q ${shoulderRight.x.toFixed(2)} ${shoulderRight.y.toFixed(2)} ${baseRight.x.toFixed(2)} ${baseRight.y.toFixed(2)} Z`;
}

/* ------------------------------------------------------------------ */
/* 3D 和菓子作業台：35° 俯視、麵團頂點變形、三角棒壓紋、360° 漆器展示台 */
/* ------------------------------------------------------------------ */

const DOUGH_WIDTH_SEGMENTS = 64;
const DOUGH_HEIGHT_SEGMENTS = 30;
const DOUGH_RADIUS = 0.92;
const DOUGH_FLATTEN = 0.56;
const DOUGH_BASE_Y = 0.06;
const DOUGH_CENTER_Y = DOUGH_BASE_Y + DOUGH_RADIUS * DOUGH_FLATTEN;
const GROOVE_WIDTH = 0.16;
const WORLD_UP = new THREE.Vector3(0, 1, 0);

interface Groove {
  angle: number;
  length: number;
  /** 1 = 已壓出的凹痕；< 1 = 拖曳中的即時預覽。 */
  strength: number;
}

function smoothstep(edge0: number, edge1: number, value: number): number {
  const span = edge1 - edge0 || 1e-6;
  const t = clamp((value - edge0) / span, 0, 1);
  return t * t * (3 - 2 * t);
}

function shortestAngle(first: number, second: number): number {
  let delta = first - second;
  while (delta > Math.PI) delta -= Math.PI * 2;
  while (delta < -Math.PI) delta += Math.PI * 2;
  return delta;
}

function seasonSeed(seasonId: WagashiSeasonId): number {
  let hash = 2166136261;
  for (let index = 0; index < seasonId.length; index += 1) {
    hash ^= seasonId.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function hexToRgb(hex: string): [number, number, number] {
  const value = Number.parseInt(hex.slice(1), 16);
  return [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255];
}

/** 扁球麵團在 (x, z) 處的表面高度，供金箔與三角棒貼合曲面。 */
function doughSurfaceY(x: number, z: number): number {
  const ratio = Math.min(1, Math.hypot(x, z) / DOUGH_RADIUS);
  return DOUGH_CENTER_Y + DOUGH_RADIUS * DOUGH_FLATTEN * Math.sqrt(Math.max(0, 1 - ratio * ratio));
}

/** 揉捏進度把不規則起伏收斂成扁球；壓紋凹痕直接寫進頂點半徑。 */
function doughRadiusFactor(
  nx: number,
  ny: number,
  nz: number,
  progress: number,
  seed: number,
  grooves: Groove[],
): number {
  const azimuth = Math.atan2(nz, nx);
  const lobes = 3 + (seed % 3);
  const phase = ((seed >>> 3) % 360) * (Math.PI / 180);
  const irregular = Math.sin(azimuth * lobes + phase) * 0.13
    + Math.sin(azimuth * (lobes + 2) + phase * 1.7) * 0.06;
  const topBand = 0.45 + 0.55 * Math.max(0, ny);
  let factor = 1 + irregular * (1 - progress) * topBand + progress * 0.03;

  if (grooves.length > 0) {
    const radial = Math.sqrt(Math.max(0, 1 - ny * ny));
    const topMask = smoothstep(0.02, 0.42, ny);
    let dent = 0;
    grooves.forEach((groove) => {
      const target = (groove.angle * Math.PI) / 180;
      const delta = shortestAngle(azimuth, target);
      const trough = Math.exp(-((delta / GROOVE_WIDTH) ** 2));
      const ridge = Math.exp(-(((Math.abs(delta) - GROOVE_WIDTH * 1.9) / (GROOVE_WIDTH * 0.62)) ** 2));
      const inner = smoothstep(0.05, 0.2, radial);
      const outer = 1 - smoothstep(groove.length - 0.05, groove.length + 0.05, radial);
      dent += (-trough * 0.09 + ridge * 0.022) * inner * outer * groove.strength;
    });
    factor += dent * topMask;
  }

  return factor;
}

function detectWebGL(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    if (!gl) return false;
    const loseContext = (gl as WebGLRenderingContext).getExtension("WEBGL_lose_context");
    loseContext?.loseContext();
    return true;
  } catch {
    return false;
  }
}

function useIsMobile() {
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 720px)");
    const update = () => setMobile(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return mobile;
}

function stagePoint(event: ReactPointerEvent<HTMLDivElement>): Point {
  const rect = event.currentTarget.getBoundingClientRect();
  return {
    x: clamp(((event.clientX - rect.left) / Math.max(1, rect.width)) * WAGASHI_VIEW.w, 0, WAGASHI_VIEW.w),
    y: clamp(((event.clientY - rect.top) / Math.max(1, rect.height)) * WAGASHI_VIEW.h, 0, WAGASHI_VIEW.h),
  };
}

function SceneDisposer() {
  const { gl, scene } = useThree();
  useEffect(() => () => {
    scene.traverse((object) => {
      const mesh = object as THREE.Mesh;
      mesh.geometry?.dispose();
      const material = mesh.material;
      if (Array.isArray(material)) material.forEach((entry) => entry.dispose());
      else material?.dispose();
    });
    try {
      gl.dispose();
      gl.forceContextLoss();
    } catch {
      // canvas 已移除時部分瀏覽器會拒絕 context loss，忽略即可。
    }
  }, [gl, scene]);
  return null;
}

const WORK_CAMERA = new THREE.Vector3(0.8, 2.75, 3.2);
/** 壓紋／點金箔用的高角度俯視（約 68°），讓中心與五瓣放射線對準畫面。 */
const CLOSE_CAMERA = new THREE.Vector3(0, 3.84, 1.35);
const DONE_CAMERA = new THREE.Vector3(2.5, 2.25, 3.1);
const CAMERA_TARGET = new THREE.Vector3(0, 0.5, 0);

function CameraRig({ step }: { step: WagashiStep }) {
  const { camera } = useThree();
  const completed = step === "done";

  useEffect(() => {
    if (!completed) return;
    camera.position.copy(DONE_CAMERA);
    camera.lookAt(CAMERA_TARGET);
  }, [camera, completed]);

  useFrame((_, delta) => {
    if (completed) return;
    const target = step === "press" || step === "gold" ? CLOSE_CAMERA : WORK_CAMERA;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, target.x, 5, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, target.y, 5, delta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, target.z, 5, delta);
    camera.lookAt(CAMERA_TARGET);
  });
  return null;
}

function LacquerPlate() {
  return <group>
    <mesh position={[0, 0.035, 0]}>
      <cylinderGeometry args={[1.26, 1.18, 0.05, 40]} />
      <meshStandardMaterial color="#17120f" roughness={0.22} metalness={0.38} />
    </mesh>
    <mesh position={[0, 0.061, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[1.2, 40]} />
      <meshStandardMaterial color="#221a16" roughness={0.16} metalness={0.45} />
    </mesh>
    <mesh position={[0, 0.045, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[1.23, 0.018, 4, 40]} />
      <meshStandardMaterial color="#b08a4a" roughness={0.3} metalness={0.8} />
    </mesh>
  </group>;
}

function WagashiTable({ spin, turn, completed }: { spin: number; turn: number; completed: boolean }) {
  const board = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (!board.current) return;
    board.current.rotation.y = THREE.MathUtils.damp(board.current.rotation.y, turn - spin, 6, delta);
  });

  return <group>
    <mesh position={[0, -0.09, 0]}>
      <boxGeometry args={[4.4, 0.18, 3.3]} />
      <meshStandardMaterial color="#8b5a34" roughness={0.78} />
    </mesh>
    {[-1.55, -0.52, 0.52, 1.55].map((z) => <mesh key={`plank-${z}`} position={[0, 0.002, z]}>
      <boxGeometry args={[4.3, 0.02, 0.022]} />
      <meshStandardMaterial color="#6f4528" roughness={0.82} />
    </mesh>)}
    {[[-2.0, -1.4], [2.0, -1.4], [-2.0, 1.4], [2.0, 1.4]].map(([x, z]) => <mesh key={`leg-${x}-${z}`} position={[x, -0.68, z]}>
      <boxGeometry args={[0.2, 1.2, 0.2]} />
      <meshStandardMaterial color="#5d3a22" roughness={0.85} />
    </mesh>)}

    <group ref={board} position={[0, 0.03, 0]} visible={!completed}>
      <mesh>
        <cylinderGeometry args={[1.42, 1.44, 0.06, 48]} />
        <meshStandardMaterial color="#b8854f" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.032, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.36, 48]} />
        <meshStandardMaterial color="#c99a63" roughness={0.74} />
      </mesh>
      {[-0.92, -0.46, 0.46, 0.92].map((z) => <mesh key={`grain-${z}`} position={[0, 0.036, z]}>
        <boxGeometry args={[2.5, 0.008, 0.016]} />
        <meshStandardMaterial color="#a97b48" roughness={0.8} />
      </mesh>)}
      <mesh position={[1.12, 0.038, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.07, 12]} />
        <meshStandardMaterial color="#8a5c31" roughness={0.8} />
      </mesh>
    </group>

    {completed && <LacquerPlate />}
  </group>;
}

function NerikiriDough({
  season,
  progress,
  seed,
  grooves,
}: {
  season: WagashiSeason;
  progress: number;
  seed: number;
  grooves: Groove[];
}) {
  const geometry = useMemo(
    () => new THREE.SphereGeometry(1, DOUGH_WIDTH_SEGMENTS, DOUGH_HEIGHT_SEGMENTS),
    [],
  );
  const base = useMemo(() => {
    const attribute = geometry.getAttribute("position") as THREE.BufferAttribute;
    return Float32Array.from(attribute.array as Float32Array);
  }, [geometry]);

  useLayoutEffect(() => {
    const colors = new Float32Array(base.length);
    for (let index = 0; index < base.length; index += 3) {
      const length = Math.hypot(base[index], base[index + 1], base[index + 2]) || 1;
      const ny = base[index + 1] / length;
      const t = clamp((ny + 0.3) / 1.3, 0, 1);
      const gradient = mixHex(season.accentColor, season.petalColor, t);
      const [red, green, blue] = hexToRgb(mixHex(gradient, "#ffffff", Math.max(0, t - 0.45) * 0.55));
      colors[index] = red;
      colors[index + 1] = green;
      colors[index + 2] = blue;
    }
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  }, [base, geometry, season]);

  useLayoutEffect(() => {
    const attribute = geometry.getAttribute("position") as THREE.BufferAttribute;
    const positions = attribute.array as Float32Array;
    for (let index = 0; index < base.length; index += 3) {
      const length = Math.hypot(base[index], base[index + 1], base[index + 2]) || 1;
      const nx = base[index] / length;
      const ny = base[index + 1] / length;
      const nz = base[index + 2] / length;
      const factor = doughRadiusFactor(nx, ny, nz, progress, seed, grooves);
      positions[index] = nx * factor * DOUGH_RADIUS;
      positions[index + 1] = ny * factor * DOUGH_RADIUS * DOUGH_FLATTEN;
      positions[index + 2] = nz * factor * DOUGH_RADIUS;
    }
    attribute.needsUpdate = true;
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
  }, [base, geometry, grooves, progress, seed]);

  return <mesh geometry={geometry} position={[0, DOUGH_CENTER_Y, 0]}>
    <meshStandardMaterial vertexColors roughness={0.82} metalness={0.02} />
  </mesh>;
}

function BambooPress({ angle, length }: { angle: number; length: number }) {
  const radians = (angle * Math.PI) / 180;
  const radius = 0.1 + clamp(length, 0, 1) * 0.84;
  const x = Math.cos(radians) * radius * DOUGH_RADIUS;
  const z = Math.sin(radians) * radius * DOUGH_RADIUS;
  const y = doughSurfaceY(x, z) + 0.012;

  return <group position={[x, y, z]} rotation={[0, -radians, 0]}>
    <group rotation={[0, 0, 0.22]}>
      <mesh position={[0.24, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.055, 0.075, 0.52, 3]} />
        <meshStandardMaterial color="#d9b26a" roughness={0.62} />
      </mesh>
      <mesh position={[0.62, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.032, 0.045, 0.3, 6]} />
        <meshStandardMaterial color="#a97b3f" roughness={0.7} />
      </mesh>
    </group>
  </group>;
}

const TUTORIAL_PETAL_ANGLE = -90;

function guidePoint(angleDeg: number, radial: number): [number, number, number] {
  const radians = (angleDeg * Math.PI) / 180;
  const x = Math.cos(radians) * radial * DOUGH_RADIUS;
  const z = Math.sin(radians) * radial * DOUGH_RADIUS;
  const y = DOUGH_CENTER_Y + DOUGH_RADIUS * DOUGH_FLATTEN * Math.sqrt(Math.max(0, 1 - radial * radial)) + 0.014;
  return [x, y, z];
}

/** 五道花瓣方向的放射狀虛線；由短線段組成，貼合麵團曲面。 */
function buildGuideGeometry(): THREE.BufferGeometry {
  const positions: number[] = [];
  getWagashiPetalAngles().forEach((angle) => {
    for (let radial = 0.14; radial < 0.92; radial += 0.17) {
      positions.push(...guidePoint(angle, radial), ...guidePoint(angle, Math.min(radial + 0.085, 0.96)));
    }
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  return geometry;
}

/** 未壓出第一道花瓣前的示範動畫：發光虛線＋半透明三角棒由中心滑向外緣。 */
function GhostPressTutorial({ active }: { active: boolean }) {
  const group = useRef<THREE.Group>(null);
  const fade = useRef(0);
  const guideGeometry = useMemo(() => buildGuideGeometry(), []);

  useFrame(({ clock }, delta) => {
    const root = group.current;
    if (!root) return;
    fade.current = THREE.MathUtils.damp(fade.current, active ? 1 : 0, 9, delta);
    root.visible = fade.current > 0.02;
    if (!root.visible) return;

    const progress = Math.min(1, (clock.elapsedTime % 2.6) / 1.9);
    const radial = 0.12 + progress * 0.78;
    const radians = (TUTORIAL_PETAL_ANGLE * Math.PI) / 180;
    const x = Math.cos(radians) * radial * DOUGH_RADIUS;
    const z = Math.sin(radians) * radial * DOUGH_RADIUS;
    const tool = root.getObjectByName("ghost-tool");
    if (tool) {
      tool.position.set(x, doughSurfaceY(x, z) + 0.04, z);
      tool.rotation.set(0, -radians, 0.2);
      tool.visible = progress < 0.995;
    }
    const ring = root.getObjectByName("ghost-ring");
    if (ring) {
      const pulse = (clock.elapsedTime % 1.2) / 1.2;
      ring.scale.setScalar(0.8 + pulse * 0.5);
    }

    root.traverse((object) => {
      const material = (object as THREE.Mesh).material;
      if (!material) return;
      const list = Array.isArray(material) ? material : [material];
      list.forEach((entry) => {
        const base = (entry.userData.baseOpacity as number | undefined) ?? 0.5;
        entry.opacity = base * fade.current;
      });
    });
  });

  return <group ref={group} visible={false}>
    <lineSegments geometry={guideGeometry}>
      <lineBasicMaterial
        color="#e08c22"
        transparent
        opacity={0.85}
        depthWrite={false}
        userData={{ baseOpacity: 0.85 }}
      />
    </lineSegments>
    <group name="ghost-tool">
      <mesh position={[0.24, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.055, 0.075, 0.52, 3]} />
        <meshBasicMaterial color="#f2c98a" transparent opacity={0.5} depthWrite={false} userData={{ baseOpacity: 0.5 }} />
      </mesh>
      <mesh position={[0.62, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.032, 0.045, 0.3, 6]} />
        <meshBasicMaterial color="#e8b96a" transparent opacity={0.5} depthWrite={false} userData={{ baseOpacity: 0.5 }} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.05, 10, 8]} />
        <meshBasicMaterial color="#fff0c4" transparent opacity={0.75} depthWrite={false} userData={{ baseOpacity: 0.75 }} />
      </mesh>
    </group>
    <mesh
      name="ghost-ring"
      position={[0, DOUGH_CENTER_Y + DOUGH_RADIUS * DOUGH_FLATTEN + 0.02, 0]}
      rotation={[-Math.PI / 2, 0, 0]}
    >
      <ringGeometry args={[0.1, 0.135, 28]} />
      <meshBasicMaterial
        color="#e08c22"
        transparent
        opacity={0.7}
        side={THREE.DoubleSide}
        depthWrite={false}
        userData={{ baseOpacity: 0.7 }}
      />
    </mesh>
  </group>;
}

function GoldFlakes({ placements }: { placements: WagashiPoint[] }) {
  return <group>
    {placements.map((point, index) => {
      const x = ((point.x - 100) / 56) * DOUGH_RADIUS * 0.9;
      const z = ((point.y - 100) / 56) * DOUGH_RADIUS * 0.9;
      const y = doughSurfaceY(x, z) + 0.012;
      const normal = new THREE.Vector3(
        x / (DOUGH_RADIUS * DOUGH_RADIUS),
        (y - DOUGH_CENTER_Y) / ((DOUGH_RADIUS * DOUGH_FLATTEN) ** 2),
        z / (DOUGH_RADIUS * DOUGH_RADIUS),
      ).normalize();
      const quaternion = new THREE.Quaternion().setFromUnitVectors(WORLD_UP, normal);
      quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(WORLD_UP, index * 0.9 + 0.4));

      return <mesh
        key={`gold-${index}`}
        position={[x, y, z]}
        quaternion={quaternion}
        scale={[1, 0.12, 0.72]}
      >
        <octahedronGeometry args={[0.09, 0]} />
        <meshStandardMaterial
          color="#f0cf74"
          metalness={0.55}
          roughness={0.3}
          emissive="#7a5a14"
          emissiveIntensity={0.28}
        />
      </mesh>;
    })}
  </group>;
}

interface WagashiSceneProps {
  season: WagashiSeason;
  step: WagashiStep;
  kneadProgress: number;
  kneadAngle: number;
  pressStrokes: WagashiPressStroke[];
  pressPreview: { angle: number; length: number } | null;
  goldPlacements: WagashiPoint[];
  /** 木盤額外旋轉角度（度）；壓紋期間可用按鈕一次轉 72°。 */
  turntableDeg?: number;
  tutorialActive?: boolean;
}

function WagashiScene({
  season,
  step,
  kneadProgress,
  kneadAngle,
  pressStrokes,
  pressPreview,
  goldPlacements,
  turntableDeg = 0,
  tutorialActive = false,
}: WagashiSceneProps) {
  const completed = step === "done";
  const [autoRotate, setAutoRotate] = useState(true);
  const seed = useMemo(() => seasonSeed(season.id), [season.id]);
  const turnRad = (turntableDeg * Math.PI) / 180;
  const grooves = useMemo<Groove[]>(() => {
    const list: Groove[] = pressStrokes.map((stroke) => ({
      angle: stroke.angle,
      length: stroke.length,
      strength: 1,
    }));
    if (pressPreview && pressPreview.length > 0.02) {
      list.push({ angle: pressPreview.angle, length: pressPreview.length, strength: 0.45 });
    }
    return list;
  }, [pressPreview, pressStrokes]);

  useEffect(() => {
    if (completed) setAutoRotate(true);
  }, [completed]);

  return <>
    <SceneDisposer />
    <CameraRig step={step} />

    <ambientLight intensity={0.68} />
    <hemisphereLight args={["#fff8ea", "#4b3a2a", 0.65]} />
    <directionalLight position={[3.2, 5.0, 4.0]} intensity={1.2} color="#fff2d8" />
    <directionalLight position={[-3.6, 2.6, -3.2]} intensity={0.32} color="#ffe0b8" />
    <pointLight position={[0, 2.4, 1.0]} intensity={0.34} color="#fff4dd" distance={7} />

    <WagashiTable spin={kneadAngle} turn={turnRad} completed={completed} />
    <group rotation={[0, turnRad, 0]}>
      <NerikiriDough season={season} progress={kneadProgress} seed={seed} grooves={grooves} />
      {step === "press" && <GhostPressTutorial active={tutorialActive} />}
    </group>
    {step === "press" && pressPreview && <BambooPress angle={pressPreview.angle - turntableDeg} length={pressPreview.length} />}
    <GoldFlakes placements={goldPlacements} />

    {completed && <OrbitControls
      makeDefault
      enableDamping
      dampingFactor={0.08}
      enablePan={false}
      autoRotate={autoRotate}
      autoRotateSpeed={1.5}
      minDistance={2.0}
      maxDistance={7.5}
      minPolarAngle={0.22}
      maxPolarAngle={Math.PI / 2.05}
      target={[0, 0.45, 0]}
      onStart={() => setAutoRotate(false)}
    />}
  </>;
}

class WagashiCanvasBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error) {
    console.warn("Wagashi 3D canvas failed, falling back to 2D.", error);
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

interface WagashiStage3DProps extends WagashiSceneProps {
  interactive: boolean;
  hint: string;
  showTurnButton?: boolean;
  onTurn?: () => void;
  onPointerDown?: (event: ReactPointerEvent<Element>) => void;
  onPointerMove?: (event: ReactPointerEvent<Element>) => void;
  onPointerUp?: (event: ReactPointerEvent<Element>) => void;
  onCanvasError: () => void;
}

function WagashiStage3D({
  interactive,
  hint,
  showTurnButton = false,
  onTurn,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onCanvasError,
  ...sceneProps
}: WagashiStage3DProps) {
  const mobile = useIsMobile();

  return <div
    style={{
      position: "relative",
      width: "100%",
      aspectRatio: "1 / 1",
      borderRadius: 18,
      overflow: "hidden",
      background: "radial-gradient(circle at 42% 28%, #fffaf0 0%, #f4e6cf 56%, #d8c09c 100%)",
      touchAction: "none",
      userSelect: "none",
      WebkitUserSelect: "none",
      cursor: interactive ? "crosshair" : "grab",
      boxShadow: "inset 0 0 46px #2a201326",
    }}
  >
    <WagashiCanvasBoundary onError={onCanvasError}>
      <Canvas
        frameloop="always"
        dpr={canvasDpr(mobile)}
        gl={canvasGl(mobile)}
        camera={{ position: [0.8, 2.75, 3.2], fov: 34, near: 0.1, far: 50 }}
        style={{ display: "block", touchAction: "none" }}
      >
        <WagashiScene {...sceneProps} />
      </Canvas>
    </WagashiCanvasBoundary>

    {interactive && <div
      role="application"
      aria-label={hint}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      style={{ position: "absolute", inset: 0, zIndex: 2, touchAction: "none", cursor: "crosshair" }}
    />}

    {showTurnButton && <button
      type="button"
      aria-label="轉動木盤 72 度"
      onPointerDown={(event) => event.stopPropagation()}
      onClick={onTurn}
      style={{
        position: "absolute",
        right: 10,
        bottom: 8,
        zIndex: 4,
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        padding: "6px 11px",
        borderRadius: 999,
        border: "1px solid #c9a24a99",
        background: "#fbf4e6f2",
        color: "#5a3b1e",
        fontFamily: "var(--font-jp)",
        fontSize: ".7rem",
        fontWeight: 800,
        letterSpacing: ".04em",
        cursor: "pointer",
        boxShadow: "0 2px 8px #2a201333",
        touchAction: "manipulation",
      }}
    >🔄 轉動木盤</button>}

    <p style={{
      position: "absolute",
      left: 10,
      bottom: 8,
      zIndex: 3,
      margin: 0,
      padding: "4px 9px",
      borderRadius: 999,
      background: "#241b18d9",
      color: "#f7ead9",
      fontFamily: "var(--font-jp)",
      fontSize: ".68rem",
      fontWeight: 800,
      letterSpacing: ".05em",
      pointerEvents: "none",
    }}>{hint}</p>
  </div>;
}

function StagePlaceholder({ label }: { label: string }) {
  return <div style={{
    width: "100%",
    aspectRatio: "1 / 1",
    borderRadius: 18,
    display: "grid",
    placeItems: "center",
    background: "radial-gradient(circle at 42% 28%, #fffaf0 0%, #f4e6cf 56%, #d8c09c 100%)",
    color: "#5a4b36",
    fontSize: ".78rem",
    fontWeight: 800,
  }}>{label}</div>;
}

export interface WagashiSculptGameProps {
  craft: CraftDefinition;
  onFinished: () => void;
}

export default function WagashiSculptGame({ craft, onFinished }: WagashiSculptGameProps) {
  const { bursts, burst } = useCraftFeedback();
  const [step, setStep] = useState<WagashiStep>("season");
  const [state, setState] = useState<WagashiState | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [kneadPoint, setKneadPoint] = useState<Point | null>(null);
  const [pressPreview, setPressPreview] = useState<{ angle: number; length: number } | null>(null);
  const [pressPoint, setPressPoint] = useState<Point | null>(null);
  const [previewSeasonId, setPreviewSeasonId] = useState<WagashiSeasonId>("spring");
  const [glStatus, setGlStatus] = useState<GlStatus>("checking");
  const [canvasFailed, setCanvasFailed] = useState(false);
  const [turntableDeg, setTurntableDeg] = useState(0);
  const [pressing, setPressing] = useState(false);

  const kneadingRef = useRef(false);
  const lastAngleRef = useRef(0);
  const kneadBurstRef = useRef(0);
  const pressingRef = useRef(false);
  const pressPreviewRef = useRef<{ angle: number; length: number } | null>(null);
  const lastGoldPointRef = useRef<Point | null>(null);

  const season = state ? getWagashiSeason(state.seasonId) : null;
  const previewSeason = getWagashiSeason(state?.seasonId ?? previewSeasonId);
  const kneadProgress = state ? wagashiKneadProgress(state) : 0;
  const kneadAngle = state?.kneadAngle ?? 0;
  const pressStrokes = state?.pressStrokes ?? EMPTY_STROKES;
  const goldPlacements = state?.goldPlacements ?? EMPTY_GOLD;
  const use3d = glStatus === "ok" && !canvasFailed;
  const tutorialActive = step === "press" && pressStrokes.length === 0 && !pressing;
  // 2D 備援沒有木盤旋轉，角度一律以畫面座標為準。
  const turnOffset = use3d ? turntableDeg : 0;

  useEffect(() => {
    setGlStatus(detectWebGL() ? "ok" : "unsupported");
  }, []);

  useEffect(() => {
    if (!state || step !== "shape") return;
    const milestone = Math.floor(state.kneadTurns * 2);
    if (milestone <= kneadBurstRef.current) return;
    kneadBurstRef.current = milestone;
    burst("コロコロ…", { x: 50, y: 48, tone: "ink", hapticMs: 18 });
    playBeatHit(1 + Math.min(3, milestone));
  }, [burst, state, step]);

  useEffect(() => {
    if (!state || step !== "shape" || !isWagashiShaped(state)) return;
    setStep("press");
    burst("まんまる！", { x: 50, y: 46, tone: "ink", hapticMs: 30 });
    playDangoChime();
  }, [burst, state, step]);

  useEffect(() => {
    if (!state || step !== "gold" || !isWagashiComplete(state)) return;
    setStep("done");
    burst("キラキラ！", { x: 50, y: 38, tone: "gold", hapticMs: 30 });
    playKarutaVictory();
  }, [burst, state, step]);

  const chooseSeason = (seasonId: WagashiSeasonId) => {
    setPreviewSeasonId(seasonId);
    setState(createWagashiState(seasonId));
    setStep("shape");
    setNotice(null);
    kneadBurstRef.current = 0;
    playIslandTap();
  };

  const handleKneadDown = (event: ReactPointerEvent<Element>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    const point = svgPoint(event, WAGASHI_VIEW);
    kneadingRef.current = true;
    lastAngleRef.current = angleOf(point);
    setKneadPoint(point);
    playIslandTap();
  };

  const handleKneadMove = (event: ReactPointerEvent<Element>) => {
    if (!kneadingRef.current) return;
    const point = svgPoint(event, WAGASHI_VIEW);
    setKneadPoint(point);
    const current = angleOf(point);
    const delta = shortestAngleDelta(current, lastAngleRef.current);
    lastAngleRef.current = current;
    const radians = (delta * Math.PI) / 180;
    setState((value) => (value ? accumulateWagashiKnead(value, radians) : value));
  };

  const handleKneadUp = (event: ReactPointerEvent<Element>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    kneadingRef.current = false;
  };

  const handlePressDown = (event: ReactPointerEvent<Element>) => {
    const point = svgPoint(event, WAGASHI_VIEW);
    const distance = Math.hypot(point.x - 100, point.y - 100);
    if (distance > PRESS_START_RADIUS) {
      setNotice("請從和菓子的中心往外劃，像用三角棒壓出花瓣。");
      return;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    pressingRef.current = true;
    setPressing(true);
    pressPreviewRef.current = { angle: angleOf(point) + turnOffset, length: 0 };
    setPressPreview(pressPreviewRef.current);
    setPressPoint(point);
    setNotice(null);
    playIslandTap();
  };

  const handlePressMove = (event: ReactPointerEvent<Element>) => {
    if (!pressingRef.current) return;
    const point = svgPoint(event, WAGASHI_VIEW);
    const angle = angleOf(point) + turnOffset;
    const length = clamp(Math.hypot(point.x - 100, point.y - 100) / 56, 0, 1);
    pressPreviewRef.current = { angle, length };
    setPressPreview({ angle, length });
    setPressPoint(point);
  };

  const handlePressUp = (event: ReactPointerEvent<Element>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    pressingRef.current = false;
    setPressing(false);
    const preview = pressPreviewRef.current;
    pressPreviewRef.current = null;
    setPressPreview(null);
    setPressPoint(null);
    if (!preview || preview.length < WAGASHI_PRESS_MIN_LENGTH) return;
    setState((value) => (value ? addWagashiPress(value, preview.angle, preview.length) : value));
    const screenAngle = preview.angle - turnOffset;
    const percent = toPercent(
      { x: 100 + Math.cos((screenAngle * Math.PI) / 180) * preview.length * 56, y: 100 + Math.sin((screenAngle * Math.PI) / 180) * preview.length * 56 },
      WAGASHI_VIEW,
    );
    burst("スーッ…", { x: percent.x, y: percent.y, tone: "ink", hapticMs: 30 });
    playUiClick();
  };

  const handleTurnBoard = () => {
    setTurntableDeg((value) => (value + 72) % 360);
    playUiClick();
  };

  const handleGoldDown = (event: ReactPointerEvent<Element>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    const point = svgPoint(event, WAGASHI_VIEW);
    lastGoldPointRef.current = point;
    placeGold(point);
  };

  const handleGoldMove = (event: ReactPointerEvent<Element>) => {
    if (event.buttons === 0 && event.pointerType === "mouse") return;
    const point = svgPoint(event, WAGASHI_VIEW);
    const last = lastGoldPointRef.current;
    if (last && Math.hypot(point.x - last.x, point.y - last.y) < 16) return;
    lastGoldPointRef.current = point;
    placeGold(point);
  };

  const handleGoldUp = (event: ReactPointerEvent<Element>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    lastGoldPointRef.current = null;
  };

  const placeGold = (point: Point) => {
    if (!state || state.goldPlacements.length >= WAGASHI_GOLD_TARGET) return;
    setState((value) => {
      if (!value || value.goldPlacements.length >= WAGASHI_GOLD_TARGET) return value;
      return placeWagashiGold(value, point);
    });
    const percent = toPercent(point, WAGASHI_VIEW);
    burst("キラッ！", { x: percent.x, y: percent.y, tone: "gold", hapticMs: 25 });
    playDangoChime();
  };

  const stepIndex = STEP_ORDER.indexOf(step);

  return <div className="wagashi-game">
    <ol className="craft-step-track" aria-label="和菓子步驟">
      {STEP_LABELS.map((label, index) => <li
        key={label}
        className={index === stepIndex ? "is-current" : stepIndex > index ? "is-done" : ""}
      >{label}</li>)}
    </ol>

    {step === "season" && <div className="craft-step-panel">
      <p className="craft-step-copy">選一個季節主題。和菓子最重視「季節感」，顏色與紋樣都跟著季節走。<span className="craft-ja">季節を選びます。</span></p>
      {glStatus === "checking"
        ? <div className="craft-stage"><StagePlaceholder label="3D 和菓子台準備中…" /></div>
        : use3d && <div className="craft-stage">
          <WagashiStage3D
            season={previewSeason}
            step="season"
            kneadProgress={0}
            kneadAngle={0}
            pressStrokes={EMPTY_STROKES}
            pressPreview={null}
            goldPlacements={EMPTY_GOLD}
            interactive={false}
            hint="季節の色を見比べる"
            onCanvasError={() => setCanvasFailed(true)}
          />
        </div>}
      <div className="wagashi-season-grid">
        {WAGASHI_SEASONS.map((entry) => <button
          key={entry.id}
          type="button"
          className="wagashi-season-card"
          style={{ ["--wagashi-petal" as string]: entry.petalColor, ["--wagashi-accent" as string]: entry.accentColor }}
          onMouseEnter={() => setPreviewSeasonId(entry.id)}
          onFocus={() => setPreviewSeasonId(entry.id)}
          onClick={() => chooseSeason(entry.id)}
        >
          <span className="wagashi-season-swatch" aria-hidden="true" />
          <strong lang="ja" className="font-jp">{entry.nameJa}</strong>
          <span>{entry.nameZh}</span>
          <small>{entry.motifZh}</small>
        </button>)}
      </div>
    </div>}

    {step === "shape" && season && state && <div className="craft-step-panel">
      <p className="craft-step-copy">
        按住麵團繞著中心畫圈揉捏：累計繞行角度，不規則的麵團就會漸漸收斂成飽滿的圓球。
        <span className="craft-ja">生地を丸めます。</span>
      </p>
      <div className="craft-stage">
        {glStatus === "checking"
          ? <StagePlaceholder label="3D 和菓子台準備中…" />
          : use3d
            ? <WagashiStage3D
              season={season}
              step="shape"
              kneadProgress={kneadProgress}
              kneadAngle={kneadAngle}
              pressStrokes={pressStrokes}
              pressPreview={null}
              goldPlacements={goldPlacements}
              interactive
              hint="ドラッグで丸める"
              onPointerDown={handleKneadDown}
              onPointerMove={handleKneadMove}
              onPointerUp={handleKneadUp}
              onCanvasError={() => setCanvasFailed(true)}
            />
            : <WagashiCanvas
              season={season}
              state={state}
              mode="shape"
              doughPath={buildWagashiDoughPath(state.seasonId, kneadProgress)}
              kneadPoint={kneadPoint}
              handlers={{
                onPointerDown: handleKneadDown,
                onPointerMove: handleKneadMove,
                onPointerUp: handleKneadUp,
                onPointerCancel: handleKneadUp,
              }}
            />}
        <CraftBurstLayer bursts={bursts} />
      </div>
      <div className="matcha-progress">
        <div className="matcha-progress-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(kneadProgress * 100)}>
          <span style={{ width: `${kneadProgress * 100}%` }} />
        </div>
        <p className="matcha-progress-label">揉捏 {Math.round(kneadProgress * 100)}%（目標繞行 {WAGASHI_KNEAD_TURNS} 圈）</p>
      </div>
    </div>}

    {step === "press" && season && state && <div className="craft-step-panel">
      <p className="craft-step-copy">
        沿著發光虛線從和菓子中心往外滑動，用三角棒壓出立體花瓣（{state.pressStrokes.length} / {WAGASHI_PRESS_TARGET} 道）。需要檢查側面凹痕時，點右下角「🔄 轉動木盤」。
        <span className="craft-ja">三角棒で模様を押します。</span>
      </p>
      <div className="craft-stage">
        {glStatus === "checking"
          ? <StagePlaceholder label="3D 和菓子台準備中…" />
          : use3d
            ? <WagashiStage3D
              season={season}
              step="press"
              kneadProgress={kneadProgress}
              kneadAngle={kneadAngle}
              pressStrokes={pressStrokes}
              pressPreview={pressPreview}
              goldPlacements={goldPlacements}
              turntableDeg={turntableDeg}
              tutorialActive={tutorialActive}
              interactive
              hint={tutorialActive ? "お手本：中心から外へスライド" : "中心から外へスーッ"}
              showTurnButton
              onTurn={handleTurnBoard}
              onPointerDown={handlePressDown}
              onPointerMove={handlePressMove}
              onPointerUp={handlePressUp}
              onCanvasError={() => setCanvasFailed(true)}
            />
            : <WagashiCanvas
              season={season}
              state={state}
              mode="press"
              pressPreview={pressPreview}
              pressPoint={pressPoint}
              handlers={{
                onPointerDown: handlePressDown,
                onPointerMove: handlePressMove,
                onPointerUp: handlePressUp,
                onPointerCancel: handlePressUp,
              }}
            />}
        <CraftBurstLayer bursts={bursts} />
      </div>
      <div className="wagashi-slot-row" aria-hidden="true">
        {getWagashiPetalAngles().map((angle, index) => <span
          key={angle}
          className={`wagashi-slot ${state.pressStrokes.some((stroke) => stroke.slot === index) ? "is-done" : ""}`}
        >{index + 1}</span>)}
      </div>
      <div className="craft-button-row">
        <button
          type="button"
          className="craft-primary-button"
          disabled={state.pressStrokes.length < WAGASHI_PRESS_TARGET}
          onClick={() => { setStep("gold"); setNotice(null); playUiClick(); }}
        >花瓣壓好了，點金箔 →</button>
        <button
          type="button"
          className="craft-secondary-button"
          disabled={state.pressStrokes.length === 0}
          onClick={() => { setState((value) => (value ? { ...value, pressStrokes: [] } : value)); playUiClick(); }}
        >重壓花紋</button>
      </div>
      {notice && <p className="craft-notice" role="status">{notice}</p>}
    </div>}

    {step === "gold" && season && state && <div className="craft-step-panel">
      <p className="craft-step-copy">
        用竹鑷子夾起金箔，點擊或拖曳放到喜歡的位置（{state.goldPlacements.length} / {WAGASHI_GOLD_TARGET} 片）。
        <span className="craft-ja">金箔を飾ります。</span>
      </p>
      <div className="craft-stage">
        {glStatus === "checking"
          ? <StagePlaceholder label="3D 和菓子台準備中…" />
          : use3d
            ? <WagashiStage3D
              season={season}
              step="gold"
              kneadProgress={kneadProgress}
              kneadAngle={kneadAngle}
              pressStrokes={pressStrokes}
              pressPreview={null}
              goldPlacements={goldPlacements}
              turntableDeg={turntableDeg}
              interactive
              hint="タップで金箔を飾る"
              onPointerDown={handleGoldDown}
              onPointerMove={handleGoldMove}
              onPointerUp={handleGoldUp}
              onCanvasError={() => setCanvasFailed(true)}
            />
            : <WagashiCanvas
              season={season}
              state={state}
              mode="gold"
              handlers={{
                onPointerDown: handleGoldDown,
                onPointerMove: handleGoldMove,
                onPointerUp: handleGoldUp,
                onPointerCancel: handleGoldUp,
              }}
            />}
        <CraftBurstLayer bursts={bursts} />
      </div>
      <p className="craft-note">金箔越靠近菓子中心越亮；拖曳可連續撒上多片。</p>
    </div>}

    {step === "done" && season && state && <div className="craft-step-panel">
      <p className="craft-step-copy">
        {season.nameZh}練切完成！「<span className="craft-ja font-jp" lang="ja">{season.vocabulary.ja}</span>」（<span className="font-jp" lang="ja">{season.vocabulary.reading}</span>）就是這款菓子的季節主題。
      </p>
      <div className="craft-stage">
        {glStatus === "checking"
          ? <StagePlaceholder label="3D 和菓子台準備中…" />
          : use3d
            ? <WagashiStage3D
              season={season}
              step="done"
              kneadProgress={kneadProgress}
              kneadAngle={kneadAngle}
              pressStrokes={pressStrokes}
              pressPreview={null}
              goldPlacements={goldPlacements}
              turntableDeg={turntableDeg}
              interactive={false}
              hint="ドラッグで 360° 鑑賞"
              onCanvasError={() => setCanvasFailed(true)}
            />
            : <WagashiCanvas season={season} state={state} mode="done" />}
        <CraftBurstLayer bursts={bursts} />
      </div>
      <p className="craft-note">拖曳可 360° 旋轉、滾輪或雙指縮放，從斜角欣賞花瓣的立體陰影與金箔光澤。</p>
      <ul className="craft-word-list">
        {craft.vocabulary.map((word) => <li key={word.ja}>
          <strong lang="ja" className="font-jp">{word.ja}</strong><small lang="ja" className="font-jp">{word.reading}</small><span>{word.zh}</span>
        </li>)}
      </ul>
      <button type="button" className="craft-primary-button" onClick={() => { playUiClick(); onFinished(); }}>
        🌸 完成並領取獎勵
      </button>
    </div>}

    {(glStatus === "unsupported" || canvasFailed) && <p className="craft-note">WebGL 無法初始化，已切換為 2D 和菓子台；完成流程與獎勵不受影響。</p>}
  </div>;
}

interface CanvasHandlers {
  onPointerDown?: (event: ReactPointerEvent<SVGSVGElement>) => void;
  onPointerMove?: (event: ReactPointerEvent<SVGSVGElement>) => void;
  onPointerUp?: (event: ReactPointerEvent<SVGSVGElement>) => void;
  onPointerCancel?: (event: ReactPointerEvent<SVGSVGElement>) => void;
}

interface WagashiCanvasProps {
  season: WagashiSeason;
  state: WagashiState;
  mode: "shape" | "press" | "gold" | "done";
  doughPath?: string;
  kneadPoint?: Point | null;
  pressPreview?: { angle: number; length: number } | null;
  pressPoint?: Point | null;
  handlers?: CanvasHandlers;
}

function WagashiCanvas({ season, state, mode, doughPath, kneadPoint, pressPreview, pressPoint, handlers }: WagashiCanvasProps) {
  const interactive = mode !== "done";
  const showPetals = mode !== "shape";
  const remainingSlots = getWagashiPetalAngles().filter((_, index) => (
    !state.pressStrokes.some((stroke) => stroke.slot === index)
  ));

  return <svg
    viewBox={`0 0 ${WAGASHI_VIEW.w} ${WAGASHI_VIEW.h}`}
    className={`wagashi-svg touch-none ${interactive ? "is-interactive" : ""}`}
    role="application"
    aria-label={`${season.nameZh}練切${mode === "shape" ? "塑形" : mode === "press" ? "壓紋" : mode === "gold" ? "點金箔" : "完成"}畫布`}
    {...handlers}
  >
    <defs>
      <radialGradient id="wagashi-skin" cx="40%" cy="34%" r="70%">
        <stop offset="0%" stopColor={mixHex(season.petalColor, season.accentColor, 0.55)} stopOpacity="0.8" />
        <stop offset="44%" stopColor={season.petalColor} stopOpacity="0.86" />
        <stop offset="78%" stopColor="#fffaf2" stopOpacity="0.92" />
        <stop offset="100%" stopColor="#ffffff" stopOpacity="0.98" />
      </radialGradient>
      <radialGradient id="wagashi-filling" cx="50%" cy="50%" r="58%">
        <stop offset="0%" stopColor={mixHex(season.accentColor, "#6d2f1f", 0.5)} stopOpacity="0.62" />
        <stop offset="52%" stopColor={season.accentColor} stopOpacity="0.34" />
        <stop offset="100%" stopColor={season.petalColor} stopOpacity="0" />
      </radialGradient>
      <linearGradient id="wagashi-groove" x1="0" y1="0" x2="0.9" y2="1">
        <stop offset="0%" stopColor="#fff3e6" stopOpacity="0.9" />
        <stop offset="46%" stopColor={mixHex(season.accentColor, "#ffffff", 0.28)} stopOpacity="0.5" />
        <stop offset="100%" stopColor={mixHex(season.accentColor, "#4a1f10", 0.38)} stopOpacity="0.58" />
      </linearGradient>
      <linearGradient id="wagashi-bamboo" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#f3dda6" />
        <stop offset="50%" stopColor="#d9b26a" />
        <stop offset="100%" stopColor="#a97b3f" />
      </linearGradient>
      <radialGradient id="wagashi-highlight" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.72" />
        <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="wagashi-gold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fff0b8" />
        <stop offset="45%" stopColor="#e3c257" />
        <stop offset="100%" stopColor="#a87f22" />
      </linearGradient>
      <linearGradient id="wagashi-wood" x1="0" y1="0" x2="0.8" y2="1">
        <stop offset="0%" stopColor="#d8b183" />
        <stop offset="55%" stopColor="#b8854f" />
        <stop offset="100%" stopColor="#93633a" />
      </linearGradient>
      <radialGradient id="wagashi-wood-inner" cx="46%" cy="42%" r="60%">
        <stop offset="0%" stopColor="#e6c69c" />
        <stop offset="100%" stopColor="#bd8b58" />
      </radialGradient>
      <filter id="wagashi-soft-shadow" x="-30%" y="-30%" width="160%" height="160%">
        <feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#6b4a2c" floodOpacity="0.35" />
      </filter>
      <filter id="wagashi-plate-shadow" x="-30%" y="-30%" width="160%" height="160%">
        <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#2f1c0c" floodOpacity="0.35" />
      </filter>
    </defs>

    {mode === "done" && <g>
      <ellipse cx="100" cy="112" rx="88" ry="60" fill="#2f1c0c" opacity="0.22" />
      <ellipse cx="100" cy="104" rx="88" ry="58" fill="url(#wagashi-wood)" filter="url(#wagashi-plate-shadow)" />
      <ellipse cx="100" cy="102" rx="74" ry="47" fill="url(#wagashi-wood-inner)" />
      <ellipse cx="100" cy="102" rx="74" ry="47" fill="none" stroke="#8a5c31" strokeWidth="1" opacity="0.5" />
    </g>}

    <ellipse cx="100" cy={mode === "done" ? 104 : 112} rx="52" ry="13" fill="#5b3a1e" opacity="0.16" />

    {mode === "shape"
      ? <g>
        <path d={doughPath ?? buildWagashiDoughPath(season.id, 0)} fill="url(#wagashi-filling)" opacity="0.7" />
        <path
          d={doughPath ?? buildWagashiDoughPath(season.id, 0)}
          fill="url(#wagashi-skin)"
          stroke="#ecd9bf"
          strokeWidth="1.4"
          filter="url(#wagashi-soft-shadow)"
        />
      </g>
      : <g>
        <circle cx="100" cy="100" r="44" fill="url(#wagashi-filling)" opacity={mode === "done" ? 0.85 : 0.7} />
        <circle cx="100" cy="100" r="56" fill="url(#wagashi-skin)" stroke="#f1e3cd" strokeWidth="1.4" filter="url(#wagashi-soft-shadow)" />
      </g>}

    <ellipse cx="82" cy="80" rx="24" ry="15" fill="url(#wagashi-highlight)" opacity={mode === "shape" ? 0.5 : 0.62} />
    <ellipse cx="118" cy="120" rx="20" ry="10" fill="#7a4a2a" opacity="0.08" />

    {mode === "shape" && <g pointerEvents="none">
      <circle
        cx="100"
        cy="100"
        r="70"
        fill="none"
        stroke={season.accentColor}
        strokeWidth="2"
        strokeDasharray="6 9"
        opacity="0.3"
        transform={`rotate(${((state.kneadAngle * 180) / Math.PI) % 360} 100 100)`}
      />
      {kneadPoint && <g>
        <circle cx={kneadPoint.x} cy={kneadPoint.y} r="11" fill="#ffffff" opacity="0.35" />
        <circle cx={kneadPoint.x} cy={kneadPoint.y} r="5.5" fill={season.accentColor} opacity="0.8" />
      </g>}
    </g>}

    {showPetals && <g>
      {state.pressStrokes.map((stroke, index) => {
        const d = petalPath(stroke.angle, stroke.length);
        const crease = groovePath(stroke.angle, stroke.length);
        return <g key={`groove-${index}`}>
          <path d={d} fill="#5a2d17" opacity="0.2" transform="translate(1.8 2.6)" />
          <path d={d} fill="url(#wagashi-groove)" opacity="0.72" />
          <path d={crease} fill="none" stroke="#6d3b22" strokeWidth="2.2" strokeLinecap="round" opacity="0.42" />
          <path d={crease} fill="none" stroke="#fff8ef" strokeWidth="1.1" strokeLinecap="round" opacity="0.6" transform="translate(1.2 -1.2)" />
        </g>;
      })}
    </g>}

    {mode === "press" && <g pointerEvents="none">
      {remainingSlots.map((angle) => {
        const radians = (angle * Math.PI) / 180;
        return <line
          key={`guide-${angle}`}
          x1={100 + Math.cos(radians) * 12}
          y1={100 + Math.sin(radians) * 12}
          x2={100 + Math.cos(radians) * 48}
          y2={100 + Math.sin(radians) * 48}
          stroke={season.accentColor}
          strokeWidth="1.4"
          strokeDasharray="3 5"
          opacity="0.35"
        />;
      })}
      {pressPreview && <g>
        <path d={petalPath(pressPreview.angle, pressPreview.length)} fill="url(#wagashi-groove)" opacity="0.4" />
        <path d={groovePath(pressPreview.angle, pressPreview.length)} fill="none" stroke="#6d3b22" strokeWidth="5" strokeLinecap="round" opacity="0.28" />
        <path d={groovePath(pressPreview.angle, pressPreview.length)} fill="none" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" opacity="0.5" />
      </g>}
      {pressPoint && <PressTool point={pressPoint} angle={pressPreview?.angle ?? 0} />}
    </g>}

    {(mode === "gold" || mode === "done") && <g>
      {state.goldPlacements.map((flake, index) => <g
        key={`gold-${index}`}
        transform={`translate(${flake.x} ${flake.y}) rotate(${(index * 37) % 90 - 45})`}
      >
        <rect x="-5" y="-5" width="10" height="10" rx="1" fill="url(#wagashi-gold)" stroke="#b8912f" strokeWidth="0.5" />
        <path d="M -3 -3 L 3 -1 L 1 3 L -2 2 Z" fill="#fff6cf" opacity="0.75" />
      </g>)}
    </g>}

    {mode === "gold" && <g pointerEvents="none">
      {season.goldFlakes.map((flake, index) => {
        if (index < state.goldPlacements.length) return null;
        return <circle
          key={`gold-hint-${index}`}
          cx={flake.x}
          cy={flake.y}
          r="8"
          fill="#ffffff66"
          stroke={season.accentColor}
          strokeWidth="1.2"
          strokeDasharray="2 3"
          opacity="0.75"
        />;
      })}
    </g>}

    {mode === "done" && <g pointerEvents="none">
      <path d="M 132 70 l 3 8 l 8 3 l -8 3 l -3 8 l -3 -8 l -8 -3 l 8 -3 z" fill="#fff3c2" opacity="0.85" />
      <path d="M 66 118 l 2 5 l 5 2 l -5 2 l -2 5 l -2 -5 l -5 -2 l 5 -2 z" fill="#fff3c2" opacity="0.7" />
    </g>}
  </svg>;
}

function PressTool({ point, angle }: { point: Point; angle: number }) {
  return <g
    transform={`translate(${point.x.toFixed(2)} ${point.y.toFixed(2)}) rotate(${angle.toFixed(1)})`}
    className="wagashi-press-tool"
    pointerEvents="none"
  >
    <path d="M 0 0 L 12 -7 L 52 -5 L 52 5 L 12 7 Z" fill="url(#wagashi-bamboo)" stroke="#8a6532" strokeWidth="1" />
    <path d="M 0 0 L 12 -7 L 12 7 Z" fill="#f6e6bd" opacity="0.9" />
    <path d="M 15 -3 L 48 -3" stroke="#fff8e8" strokeWidth="1.2" opacity="0.6" />
    <path d="M 15 3 L 48 3" stroke="#8a6532" strokeWidth="0.8" opacity="0.4" />
    <circle cx="0" cy="0" r="2.4" fill="#6d4a24" />
  </g>;
}

/**
 * 3D 和菓子作業台的組裝：資源清理、鏡頭轉場、燈光、麵團變形與四季細節。
 */

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type {
  WagashiPoint,
  WagashiPressStroke,
  WagashiSeason,
  WagashiSeasonId,
} from "@/features/culture/crafts/wagashiSculpt";
import { WAGASHI_PRESS_TARGET } from "@/features/culture/crafts/wagashiSculpt";
import { clamp, mixHex } from "../../craftMath";
import type { WagashiStep } from "../wagashiGameData";
import {
  CAMERA_TARGET,
  CLOSE_CAMERA,
  DOUGH_CENTER_Y,
  DOUGH_FLATTEN,
  DOUGH_HEIGHT_SEGMENTS,
  DOUGH_RADIUS,
  DOUGH_WIDTH_SEGMENTS,
  DONE_CAMERA,
  SUMMER_THREAD_COUNT,
  WORK_CAMERA,
  WORLD_UP,
  buildCarvedStrokes,
  buildGuideGeometry,
  doughRadiusFactor,
  doughSurfaceY,
  hexToRgb,
  samplePolyline,
  seasonSeed,
  seasonSurfacePoint,
  seasonTargetStrokes,
  seasonTopDip,
  seasonTopScale,
  seasonYScale,
  seasonZStretch,
  smoothstep,
  type SurfaceStroke,
} from "../wagashiSceneGeometry";

export function SceneDisposer() {
  const { gl, scene } = useThree();
  useEffect(() => () => {
    const textures = new Set<THREE.Texture>();
    const disposeMaterial = (material: THREE.Material) => {
      Object.values(material as unknown as Record<string, unknown>).forEach((value) => {
        if (value instanceof THREE.Texture) textures.add(value);
      });
      material.dispose();
    };
    scene.traverse((object) => {
      const mesh = object as THREE.Mesh;
      mesh.geometry?.dispose();
      const material = mesh.material;
      if (Array.isArray(material)) material.forEach(disposeMaterial);
      else if (material) disposeMaterial(material);
    });
    textures.forEach((texture) => texture.dispose());
    try {
      gl.dispose();
      gl.forceContextLoss();
    } catch {
      // canvas 已移除時部分瀏覽器會拒絕 context loss，忽略即可。
    }
  }, [gl, scene]);
  return null;
}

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
  strokes,
  centralDimple,
}: {
  season: WagashiSeason;
  progress: number;
  seed: number;
  strokes: SurfaceStroke[];
  centralDimple: number;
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
      const nx = base[index] / length;
      const ny = base[index + 1] / length;
      const nz = base[index + 2] / length;
      let color: string;
      if (season.id === "autumn") {
        // 秋楓雙層暈染：中心金黃 → 中段橙 → 葉尖楓紅。
        const radial = Math.hypot(nx, nz);
        const tip = Math.max(0, Math.cos(5 * Math.atan2(nz, nx))) * smoothstep(0.2, 0.95, radial);
        const t = clamp(smoothstep(0.08, 0.95, radial) * 0.8 + tip * 0.25, 0, 1);
        const warm = mixHex("#f8d98a", "#d96a2f", smoothstep(0.15, 0.8, t));
        color = mixHex(warm, "#a92f1c", smoothstep(0.62, 1, t));
      } else {
        const t = clamp((ny + 0.3) / 1.3, 0, 1);
        const gradient = mixHex(season.accentColor, season.petalColor, t);
        color = mixHex(gradient, "#ffffff", Math.max(0, t - 0.45) * 0.55);
      }
      const [red, green, blue] = hexToRgb(color);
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
      const factor = doughRadiusFactor(nx, ny, nz, progress, seed, season.id, strokes, centralDimple);
      const radial = Math.sqrt(Math.max(0, 1 - ny * ny));
      positions[index] = nx * factor * DOUGH_RADIUS;
      positions[index + 1] = ny * factor * DOUGH_RADIUS * DOUGH_FLATTEN
        * seasonYScale(season.id, ny) * seasonTopDip(season.id, ny, radial);
      positions[index + 2] = nz * factor * DOUGH_RADIUS * seasonZStretch(season.id);
    }
    attribute.needsUpdate = true;
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
  }, [base, centralDimple, geometry, progress, season.id, seed, strokes]);

  return <mesh geometry={geometry} position={[0, DOUGH_CENTER_Y, 0]}>
    {season.id === "summer"
      ? <meshPhysicalMaterial
        vertexColors
        transmission={0.8}
        opacity={0.85}
        transparent
        roughness={0.15}
        ior={1.38}
        thickness={0.6}
      />
      : <meshStandardMaterial
        vertexColors
        roughness={season.id === "winter" ? 0.65 : season.id === "spring" ? 0.75 : 0.72}
        metalness={0.02}
      />}
  </mesh>;
}

/** 夏花火：果凍內懸浮金線＋隨壓紋進度亮起的表面金絲。 */
function SummerDetails({ pressProgress }: { pressProgress: number }) {
  const innerArcs = useMemo(() => Array.from({ length: SUMMER_THREAD_COUNT }, (_, index) => {
    const angle = (index / SUMMER_THREAD_COUNT) * Math.PI * 2;
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(angle) * 0.14, DOUGH_CENTER_Y - 0.02, Math.sin(angle) * 0.14),
      new THREE.Vector3(Math.cos(angle + 0.5) * 0.38, DOUGH_CENTER_Y + 0.2, Math.sin(angle + 0.5) * 0.38),
      new THREE.Vector3(Math.cos(angle + 0.2) * 0.58, DOUGH_CENTER_Y + 0.34, Math.sin(angle + 0.2) * 0.58),
    ]);
  }), []);
  const surfaceThreads = useMemo(() => seasonTargetStrokes("summer").map((stroke) => {
    const points = Array.from({ length: 9 }, (_, step) => {
      const { point } = samplePolyline(stroke.points, step / 8);
      const [x, y, z] = seasonSurfacePoint("summer", point[0], point[1]);
      return new THREE.Vector3(x, y + 0.008, z);
    });
    return new THREE.CatmullRomCurve3(points);
  }), []);
  const revealed = pressProgress * SUMMER_THREAD_COUNT;

  return <group>
    {innerArcs.map((curve, index) => <mesh key={`summer-inner-${index}`}>
      <tubeGeometry args={[curve, 20, 0.008, 4, false]} />
      <meshBasicMaterial color="#f3d27a" toneMapped={false} />
    </mesh>)}
    {surfaceThreads.map((curve, index) => {
      const reveal = clamp(revealed - index, 0, 1);
      if (reveal <= 0.02) return null;
      return <mesh key={`summer-thread-${index}`}>
        <tubeGeometry args={[curve, 16, 0.007, 4, false]} />
        <meshBasicMaterial color="#ffe6a3" transparent opacity={0.9 * reveal} toneMapped={false} depthWrite={false} />
      </mesh>;
    })}
  </group>;
}

/** 冬雪兔：後上方兩片紅粉耳朵＋前方兩顆紅豆眼睛。 */
function WinterDetails() {
  const ears = useMemo(() => [-1, 1].map((side) => {
    const x = side * 0.27;
    const z = -0.42;
    return { side, x, z, y: doughSurfaceY(x, z, "winter") + 0.17 };
  }), []);
  const eyes = useMemo(() => [-1, 1].map((side) => {
    const x = side * 0.16;
    const z = 0.5;
    return { side, x, z, y: doughSurfaceY(x, z, "winter") + 0.015 };
  }), []);

  return <group>
    {ears.map(({ side, x, y, z }) => <mesh
      key={`snow-ear-${side}`}
      position={[x, y, z]}
      rotation={[-0.3, 0, side * 0.32]}
      scale={[1, 2.6, 0.5]}
    >
      <sphereGeometry args={[0.1, 16, 12]} />
      <meshStandardMaterial color="#e8a3b2" roughness={0.55} />
    </mesh>)}
    {eyes.map(({ side, x, y, z }) => <mesh key={`snow-eye-${side}`} position={[x, y, z]}>
      <sphereGeometry args={[0.045, 12, 10]} />
      <meshStandardMaterial color="#5a1f24" roughness={0.35} />
    </mesh>)}
  </group>;
}

function SeasonDetails({ seasonId, pressProgress }: { seasonId: WagashiSeasonId; pressProgress: number }) {
  if (seasonId === "summer") return <SummerDetails pressProgress={pressProgress} />;
  if (seasonId === "winter") return <WinterDetails />;
  return null;
}

function BambooPress({
  angle,
  length,
  seasonId,
  turnRad,
}: {
  angle: number;
  length: number;
  seasonId: WagashiSeasonId;
  turnRad: number;
}) {
  const radians = (angle * Math.PI) / 180;
  const radius = 0.1 + clamp(length, 0, 1) * 0.84;
  const x = Math.cos(radians) * radius * DOUGH_RADIUS;
  const z = Math.sin(radians) * radius * DOUGH_RADIUS;
  const y = doughSurfaceY(x, z, seasonId, turnRad) + 0.012;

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

/** 未壓出第一道紋路前的示範動畫：季節專屬虛線＋半透明三角棒沿目標線滑動。 */
function GhostPressTutorial({ active, seasonId }: { active: boolean; seasonId: WagashiSeasonId }) {
  const group = useRef<THREE.Group>(null);
  const fade = useRef(0);
  const guideGeometry = useMemo(() => buildGuideGeometry(seasonId), [seasonId]);
  const firstTarget = useMemo(() => seasonTargetStrokes(seasonId)[0], [seasonId]);

  useFrame(({ clock }, delta) => {
    const root = group.current;
    if (!root) return;
    fade.current = THREE.MathUtils.damp(fade.current, active ? 1 : 0, 9, delta);
    root.visible = fade.current > 0.02;
    if (!root.visible) return;

    const progress = Math.min(1, (clock.elapsedTime % 2.6) / 1.9);
    const { point, tangent } = samplePolyline(firstTarget.points, 0.08 + progress * 0.9);
    const angle = Math.atan2(tangent[1], tangent[0]);
    const [x, y, z] = seasonSurfacePoint(seasonId, point[0], point[1]);
    const tool = root.getObjectByName("ghost-tool");
    if (tool) {
      tool.position.set(x, y + 0.03, z);
      tool.rotation.set(0, -angle, 0.2);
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
      position={seasonSurfacePoint(seasonId, 0, 0)}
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

function GoldFlakes({
  placements,
  seasonId,
  turnRad,
}: {
  placements: WagashiPoint[];
  seasonId: WagashiSeasonId;
  turnRad: number;
}) {
  const zStretch = seasonZStretch(seasonId);
  const topScale = seasonTopScale(seasonId);
  return <group>
    {placements.map((point, index) => {
      const x = ((point.x - 100) / 56) * DOUGH_RADIUS * 0.9;
      const z = ((point.y - 100) / 56) * DOUGH_RADIUS * 0.9;
      const y = doughSurfaceY(x, z, seasonId, turnRad) + 0.012;
      const normal = new THREE.Vector3(
        x / (DOUGH_RADIUS * DOUGH_RADIUS),
        (y - DOUGH_CENTER_Y) / ((DOUGH_RADIUS * DOUGH_FLATTEN * topScale) ** 2),
        z / ((DOUGH_RADIUS * zStretch) ** 2),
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

export interface WagashiSceneProps {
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

export function WagashiScene({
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
  const doughProgress = step === "season" ? 1 : kneadProgress;
  const pressProgress = Math.min(1, pressStrokes.length / WAGASHI_PRESS_TARGET);
  const carvedStrokes = useMemo(
    () => buildCarvedStrokes(season.id, pressStrokes, pressPreview, pressProgress),
    [pressPreview, pressProgress, pressStrokes, season.id],
  );
  const centralDimple = season.id === "spring" && (step === "press" || step === "gold" || step === "done")
    ? 0.25 + 0.75 * pressProgress
    : 0;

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
      <NerikiriDough
        season={season}
        progress={doughProgress}
        seed={seed}
        strokes={carvedStrokes}
        centralDimple={centralDimple}
      />
      <SeasonDetails seasonId={season.id} pressProgress={pressProgress} />
      {step === "press" && <GhostPressTutorial active={tutorialActive} seasonId={season.id} />}
    </group>
    {step === "press" && pressPreview && <BambooPress
      angle={pressPreview.angle - turntableDeg}
      length={pressPreview.length}
      seasonId={season.id}
      turnRad={turnRad}
    />}
    <GoldFlakes placements={goldPlacements} seasonId={season.id} turnRad={turnRad} />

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

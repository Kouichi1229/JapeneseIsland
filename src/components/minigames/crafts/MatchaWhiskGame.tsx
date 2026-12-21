"use client";

import {
  Component,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { PointerEvent as ReactPointerEvent, ReactNode } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { CraftDefinition } from "@/features/culture/types";
import {
  MATCHA_WHISK_TARGET_STROKES,
  createWhiskMotion,
  resetWhiskMotion,
  sampleWhiskMotion,
  whiskMotionIntensity,
  whiskMotionProgress,
} from "@/features/culture/crafts/matchaWhisk";
import { playBeatHit, playDangoChime, playIslandTap, playKarutaVictory, playUiClick } from "@/utils/soundEffects";
import { canvasDpr, canvasGl } from "@/utils/canvasQuality";
import { SceneResourceCleanup, guardWebGLContext } from "@/utils/threeResources";
import { usePageHidden } from "@/hooks/usePageVisibility";
import { useMobileAutoCenter } from "@/hooks/useMobileAutoCenter";
import { CraftBurstLayer, useCraftFeedback } from "./craftFeedback";
import { clamp, mixHex, svgPoint, toPercent, type CraftPoint as Point } from "./craftMath";

type MatchaStep = "powder" | "water" | "whisk" | "done";
type GlStatus = "checking" | "ok" | "unsupported";

const BOWL_VIEW = { w: 200, h: 200 };
const POWDER_TARGET = 9;
const WATER_POUR_MS = 1500;

const STEPS: { id: MatchaStep; label: string }[] = [
  { id: "powder", label: "① 篩抹茶粉" },
  { id: "water", label: "② 注熱水" },
  { id: "whisk", label: "③ 刷茶" },
  { id: "done", label: "④ 完成" },
];

interface FoamBubble {
  x: number;
  y: number;
  r: number;
  order: number;
}

function buildFoamBubbles(): FoamBubble[] {
  let seed = 20240517;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  return Array.from({ length: 58 }, () => {
    const angle = random() * Math.PI * 2;
    const radius = Math.sqrt(random()) * 68;
    return {
      x: 100 + Math.cos(angle) * radius,
      y: 100 + Math.sin(angle) * radius,
      r: 2.2 + random() * 4.6,
      order: random(),
    };
  }).sort((a, b) => a.order - b.order);
}

const FOAM_BUBBLES = buildFoamBubbles();

function buildFineFoamBubbles(): FoamBubble[] {
  let seed = 778899;
  const random = () => {
    seed = (seed * 1103515245 + 12345) >>> 0;
    return seed / 4294967296;
  };
  return Array.from({ length: 86 }, () => {
    const angle = random() * Math.PI * 2;
    const radius = Math.sqrt(random()) * 72;
    return {
      x: 100 + Math.cos(angle) * radius,
      y: 100 + Math.sin(angle) * radius,
      r: 1.1 + random() * 2.3,
      order: random(),
    };
  }).sort((a, b) => a.order - b.order);
}

const FINE_FOAM_BUBBLES = buildFineFoamBubbles();

/* ------------------------------------------------------------------ */
/* 3D 料理台：45° 斜角特寫、樂燒黑茶碗、竹茶筅、篩粉／注水／刷茶互動 */
/* ------------------------------------------------------------------ */

const BOWL_BASE_Y = 0.06;
const TEA_BOTTOM_LOCAL = 0.1;
const TEA_TOP_LOCAL = 0.44;
const BOWL_RIM_LOCAL = 0.66;
const TEA_BOTTOM_Y = BOWL_BASE_Y + TEA_BOTTOM_LOCAL;
const TEA_TOP_Y = BOWL_BASE_Y + TEA_TOP_LOCAL;

const BOWL_PROFILE = [
  new THREE.Vector2(0, 0),
  new THREE.Vector2(0.28, 0),
  new THREE.Vector2(0.35, 0.04),
  new THREE.Vector2(0.52, 0.12),
  new THREE.Vector2(0.66, 0.28),
  new THREE.Vector2(0.74, 0.46),
  new THREE.Vector2(0.76, 0.6),
  new THREE.Vector2(0.72, BOWL_RIM_LOCAL),
  new THREE.Vector2(0.66, 0.64),
  new THREE.Vector2(0.62, 0.48),
  new THREE.Vector2(0.5, 0.28),
  new THREE.Vector2(0.36, 0.14),
  new THREE.Vector2(0.22, 0.1),
  new THREE.Vector2(0, 0.08),
];

function makeRandom(initial: number) {
  let seed = initial >>> 0;
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

const FOAM_BUBBLE_COUNT = 64;
const FOAM_BUBBLE_SEEDS = (() => {
  const random = makeRandom(424242);
  return Array.from({ length: FOAM_BUBBLE_COUNT }, () => {
    const angle = random() * Math.PI * 2;
    const distance = Math.sqrt(random());
    return {
      x: Math.cos(angle) * distance,
      z: Math.sin(angle) * distance,
      size: 0.01 + random() * 0.02,
    };
  });
})();

const POWDER_PARTICLE_COUNT = 84;
const POWDER_PARTICLES = (() => {
  const random = makeRandom(112233);
  return Array.from({ length: POWDER_PARTICLE_COUNT }, () => ({
    x: (random() - 0.5) * 0.52,
    z: (random() - 0.5) * 0.52,
    speed: 0.8 + random() * 0.9,
    phase: random() * 1.15,
    drift: 0.018 + random() * 0.04,
  }));
})();

const STEAM_PARTICLE_COUNT = 38;
const STEAM_PARTICLES = (() => {
  const random = makeRandom(556677);
  return Array.from({ length: STEAM_PARTICLE_COUNT }, () => ({
    x: (random() - 0.5) * 0.7,
    z: (random() - 0.5) * 0.7,
    speed: 0.35 + random() * 0.55,
    phase: random() * 0.8,
    drift: 0.03 + random() * 0.05,
  }));
})();

function teaMetrics(waterLevel: number, progress: number) {
  const teaY = TEA_BOTTOM_Y + waterLevel * (TEA_TOP_Y - TEA_BOTTOM_Y);
  const teaRadius = 0.22 + waterLevel * 0.4;
  const teaHeight = Math.max(0.01, teaY - TEA_BOTTOM_Y);
  const foamHeight = 0.015 + progress * 0.14;
  const foamRadius = (0.16 + progress * 0.46) * (0.7 + waterLevel * 0.3);
  return { teaY, teaRadius, teaHeight, foamHeight, foamRadius, surfaceY: teaY + foamHeight };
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
    x: clamp(((event.clientX - rect.left) / Math.max(1, rect.width)) * BOWL_VIEW.w, 0, BOWL_VIEW.w),
    y: clamp(((event.clientY - rect.top) / Math.max(1, rect.height)) * BOWL_VIEW.h, 0, BOWL_VIEW.h),
  };
}

function SceneDisposer() {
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
      // 某些瀏覽器在 canvas 已移除後會拒絕 context loss，忽略即可。
    }
  }, [gl, scene]);
  return null;
}

function CameraRig({ completed }: { completed: boolean }) {
  const { camera } = useThree();
  useEffect(() => {
    if (completed) camera.position.set(2.25, 2.05, 2.75);
    else camera.position.set(3.4, 3.0, 3.8);
    camera.lookAt(0, 0.35, 0);
  }, [camera, completed]);
  return null;
}

function MatchaTable() {
  return <group>
    <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[1.55, 24]} />
      <meshBasicMaterial color="#2b1c10" transparent opacity={0.14} depthWrite={false} />
    </mesh>

    <mesh position={[0, -0.1, 0]}>
      <boxGeometry args={[5.0, 0.2, 3.6]} />
      <meshStandardMaterial color="#8b5a34" roughness={0.74} />
    </mesh>

    {[-1.68, -0.56, 0.56, 1.68].map((z) => <mesh key={`plank-${z}`} position={[0, 0.003, z]}>
      <boxGeometry args={[4.9, 0.02, 0.025]} />
      <meshStandardMaterial color="#6f4528" roughness={0.8} />
    </mesh>)}

    {[[-2.25, -1.55], [2.25, -1.55], [-2.25, 1.55], [2.25, 1.55]].map(([x, z]) => <mesh key={`leg-${x}-${z}`} position={[x, -0.7, z]}>
      <boxGeometry args={[0.2, 1.2, 0.2]} />
      <meshStandardMaterial color="#5d3a22" roughness={0.85} />
    </mesh>)}

    <mesh position={[0, 0.02, 0]}>
      <cylinderGeometry args={[1.04, 1.04, 0.06, 24]} />
      <meshStandardMaterial color="#5a3a22" roughness={0.62} />
    </mesh>
    <mesh position={[0, 0.052, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.98, 24]} />
      <meshStandardMaterial color="#7a4d2c" roughness={0.68} />
    </mesh>
  </group>;
}

function FoamBubbles({ progress, radius, y }: { progress: number; radius: number; y: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const visibleCount = Math.floor(progress * FOAM_BUBBLE_COUNT);
    FOAM_BUBBLE_SEEDS.forEach((seed, index) => {
      const active = index < visibleCount;
      dummy.position.set(seed.x * radius, y + seed.size * 0.55, seed.z * radius);
      dummy.scale.setScalar(active ? seed.size : 0);
      dummy.rotation.set(seed.x * 2, seed.z * 3, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [dummy, progress, radius, y]);

  return <instancedMesh
    ref={ref}
    args={[undefined, undefined, FOAM_BUBBLE_COUNT]}
    visible={progress > 0.01}
    frustumCulled={false}
  >
    <sphereGeometry args={[1, 6, 4]} />
    <meshStandardMaterial color="#d8efae" roughness={0.5} transparent opacity={0.92} />
  </instancedMesh>;
}

function RakuBowl({ waterLevel, progress, step }: { waterLevel: number; progress: number; step: MatchaStep }) {
  const metrics = teaMetrics(waterLevel, progress);
  const teaLocalY = metrics.teaY - BOWL_BASE_Y;
  const teaHeight = Math.max(0.01, teaLocalY - TEA_BOTTOM_LOCAL);

  return <group position={[0, BOWL_BASE_Y, 0]}>
    <mesh>
      <latheGeometry args={[BOWL_PROFILE, 18]} />
      <meshStandardMaterial color="#1b1b19" roughness={0.38} metalness={0.14} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0, BOWL_RIM_LOCAL, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.735, 0.018, 6, 24]} />
      <meshStandardMaterial color="#6d3b2c" roughness={0.42} metalness={0.18} />
    </mesh>
    <mesh position={[0, 0.02, 0]}>
      <cylinderGeometry args={[0.3, 0.34, 0.04, 16]} />
      <meshStandardMaterial color="#141412" roughness={0.5} />
    </mesh>

    <mesh position={[0, TEA_BOTTOM_LOCAL + teaHeight / 2, 0]} visible={waterLevel > 0.01}>
      <cylinderGeometry args={[metrics.teaRadius, metrics.teaRadius * 0.72, teaHeight, 24]} />
      <meshStandardMaterial color="#3f6b2a" roughness={0.32} metalness={0.03} />
    </mesh>
    <mesh position={[0, teaLocalY, 0]} rotation={[-Math.PI / 2, 0, 0]} visible={waterLevel > 0.01}>
      <circleGeometry args={[metrics.teaRadius, 24]} />
      <meshStandardMaterial color={mixHex("#4a7a2e", "#a9d878", progress)} roughness={0.28} metalness={0.04} />
    </mesh>

    <group position={[0, teaLocalY, 0]} visible={step === "whisk" || step === "done"}>
      <mesh position={[0, metrics.foamHeight / 2, 0]}>
        <cylinderGeometry args={[metrics.foamRadius, metrics.foamRadius * 0.96, metrics.foamHeight, 24]} />
        <meshStandardMaterial color="#a9d878" roughness={0.86} />
      </mesh>
      <mesh position={[0, metrics.foamHeight + 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[metrics.foamRadius, 24]} />
        <meshStandardMaterial color="#c7e69a" roughness={0.9} />
      </mesh>
      <FoamBubbles progress={progress} radius={metrics.foamRadius} y={metrics.foamHeight} />
    </group>
  </group>;
}

function TeaRipples({ active, intensity, y, radius }: { active: boolean; intensity: number; y: number; radius: number }) {
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    group.current.children.forEach((child, index) => {
      const mesh = child as THREE.Mesh;
      const phase = (clock.elapsedTime * 1.7 + index * 0.31) % 1;
      mesh.scale.setScalar(0.45 + phase * 0.85);
      const material = mesh.material as THREE.MeshBasicMaterial;
      material.opacity = active ? (1 - phase) * 0.3 * (0.35 + intensity) : 0;
    });
  });
  const scale = radius / 0.62;
  return <group ref={group} position={[0, y + 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[scale, scale, 1]}>
    {[0, 1, 2].map((index) => <mesh key={`ripple-${index}`}>
      <ringGeometry args={[0.45, 0.49, 24]} />
      <meshBasicMaterial color="#dff7b8" transparent opacity={0} depthWrite={false} />
    </mesh>)}
  </group>;
}

function Chasen3D({
  step,
  whisking,
  intensity,
  tilt,
  point,
  surfaceY,
}: {
  step: MatchaStep;
  whisking: boolean;
  intensity: number;
  tilt: number;
  point: Point;
  surfaceY: number;
}) {
  const ref = useRef<THREE.Group>(null);
  const tines = useMemo(() => Array.from({ length: 14 }, (_, index) => (index / 14) * Math.PI * 2), []);

  useFrame(({ clock }, delta) => {
    const group = ref.current;
    if (!group) return;
    if (step === "whisk") {
      const time = clock.elapsedTime;
      const nx = (point.x - 100) / 100;
      const nz = (point.y - 100) / 100;
      const sway = whisking ? Math.sin(time * 24) * 0.24 * intensity : 0;
      group.position.x = THREE.MathUtils.damp(group.position.x, nx * 0.2, 12, delta);
      group.position.y = THREE.MathUtils.damp(group.position.y, surfaceY, 14, delta);
      group.position.z = THREE.MathUtils.damp(group.position.z, nz * 0.2, 12, delta);
      group.rotation.x = THREE.MathUtils.damp(group.rotation.x, nz * 0.12, 12, delta);
      group.rotation.z = THREE.MathUtils.damp(group.rotation.z, sway + tilt * 0.006, 16, delta);
    } else {
      group.position.set(1.0, BOWL_BASE_Y + 0.04, 0.6);
      group.rotation.set(0.1, 0.6, 1.35);
    }
  });

  return <group
    ref={ref}
    position={step === "whisk" ? [0, surfaceY, 0] : [1.0, BOWL_BASE_Y + 0.04, 0.6]}
    rotation={step === "whisk" ? [0, 0, 0] : [0.1, 0.6, 1.35]}
  >
    {tines.map((angle, index) => <group key={`tine-${index}`} rotation={[0, angle, 0]}>
      <mesh position={[0.08, 0.14, 0]} rotation={[0, 0, 0.28]}>
        <cylinderGeometry args={[0.008, 0.012, 0.28, 4]} />
        <meshStandardMaterial color="#e6cc8f" roughness={0.68} />
      </mesh>
    </group>)}
    <mesh position={[0, 0.3, 0]}>
      <cylinderGeometry args={[0.055, 0.075, 0.05, 10]} />
      <meshStandardMaterial color="#c9a76a" roughness={0.62} />
    </mesh>
    <mesh position={[0, 0.615, 0]}>
      <cylinderGeometry args={[0.028, 0.038, 0.57, 8]} />
      <meshStandardMaterial color="#d8b36a" roughness={0.64} />
    </mesh>
  </group>;
}

function TeaSieve({ active }: { active: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const time = clock.elapsedTime;
    ref.current.position.x = Math.sin(time * 5.2) * 0.2;
    ref.current.rotation.z = Math.sin(time * 5.2) * 0.07;
  });
  return <group ref={ref} position={[0, 1.36, 0]} visible={active}>
    <mesh>
      <cylinderGeometry args={[0.42, 0.38, 0.1, 16, 1, true]} />
      <meshStandardMaterial color="#c8a36a" roughness={0.62} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0, -0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.37, 16]} />
      <meshStandardMaterial color="#d9bd7e" roughness={0.82} wireframe />
    </mesh>
    <mesh position={[0.48, 0.07, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.035, 0.045, 0.5, 6]} />
      <meshStandardMaterial color="#a97b3f" roughness={0.72} />
    </mesh>
    <mesh position={[0, 0.04, 0]}>
      <cylinderGeometry args={[0.3, 0.26, 0.04, 12]} />
      <meshStandardMaterial color="#6f9a3c" roughness={0.95} />
    </mesh>
  </group>;
}

function PowderRain({ active }: { active: boolean }) {
  const positions = useMemo(() => {
    const array = new Float32Array(POWDER_PARTICLE_COUNT * 3);
    POWDER_PARTICLES.forEach((seed, index) => {
      array[index * 3] = seed.x;
      array[index * 3 + 1] = 1.3 - seed.phase;
      array[index * 3 + 2] = seed.z;
    });
    return array;
  }, []);
  const ref = useRef<THREE.Points>(null);

  useFrame(({ clock }) => {
    const attribute = ref.current?.geometry.getAttribute("position") as THREE.BufferAttribute | undefined;
    if (!attribute) return;
    const time = clock.elapsedTime;
    POWDER_PARTICLES.forEach((seed, index) => {
      const y = 1.3 - ((time * seed.speed + seed.phase) % 1.15);
      positions[index * 3] = seed.x + Math.sin(time * 2.4 + seed.phase * 6) * seed.drift;
      positions[index * 3 + 1] = y;
      positions[index * 3 + 2] = seed.z + Math.cos(time * 1.8 + seed.phase * 5) * seed.drift;
    });
    attribute.needsUpdate = true;
  });

  return <points ref={ref} visible={active} frustumCulled={false}>
    <bufferGeometry>
      <bufferAttribute attach="attributes-position" array={positions} count={POWDER_PARTICLE_COUNT} itemSize={3} />
    </bufferGeometry>
    <pointsMaterial color="#86b44e" size={0.038} transparent opacity={0.95} depthWrite={false} sizeAttenuation />
  </points>;
}

function PowderPile({ count }: { count: number }) {
  const amount = clamp(count / POWDER_TARGET, 0, 1);
  if (amount <= 0) return null;
  const height = 0.02 + amount * 0.14;
  return <mesh
    position={[0, TEA_BOTTOM_Y + height / 2, 0]}
    scale={[0.35 + amount * 0.65, 1, 0.35 + amount * 0.65]}
  >
    <coneGeometry args={[0.3, height, 12]} />
    <meshStandardMaterial color="#6f9a3c" roughness={0.96} />
  </mesh>;
}

function WaterLadle({ active, pouring }: { active: boolean; pouring: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.rotation.z = THREE.MathUtils.damp(ref.current.rotation.z, pouring ? -0.72 : 0.16, 9, delta);
  });
  return <group ref={ref} position={[0.72, 1.12, 0.12]} rotation={[0, 0, 0.16]} visible={active}>
    <mesh position={[0.24, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.04, 0.055, 0.7, 8]} />
      <meshStandardMaterial color="#d8b36a" roughness={0.62} />
    </mesh>
    <mesh position={[-0.12, -0.02, 0]} rotation={[0, 0, -0.2]}>
      <sphereGeometry args={[0.2, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <meshStandardMaterial color="#b98d4e" roughness={0.58} side={THREE.DoubleSide} />
    </mesh>
  </group>;
}

function WaterStream({ visible }: { visible: boolean }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.scale.y = 1 + Math.sin(clock.elapsedTime * 18) * 0.05;
  });
  return <mesh ref={ref} position={[0.28, 0.82, 0.1]} rotation={[0, 0, 0.55]} visible={visible}>
    <cylinderGeometry args={[0.022, 0.038, 0.75, 6]} />
    <meshStandardMaterial color="#dff4ff" transparent opacity={0.62} roughness={0.08} />
  </mesh>;
}

function Steam({ active }: { active: boolean }) {
  const positions = useMemo(() => {
    const array = new Float32Array(STEAM_PARTICLE_COUNT * 3);
    STEAM_PARTICLES.forEach((seed, index) => {
      array[index * 3] = seed.x;
      array[index * 3 + 1] = 0.64 + seed.phase;
      array[index * 3 + 2] = seed.z;
    });
    return array;
  }, []);
  const ref = useRef<THREE.Points>(null);

  useFrame(({ clock }) => {
    const attribute = ref.current?.geometry.getAttribute("position") as THREE.BufferAttribute | undefined;
    if (!attribute) return;
    const time = clock.elapsedTime;
    STEAM_PARTICLES.forEach((seed, index) => {
      positions[index * 3] = seed.x + Math.sin(time * 1.4 + seed.phase * 7) * seed.drift;
      positions[index * 3 + 1] = 0.64 + ((time * seed.speed + seed.phase) % 0.8);
      positions[index * 3 + 2] = seed.z + Math.cos(time * 1.1 + seed.phase * 5) * seed.drift;
    });
    attribute.needsUpdate = true;
  });

  return <points ref={ref} visible={active} frustumCulled={false}>
    <bufferGeometry>
      <bufferAttribute attach="attributes-position" array={positions} count={STEAM_PARTICLE_COUNT} itemSize={3} />
    </bufferGeometry>
    <pointsMaterial color="#ffffff" size={0.075} transparent opacity={0.26} depthWrite={false} sizeAttenuation />
  </points>;
}

interface MatchaSceneProps {
  step: MatchaStep;
  powderCount: number;
  powdering: boolean;
  waterLevel: number;
  pouring: boolean;
  progress: number;
  intensity: number;
  whisking: boolean;
  tilt: number;
  chasenPoint: Point;
}

function MatchaScene({
  step,
  powderCount,
  powdering,
  waterLevel,
  pouring,
  progress,
  intensity,
  whisking,
  tilt,
  chasenPoint,
}: MatchaSceneProps) {
  const completed = step === "done";
  const [autoRotate, setAutoRotate] = useState(true);
  const metrics = teaMetrics(waterLevel, progress);

  useEffect(() => {
    if (completed) setAutoRotate(true);
  }, [completed]);

  return <>
    <SceneDisposer />
    <CameraRig completed={completed} />

    <ambientLight intensity={0.72} />
    <hemisphereLight args={["#fff6e3", "#4b3a2a", 0.7]} />
    <directionalLight position={[3.4, 5.2, 4.2]} intensity={1.25} color="#fff2d8" />
    <directionalLight position={[-3.8, 2.8, -3.4]} intensity={0.34} color="#ffe0b8" />
    <pointLight position={[0, 2.2, 0.6]} intensity={0.38} color="#fff4dd" distance={6} />

    <MatchaTable />
    <RakuBowl waterLevel={waterLevel} progress={progress} step={step} />
    <PowderPile count={powderCount} />
    <TeaSieve active={step === "powder"} />
    <PowderRain active={step === "powder" && powdering} />
    <WaterLadle active={step === "water"} pouring={pouring} />
    <WaterStream visible={step === "water" && pouring} />
    <Steam active={waterLevel > 0.02 || step === "whisk" || completed} />
    <TeaRipples active={step === "whisk" && whisking} intensity={intensity} y={metrics.surfaceY} radius={metrics.foamRadius} />
    <Chasen3D
      step={step}
      whisking={whisking}
      intensity={intensity}
      tilt={tilt}
      point={chasenPoint}
      surfaceY={metrics.surfaceY}
    />

    {completed && <OrbitControls
      makeDefault
      enableDamping
      dampingFactor={0.08}
      enablePan={false}
      autoRotate={autoRotate}
      autoRotateSpeed={1.7}
      minDistance={2.1}
      maxDistance={7.5}
      minPolarAngle={0.25}
      maxPolarAngle={Math.PI / 2.05}
      target={[0, 0.35, 0]}
      onStart={() => setAutoRotate(false)}
    />}
  </>;
}

class CanvasErrorBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error) {
    console.warn("Matcha 3D canvas failed, falling back to 2D.", error);
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

interface MatchaStage3DProps extends MatchaSceneProps {
  onPointerDown: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onPointerMove: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onPointerUp: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onCanvasError: () => void;
}

function MatchaStage3D({
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onCanvasError,
  ...sceneProps
}: MatchaStage3DProps) {
  const mobile = useIsMobile();
  const pageHidden = usePageHidden();
  const hint = sceneProps.step === "powder"
    ? "ドラッグして抹茶粉をふるう"
    : sceneProps.step === "water"
      ? "押し続けてお湯を注ぐ"
      : sceneProps.step === "whisk"
        ? "シャカシャカ！"
        : "ドラッグで 360° 鑑賞";

  return <div
    className="craft-stage-3d"
    style={{
      position: "relative",
      width: "100%",
      aspectRatio: "1 / 1",
      borderRadius: 18,
      overflow: "hidden",
      background: "radial-gradient(circle at 42% 30%, #fffaf0 0%, #e8edd9 58%, #cfd8bd 100%)",
      touchAction: "none",
      userSelect: "none",
      WebkitUserSelect: "none",
      cursor: sceneProps.step === "done" ? "grab" : "crosshair",
      boxShadow: "inset 0 0 46px #2a201326",
    }}
  >
    <CanvasErrorBoundary onError={onCanvasError}>
      <Canvas
        frameloop={pageHidden ? "never" : "always"}
        dpr={canvasDpr(mobile)}
        gl={canvasGl(mobile)}
        onCreated={guardWebGLContext}
        camera={{ position: [3.4, 3.0, 3.8], fov: 34, near: 0.1, far: 50 }}
        style={{ display: "block", touchAction: "none" }}
      >
        <SceneResourceCleanup />
        <MatchaScene {...sceneProps} />
      </Canvas>
    </CanvasErrorBoundary>

    {sceneProps.step !== "done" && <div
      role="application"
      aria-label={hint}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      style={{ position: "absolute", inset: 0, zIndex: 2, touchAction: "none", cursor: "crosshair" }}
    />}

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

/* ------------------------------------------------------------------ */
/* 主遊戲：3D 料理台 + 2D Fallback（既有互動與判定完全保留） */
/* ------------------------------------------------------------------ */

export interface MatchaWhiskGameProps {
  craft: CraftDefinition;
  onFinished: () => void;
}

export default function MatchaWhiskGame({ craft, onFinished }: MatchaWhiskGameProps) {
  const { bursts, burst } = useCraftFeedback();
  const mobile = useIsMobile();
  const rootRef = useRef<HTMLDivElement | null>(null);
  useMobileAutoCenter(rootRef, mobile);
  const [step, setStep] = useState<MatchaStep>("powder");
  const [motes, setMotes] = useState<Point[]>([]);
  const [waterLevel, setWaterLevel] = useState(0);
  const [pouring, setPouring] = useState(false);
  const [powdering, setPowdering] = useState(false);
  const [whisking, setWhisking] = useState(false);
  const [strokes, setStrokes] = useState(0);
  const [progress, setProgress] = useState(0);
  const [intensity, setIntensity] = useState(0);
  const [chasen, setChasen] = useState<Point>({ x: 100, y: 96 });
  const [tilt, setTilt] = useState(0);
  const [glStatus, setGlStatus] = useState<GlStatus>("checking");
  const [canvasFailed, setCanvasFailed] = useState(false);

  const motesRef = useRef<Point[]>([]);
  const lastMoteRef = useRef<Point | null>(null);
  const powderingRef = useRef(false);
  const waterLevelRef = useRef(0);
  const pouringRef = useRef(false);
  const pourNotifiedRef = useRef(false);
  const motionRef = useRef(createWhiskMotion());
  const whiskingRef = useRef(false);
  const lastBurstStrokeRef = useRef(0);
  const foamBurstRef = useRef(0);

  useEffect(() => {
    setGlStatus(detectWebGL() ? "ok" : "unsupported");
  }, []);

  useEffect(() => {
    if (step !== "water") return;
    let frame = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const delta = now - last;
      last = now;
      if (pouringRef.current && waterLevelRef.current < 1) {
        waterLevelRef.current = Math.min(1, waterLevelRef.current + delta / WATER_POUR_MS);
        setWaterLevel(waterLevelRef.current);
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [step]);

  useEffect(() => {
    if (step !== "powder" || motes.length < POWDER_TARGET) return;
    powderingRef.current = false;
    setPowdering(false);
    setStep("water");
    burst("ふんわり…", { x: 50, y: 44, tone: "matcha", hapticMs: 20 });
    playDangoChime();
  }, [burst, motes, step]);

  useEffect(() => {
    if (step !== "water" || waterLevel < 1) return;
    pouringRef.current = false;
    setPouring(false);
    setStep("whisk");
    burst("こぽこぽ…", { x: 50, y: 52, tone: "matcha", hapticMs: 25 });
    playDangoChime();
  }, [burst, step, waterLevel]);

  useEffect(() => {
    if (step !== "whisk" || strokes < MATCHA_WHISK_TARGET_STROKES) return;
    whiskingRef.current = false;
    setWhisking(false);
    setTilt(0);
    setStep("done");
    burst("ふわふわ！", { x: 50, y: 38, tone: "matcha", hapticMs: 40 });
    playKarutaVictory();
  }, [burst, step, strokes]);

  useEffect(() => {
    if (step !== "whisk") return;
    const milestone = progress >= 0.82 ? 0.82 : progress >= 0.5 ? 0.5 : 0;
    if (milestone > foamBurstRef.current) {
      foamBurstRef.current = milestone;
      burst(milestone >= 0.82 ? "ふわふわ！" : "もこもこ…", {
        x: milestone >= 0.82 ? 74 : 26,
        y: milestone >= 0.82 ? 32 : 62,
        tone: "matcha",
        hapticMs: 18,
      });
    }
  }, [burst, progress, step]);

  const addPowder = useCallback((point: Point) => {
    if (motesRef.current.length >= POWDER_TARGET) return;
    const last = lastMoteRef.current;
    if (last && Math.hypot(point.x - last.x, point.y - last.y) < 9) return;
    lastMoteRef.current = point;
    const next = [...motesRef.current, point];
    motesRef.current = next;
    setMotes(next);
    playBeatHit(1 + (next.length % 3));
    if (next.length % 3 === 0) {
      const percent = toPercent(point, BOWL_VIEW);
      burst("サラサラ…", { x: percent.x, y: percent.y, tone: "matcha", hapticMs: 15 });
    }
  }, [burst]);

  const beginPowder = useCallback((point: Point) => {
    powderingRef.current = true;
    setPowdering(true);
    addPowder(point);
  }, [addPowder]);

  const endPowder = useCallback(() => {
    powderingRef.current = false;
    setPowdering(false);
  }, []);

  const beginWater = useCallback(() => {
    pouringRef.current = true;
    setPouring(true);
    playIslandTap();
    if (!pourNotifiedRef.current) {
      pourNotifiedRef.current = true;
      burst("トポトポ…", { x: 50, y: 42, tone: "matcha", hapticMs: 20 });
    }
  }, [burst]);

  const endWater = useCallback(() => {
    pouringRef.current = false;
    setPouring(false);
  }, []);

  const beginWhisk = useCallback((point: Point) => {
    whiskingRef.current = true;
    setWhisking(true);
    setChasen(point);
    motionRef.current = resetWhiskMotion(motionRef.current);
    motionRef.current = sampleWhiskMotion(motionRef.current, { ...point, t: performance.now() });
    playIslandTap();
  }, []);

  const moveWhisk = useCallback((point: Point) => {
    setChasen(point);
    if (!whiskingRef.current) return;
    const previous = motionRef.current;
    const next = sampleWhiskMotion(previous, { ...point, t: performance.now() });
    motionRef.current = next;
    setIntensity(whiskMotionIntensity(next));
    setTilt(clamp(next.velocityX * 40, -20, 20));
    if (next.strokes === previous.strokes) return;
    setStrokes(next.strokes);
    setProgress(whiskMotionProgress(next));
    if (next.strokes % 6 === 0 && next.strokes !== lastBurstStrokeRef.current) {
      lastBurstStrokeRef.current = next.strokes;
      const percent = toPercent(point, BOWL_VIEW);
      burst("シャカシャカ！", { x: percent.x, y: percent.y, tone: "matcha", hapticMs: 30 });
      playBeatHit(1 + Math.min(3, Math.floor(next.strokes / 6)));
    }
  }, [burst]);

  const endWhisk = useCallback(() => {
    whiskingRef.current = false;
    setWhisking(false);
    setTilt(0);
  }, []);

  const handlePowderDown = (event: ReactPointerEvent<SVGSVGElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    beginPowder(svgPoint(event, BOWL_VIEW));
  };

  const handlePowderMove = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (!powderingRef.current) return;
    addPowder(svgPoint(event, BOWL_VIEW));
  };

  const handlePowderUp = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    endPowder();
  };

  const handleWaterDown = (event: ReactPointerEvent<SVGSVGElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    beginWater();
  };

  const handleWaterUp = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    endWater();
  };

  const handleWhiskDown = (event: ReactPointerEvent<SVGSVGElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    beginWhisk(svgPoint(event, BOWL_VIEW));
  };

  const handleWhiskMove = (event: ReactPointerEvent<SVGSVGElement>) => {
    moveWhisk(svgPoint(event, BOWL_VIEW));
  };

  const handleWhiskUp = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    endWhisk();
  };

  const handleStageDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    const point = stagePoint(event);
    if (step === "powder") beginPowder(point);
    else if (step === "water") beginWater();
    else if (step === "whisk") beginWhisk(point);
  };

  const handleStageMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const point = stagePoint(event);
    if (step === "powder") {
      if (powderingRef.current) addPowder(point);
    } else if (step === "whisk") {
      moveWhisk(point);
    }
  };

  const handleStageUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (step === "powder") endPowder();
    else if (step === "water") endWater();
    else if (step === "whisk") endWhisk();
  };

  const teaCenter = mixHex("#2e4a1c", "#a9d878", progress);
  const teaEdge = mixHex("#1c3112", "#c6e39b", progress);
  const foamCount = Math.floor(progress * FOAM_BUBBLES.length);
  const fineFoamCount = Math.floor(Math.max(0, progress - 0.18) / 0.82 * FINE_FOAM_BUBBLES.length);
  const use3d = glStatus === "ok" && !canvasFailed;
  const showFallbackNote = glStatus === "unsupported" || canvasFailed;

  const render2DStage = () => {
    if (step === "powder") {
      return <svg
        viewBox={`0 0 ${BOWL_VIEW.w} ${BOWL_VIEW.h}`}
        className="matcha-svg touch-none"
        role="application"
        aria-label="抹茶碗：在碗內點擊或拖曳撒抹茶粉"
        onPointerDown={handlePowderDown}
        onPointerMove={handlePowderMove}
        onPointerUp={handlePowderUp}
        onPointerCancel={handlePowderUp}
      >
        <MatchaDefs teaCenter={teaCenter} teaEdge={teaEdge} />
        <Bowl>
          <circle cx="100" cy="100" r="78" fill="#eef3e2" />
          <circle cx="100" cy="100" r="78" fill="none" stroke="#b7a17c" strokeWidth="1.2" opacity="0.6" />
          {motes.map((mote, index) => <g key={`mote-${index}`}>
            <circle cx={mote.x} cy={mote.y} r={7 + (index % 3)} fill="url(#matcha-mote)" opacity="0.85" />
            <circle cx={mote.x - 2} cy={mote.y - 2} r="2.4" fill="#d7edb0" opacity="0.7" />
          </g>)}
        </Bowl>
        <text x="100" y="188" textAnchor="middle" className="matcha-svg-hint">タップ＆ドラッグ</text>
      </svg>;
    }

    if (step === "water") {
      return <svg
        viewBox={`0 0 ${BOWL_VIEW.w} ${BOWL_VIEW.h}`}
        className="matcha-svg touch-none"
        role="application"
        aria-label="抹茶碗：按住注水"
        onPointerDown={handleWaterDown}
        onPointerMove={() => { if (pouringRef.current) setPouring(true); }}
        onPointerUp={handleWaterUp}
        onPointerCancel={handleWaterUp}
      >
        <MatchaDefs teaCenter={teaCenter} teaEdge={teaEdge} />
        <Bowl>
          <circle cx="100" cy="100" r="78" fill="#eef3e2" />
          {waterLevel > 0 && <circle cx="100" cy="100" r={18 + waterLevel * 58} fill="url(#matcha-tea)" />}
          {waterLevel > 0 && <ellipse cx="80" cy="80" rx="24" ry="14" fill="#ffffff" opacity={0.12 * waterLevel} />}
          <circle cx="100" cy="100" r="78" fill="none" stroke="#b7a17c" strokeWidth="1.2" opacity="0.6" />
        </Bowl>
        {pouring && <g pointerEvents="none">
          <path d="M 100 -6 q -10 26 0 54" fill="none" stroke="#c9e6f2" strokeWidth="6" strokeLinecap="round" opacity="0.65" />
          <path d="M 100 -6 q -10 26 0 54" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
          <ellipse cx="100" cy={36 + waterLevel * 30} rx={12 + waterLevel * 8} ry="4" fill="#dff1f8" opacity="0.5" />
        </g>}
        <text x="100" y="188" textAnchor="middle" className="matcha-svg-hint">押し続けてお湯を注ぐ</text>
      </svg>;
    }

    if (step === "whisk") {
      return <svg
        viewBox={`0 0 ${BOWL_VIEW.w} ${BOWL_VIEW.h}`}
        className="matcha-svg touch-none"
        role="application"
        aria-label="抹茶碗：按住並快速來回刷動茶筅"
        onPointerDown={handleWhiskDown}
        onPointerMove={handleWhiskMove}
        onPointerUp={handleWhiskUp}
        onPointerCancel={handleWhiskUp}
      >
        <MatchaDefs teaCenter={teaCenter} teaEdge={teaEdge} />
        <Bowl>
          <circle cx="100" cy="100" r="78" fill="url(#matcha-tea)" />
          <ellipse cx="76" cy="72" rx="34" ry="22" fill="#ffffff" opacity={0.12 + 0.14 * (1 - progress)} />
          <g clipPath="url(#matcha-tea-clip)">
            <circle cx="100" cy="100" r={18 + progress * 62} fill="url(#matcha-foam)" opacity={0.15 + progress * 0.8} />
            <circle className="matcha-foam-sheen" cx="100" cy="100" r={10 + progress * 60} fill="url(#matcha-foam-sheen)" opacity={Math.max(0, progress - 0.1)} />
            {FOAM_BUBBLES.slice(0, foamCount).map((bubble, index) => <circle
              key={`bubble-${index}`}
              cx={bubble.x}
              cy={bubble.y}
              r={bubble.r}
              fill="url(#matcha-bubble)"
              stroke="#ffffff"
              strokeWidth="0.5"
              opacity="0.88"
            />)}
            {FINE_FOAM_BUBBLES.slice(0, fineFoamCount).map((bubble, index) => <circle
              key={`fine-bubble-${index}`}
              cx={bubble.x}
              cy={bubble.y}
              r={bubble.r}
              fill="url(#matcha-fine-bubble)"
              opacity="0.82"
            />)}
          </g>
          <circle cx="100" cy="100" r="78" fill="none" stroke="#8a744f" strokeWidth="1.4" opacity="0.45" />
        </Bowl>
        <Chasen point={chasen} tilt={tilt} intensity={intensity} />
        <text x="100" y="192" textAnchor="middle" className="matcha-svg-hint">シャカシャカ！</text>
      </svg>;
    }

    return <svg viewBox={`0 0 ${BOWL_VIEW.w} ${BOWL_VIEW.h}`} className="matcha-svg" role="img" aria-label="完成的一碗抹茶">
      <MatchaDefs teaCenter={mixHex("#2e4a1c", "#a9d878", 1)} teaEdge={mixHex("#1c3112", "#c6e39b", 1)} />
      <Bowl>
        <circle cx="100" cy="100" r="78" fill="url(#matcha-tea)" />
        <g clipPath="url(#matcha-tea-clip)">
          <circle cx="100" cy="100" r="78" fill="url(#matcha-foam)" opacity="0.9" />
          <circle className="matcha-foam-sheen" cx="100" cy="100" r="70" fill="url(#matcha-foam-sheen)" opacity="0.9" />
          {FOAM_BUBBLES.map((bubble, index) => <circle
            key={`done-bubble-${index}`}
            cx={bubble.x}
            cy={bubble.y}
            r={bubble.r}
            fill="url(#matcha-bubble)"
            stroke="#ffffff"
            strokeWidth="0.5"
            opacity="0.9"
          />)}
          {FINE_FOAM_BUBBLES.map((bubble, index) => <circle
            key={`done-fine-bubble-${index}`}
            cx={bubble.x}
            cy={bubble.y}
            r={bubble.r}
            fill="url(#matcha-fine-bubble)"
            opacity="0.84"
          />)}
        </g>
        <circle cx="100" cy="100" r="78" fill="none" stroke="#8a744f" strokeWidth="1.4" opacity="0.45" />
      </Bowl>
    </svg>;
  };

  return <div ref={rootRef} className="matcha-game">
    <ol className="craft-step-track" aria-label="抹茶點茶步驟">
      {STEPS.map((entry) => <li
        key={entry.id}
        className={entry.id === step ? "is-current" : STEPS.findIndex((item) => item.id === step) > STEPS.findIndex((item) => item.id === entry.id) ? "is-done" : ""}
      >{entry.label}</li>)}
    </ol>

    <div className="craft-step-panel">
      {step === "powder" && <p className="craft-step-copy">
        在碗內來回輕點或拖曳，把抹茶粉篩進碗裡（{motes.length} / {POWDER_TARGET}）。粉越細，之後的泡沫越綿密。
        <span className="craft-ja">抹茶の粉をふるいます。</span>
      </p>}

      {step === "water" && <p className="craft-step-copy">
        按住碗口注入約 80°C 的熱水，水量蓋過茶粉即可。按住不放會持續注水。
        <span className="craft-ja">お湯を注ぎます。</span>
      </p>}

      {step === "whisk" && <p className="craft-step-copy">
        按住碗內快速來回刷動茶筅：偵測「移動速度」與「X／Y 方向折返次數」，像寫 M、W 一樣的節奏最有效。
        <span className="craft-ja">茶筅で点てます。</span>
      </p>}

      {step === "done" && <p className="craft-step-copy">
        茶面鼓起細緻泡沫，就是「<span className="craft-ja">ふわふわ</span>」的完成狀態。喝起來會帶一點「<span className="craft-ja">苦い</span>」回甘。
      </p>}

      <div className="craft-stage">
        {glStatus === "checking"
          ? <div style={{
            width: "100%",
            aspectRatio: "1 / 1",
            borderRadius: 18,
            display: "grid",
            placeItems: "center",
            background: "radial-gradient(circle at 42% 30%, #fffaf0 0%, #e8edd9 58%, #cfd8bd 100%)",
            color: "#5a4b36",
            fontSize: ".78rem",
            fontWeight: 800,
          }}>3D 料理台準備中…</div>
          : use3d
            ? <MatchaStage3D
              step={step}
              powderCount={motes.length}
              powdering={powdering}
              waterLevel={waterLevel}
              pouring={pouring}
              progress={progress}
              intensity={intensity}
              whisking={whisking}
              tilt={tilt}
              chasenPoint={chasen}
              onPointerDown={handleStageDown}
              onPointerMove={handleStageMove}
              onPointerUp={handleStageUp}
              onCanvasError={() => setCanvasFailed(true)}
            />
            : render2DStage()}
        <CraftBurstLayer bursts={bursts} />
      </div>

      {step === "water" && <div className="matcha-progress">
        <div className="matcha-progress-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(waterLevel * 100)}>
          <span style={{ width: `${waterLevel * 100}%` }} />
        </div>
        <p className="matcha-progress-label">注水量 {Math.round(waterLevel * 100)}%</p>
      </div>}

      {step === "whisk" && <>
        <div className="matcha-progress">
          <div className="matcha-progress-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}>
            <span style={{ width: `${progress * 100}%` }} />
          </div>
          <p className="matcha-progress-label">
            有效方向折返 <b>{strokes} / {MATCHA_WHISK_TARGET_STROKES}</b>・泡沫 {Math.round(progress * 100)}%
          </p>
        </div>
        <p className="craft-note">速度太慢、只往同一方向推、或只是按住不動都不算有效刷動。</p>
      </>}

      {step === "done" && <>
        <ul className="craft-word-list">
          {craft.vocabulary.map((word) => <li key={word.ja}>
            <strong lang="ja" className="font-jp">{word.ja}</strong><small lang="ja" className="font-jp">{word.reading}</small><span>{word.zh}</span>
          </li>)}
        </ul>
        <button type="button" className="craft-primary-button" onClick={() => { playUiClick(); onFinished(); }}>
          🍵 完成並領取獎勵
        </button>
      </>}

      {showFallbackNote && <p className="craft-note">WebGL 無法初始化，已切換為 2D 料理台；完成流程與獎勵不受影響。</p>}
    </div>
  </div>;
}

/* ------------------------------------------------------------------ */
/* 既有 2D SVG Fallback 元件（維持原版互動與視覺） */
/* ------------------------------------------------------------------ */

function MatchaDefs({ teaCenter, teaEdge }: { teaCenter: string; teaEdge: string }) {
  return <defs>
    <radialGradient id="matcha-ceramic" cx="42%" cy="36%" r="70%">
      <stop offset="0%" stopColor="#fbf5e7" />
      <stop offset="70%" stopColor="#e7d7b6" />
      <stop offset="100%" stopColor="#cdb894" />
    </radialGradient>
    <radialGradient id="matcha-tea" cx="42%" cy="38%" r="62%">
      <stop offset="0%" stopColor={teaCenter} />
      <stop offset="70%" stopColor={teaEdge} />
      <stop offset="100%" stopColor={mixHex(teaEdge, "#12240f", 0.5)} />
    </radialGradient>
    <radialGradient id="matcha-foam" cx="46%" cy="40%" r="60%">
      <stop offset="0%" stopColor="#fbfff0" stopOpacity="0.96" />
      <stop offset="65%" stopColor="#e2f2c8" stopOpacity="0.86" />
      <stop offset="100%" stopColor="#c9e3a8" stopOpacity="0.5" />
    </radialGradient>
    <radialGradient id="matcha-bubble" cx="35%" cy="30%" r="70%">
      <stop offset="0%" stopColor="#ffffff" />
      <stop offset="60%" stopColor="#f2fbe0" />
      <stop offset="100%" stopColor="#cfe7ac" />
    </radialGradient>
    <radialGradient id="matcha-fine-bubble" cx="38%" cy="32%" r="68%">
      <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
      <stop offset="55%" stopColor="#eaf8cf" stopOpacity="0.9" />
      <stop offset="100%" stopColor="#b9d98d" stopOpacity="0.55" />
    </radialGradient>
    <radialGradient id="matcha-foam-sheen" cx="38%" cy="30%" r="62%">
      <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
      <stop offset="55%" stopColor="#dff4bd" stopOpacity="0.22" />
      <stop offset="100%" stopColor="#a9d878" stopOpacity="0" />
    </radialGradient>
    <linearGradient id="chasen-bamboo" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stopColor="#b98d4e" />
      <stop offset="45%" stopColor="#f0d79c" />
      <stop offset="100%" stopColor="#a97b3f" />
    </linearGradient>
    <radialGradient id="matcha-mote" cx="35%" cy="30%" r="70%">
      <stop offset="0%" stopColor="#a7cf74" />
      <stop offset="100%" stopColor="#4d7a30" />
    </radialGradient>
    <filter id="matcha-bowl-shadow" x="-25%" y="-25%" width="150%" height="150%">
      <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#2a2013" floodOpacity="0.35" />
    </filter>
    <clipPath id="matcha-tea-clip"><circle cx="100" cy="100" r="78" /></clipPath>
  </defs>;
}

function Bowl({ children }: { children: ReactNode }) {
  return <g>
    <circle cx="100" cy="100" r="94" fill="url(#matcha-ceramic)" filter="url(#matcha-bowl-shadow)" />
    <circle cx="100" cy="100" r="94" fill="none" stroke="#c9b38c" strokeWidth="2.5" />
    <circle cx="100" cy="100" r="86" fill="none" stroke="#b7a17c" strokeWidth="1" opacity="0.7" />
    {children}
  </g>;
}

function Chasen({ point, tilt, intensity }: { point: Point; tilt: number; intensity: number }) {
  const tines = Array.from({ length: 11 }, (_, index) => 34 + (index * 112) / 10);
  return <g transform={`translate(${point.x} ${point.y}) rotate(${tilt})`} pointerEvents="none">
    <ellipse cx="0" cy="18" rx="22" ry="8" fill="#20301a" opacity="0.18" />
    <rect x="-3.5" y="-62" width="7" height="50" rx="3.5" fill="url(#chasen-bamboo)" stroke="#8a6532" strokeWidth="0.6" />
    <ellipse cx="0" cy="-11" rx="16" ry="5.2" fill="#d9bd7e" stroke="#a97b3f" strokeWidth="0.6" opacity="0.95" />
    {tines.map((degrees, index) => {
      const radians = (degrees * Math.PI) / 180;
      const length = 26 + (index % 2) * 4 + intensity * 5;
      return <line
        key={`tine-${index}`}
        x1="0"
        y1="-10"
        x2={Math.cos(radians) * length * 0.58}
        y2={-10 + Math.sin(radians) * length * 0.85}
        stroke="#e6cc8f"
        strokeWidth="1.3"
        strokeLinecap="round"
        opacity="0.95"
      />;
    })}
  </g>;
}

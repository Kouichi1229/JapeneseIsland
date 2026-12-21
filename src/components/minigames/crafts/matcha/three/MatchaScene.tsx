/**
 * 3D 抹茶料理台的組裝：資源清理、鏡頭、樂燒茶碗、茶筅與篩粉／注水／刷茶互動。
 */

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { clamp, mixHex, type CraftPoint as Point } from "../../craftMath";
import { POWDER_TARGET, type MatchaStep } from "../matchaGameData";
import {
  BOWL_BASE_Y,
  BOWL_PROFILE,
  BOWL_RIM_LOCAL,
  FOAM_BUBBLE_COUNT,
  FOAM_BUBBLE_SEEDS,
  POWDER_PARTICLE_COUNT,
  POWDER_PARTICLES,
  STEAM_PARTICLE_COUNT,
  STEAM_PARTICLES,
  TEA_BOTTOM_LOCAL,
  TEA_BOTTOM_Y,
  teaMetrics,
} from "./matchaSceneGeometry";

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

export interface MatchaSceneProps {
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

export function MatchaScene({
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

"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type PointerEvent as ReactPointerEvent,
} from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import type { TemizuStepId } from "@/data/culture/shrineRituals";
import { canvasDpr, canvasGl } from "@/utils/canvasQuality";

export interface TemizuPourEvent {
  key: number;
  stepId: TemizuStepId;
  result: "success" | "wrong";
}

export interface Temizu3DStageProps {
  mobile: boolean;
  /** 目前應完成的步驟；全部完成後為 null。 */
  currentStepId: TemizuStepId | null;
  pourEvent: TemizuPourEvent | null;
  onAct: (stepId: TemizuStepId) => void;
}

const STEP_ORDER: TemizuStepId[] = ["left-hand", "right-hand", "rinse-mouth", "stand-ladle"];

const TARGETS: Record<TemizuStepId, { position: [number, number, number]; label: string; labelOffset: [number, number, number] }> = {
  "left-hand": { position: [-1.02, 1.02, 0.6], label: "① 淋左手", labelOffset: [-0.08, 0.42, 0] },
  "right-hand": { position: [1.02, 1.02, 0.6], label: "② 淋右手", labelOffset: [0.08, 0.42, 0] },
  "rinse-mouth": { position: [0, 1.16, 0.96], label: "③ 漱口", labelOffset: [0, -0.2, 0] },
  "stand-ladle": { position: [0, 1.56, 0.12], label: "④ 立起勺柄", labelOffset: [0, 0.5, 0] },
};

const LADLE_REST_POSITION: [number, number, number] = [0.62, 1.3, 1.26];
const LADLE_REST_ROTATION: [number, number, number] = [0.16, -0.4, -0.5];

const LADLE_POSES: Record<TemizuStepId, { position: [number, number, number]; rotation: [number, number, number] }> = {
  "left-hand": { position: [-0.9, 1.2, 0.74], rotation: [0.12, 0, 0.62] },
  "right-hand": { position: [0.9, 1.2, 0.74], rotation: [0.12, Math.PI, -0.62] },
  "rinse-mouth": { position: [0, 1.34, 1.0], rotation: [-0.62, 0, -0.24] },
  "stand-ladle": { position: [0, 1.66, 0.2], rotation: [0, 0, -Math.PI / 2] },
};

const POUR_MS = 900;

const MATERIALS = {
  stone: new THREE.MeshStandardMaterial({ color: "#a3a096", roughness: 1, flatShading: true }),
  stoneDark: new THREE.MeshStandardMaterial({ color: "#7d7a70", roughness: 1, flatShading: true }),
  stoneRim: new THREE.MeshStandardMaterial({ color: "#b6b2a6", roughness: 1, flatShading: true }),
  bamboo: new THREE.MeshStandardMaterial({ color: "#a8bd72", roughness: 0.82, flatShading: true }),
  bambooDark: new THREE.MeshStandardMaterial({ color: "#7f9450", roughness: 0.85, flatShading: true }),
  bambooJoint: new THREE.MeshStandardMaterial({ color: "#6d8044", roughness: 0.9, flatShading: true }),
  water: new THREE.MeshStandardMaterial({
    color: "#8ec9d8",
    roughness: 0.18,
    metalness: 0.12,
    transparent: true,
    opacity: 0.82,
    flatShading: true,
  }),
  waterStream: new THREE.MeshBasicMaterial({
    color: "#a9e6ff",
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }),
  skin: new THREE.MeshStandardMaterial({
    color: "#f2cbaa",
    roughness: 0.92,
    flatShading: true,
    transparent: true,
    opacity: 0.94,
  }),
  ring: new THREE.MeshBasicMaterial({
    color: "#9fe7ff",
    transparent: true,
    opacity: 0.2,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }),
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function HandTarget({ stepId, active }: { stepId: TemizuStepId; active: boolean }) {
  const ring = useRef<THREE.Mesh>(null);
  const material = useMemo(() => MATERIALS.ring.clone(), []);
  useEffect(() => () => material.dispose(), [material]);
  const target = TARGETS[stepId];
  const isStand = stepId === "stand-ladle";

  useFrame((state) => {
    if (!ring.current) return;
    const time = state.clock.elapsedTime;
    ring.current.scale.setScalar(active ? 1 + Math.sin(time * 3.2) * 0.09 : 1);
    material.opacity = active ? 0.5 + Math.sin(time * 3.2) * 0.18 : 0.16;
  });

  return <group position={target.position}>
    <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} material={material}>
      <ringGeometry args={[isStand ? 0.22 : 0.3, isStand ? 0.29 : 0.37, 28]} />
    </mesh>
    {isStand
      ? <mesh position={[0, 0.02, 0]} material={MATERIALS.bambooDark}>
        <cylinderGeometry args={[0.07, 0.07, 0.2, 8]} />
      </mesh>
      : <group position={[0, -0.02, 0]} rotation={[Math.PI / 2.6, 0, 0]}>
        <mesh material={MATERIALS.skin}>
          <sphereGeometry args={[0.17, 12, 9]} />
        </mesh>
        {[-0.09, -0.03, 0.03, 0.09].map((x, index) => <mesh
          key={`finger-${stepId}-${x}`}
          position={[x, 0.17 + (index === 0 || index === 3 ? -0.02 : 0.02), 0]}
          material={MATERIALS.skin}
        >
          <capsuleGeometry args={[0.03, 0.12, 4, 7]} />
        </mesh>)}
        <mesh position={[-0.16, 0, 0]} rotation={[0, 0, 0.7]} material={MATERIALS.skin}>
          <capsuleGeometry args={[0.033, 0.1, 4, 7]} />
        </mesh>
      </group>}
    <Html position={target.labelOffset} center distanceFactor={7} style={{ pointerEvents: "none" }}>
      <span className={`temizu-3d-label ${active ? "is-active" : ""}`}>{target.label}</span>
    </Html>
  </group>;
}

function WaterSurface() {
  const geometry = useMemo(() => new THREE.PlaneGeometry(2.1, 1.02, 16, 8), []);
  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((state) => {
    const position = geometry.getAttribute("position") as THREE.BufferAttribute;
    const time = state.clock.elapsedTime;
    for (let index = 0; index < position.count; index += 1) {
      const x = position.getX(index);
      const y = position.getY(index);
      position.setZ(index, Math.sin(x * 4.6 + time * 2.1) * 0.022 + Math.cos(y * 7 + time * 1.6) * 0.014);
    }
    position.needsUpdate = true;
    geometry.computeVertexNormals();
  });

  return <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.79, 0.05]} geometry={geometry} material={MATERIALS.water} />;
}

function BambooSpout() {
  const drops = useRef<THREE.Points>(null);
  const geometry = useMemo(() => {
    const positions = new Float32Array(10 * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);
  const material = useMemo(() => new THREE.PointsMaterial({
    color: "#c3f0ff",
    size: 0.045,
    transparent: true,
    opacity: 0.7,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }), []);

  useEffect(() => () => {
    geometry.dispose();
    material.dispose();
  }, [geometry, material]);

  useFrame((state) => {
    const mesh = drops.current;
    if (!mesh) return;
    const attribute = geometry.getAttribute("position") as THREE.BufferAttribute;
    const time = state.clock.elapsedTime;
    for (let index = 0; index < 10; index += 1) {
      const phase = ((time * 0.85 + index / 10) % 1);
      attribute.setXYZ(
        index,
        -1.16 + Math.sin(index * 2.1 + time) * 0.025,
        1.62 - phase * 0.82,
        0.08 + Math.cos(index * 1.7 + time) * 0.025,
      );
    }
    attribute.needsUpdate = true;
  });

  return <group>
    {/* 笕：竹筒把山泉水引到水盤上方 */}
    <mesh position={[-1.16, 2.0, 0.08]} rotation={[0, 0, Math.PI / 2]} material={MATERIALS.bamboo}>
      <cylinderGeometry args={[0.075, 0.075, 1.5, 8]} />
    </mesh>
    <mesh position={[-1.16, 1.65, 0.08]} rotation={[0, 0, Math.PI / 2.2]} material={MATERIALS.bamboo}>
      <cylinderGeometry args={[0.07, 0.07, 0.62, 8]} />
    </mesh>
    <mesh position={[-1.16, 1.34, 0.08]} material={MATERIALS.bambooJoint}>
      <cylinderGeometry args={[0.09, 0.09, 0.08, 8]} />
    </mesh>
    <mesh position={[-1.16, 1.66, 0.08]} material={MATERIALS.waterStream}>
      <cylinderGeometry args={[0.022, 0.03, 0.64, 6]} />
    </mesh>
    <points ref={drops} geometry={geometry} material={material} />
  </group>;
}

function Chozubachi() {
  return <group>
    <mesh position={[0, 0.34, 0]} material={MATERIALS.stone}>
      <boxGeometry args={[3.1, 0.68, 1.6]} />
    </mesh>
    <mesh position={[0, 0.7, 0]} material={MATERIALS.stoneRim}>
      <boxGeometry args={[3.24, 0.1, 1.74]} />
    </mesh>
    <mesh position={[0, 0.74, 0]} material={MATERIALS.water}>
      <boxGeometry args={[2.24, 0.04, 1.12]} />
    </mesh>
    {[-1.5, 1.5].map((x) => <mesh key={`basin-post-${x}`} position={[x, 1.05, 0]} material={MATERIALS.stoneDark}>
      <boxGeometry args={[0.12, 0.62, 1.5]} />
    </mesh>)}
    <WaterSurface />
    <BambooSpout />
    {/* 勺架：讓玩家知道水勺平常放在哪裡 */}
    <mesh position={[0.55, 1.18, 1.02]} rotation={[0, 0, Math.PI / 2]} material={MATERIALS.bambooDark}>
      <cylinderGeometry args={[0.05, 0.05, 0.9, 6]} />
    </mesh>
  </group>;
}

function Ladle({ currentStepId, pourEvent, pointerWorldRef, draggingRef }: {
  currentStepId: TemizuStepId | null;
  pourEvent: TemizuPourEvent | null;
  pointerWorldRef: MutableRefObject<THREE.Vector3 | null>;
  draggingRef: MutableRefObject<boolean>;
}) {
  const group = useRef<THREE.Group>(null);
  const pourRef = useRef<{ start: number; stepId: TemizuStepId; result: "success" | "wrong" } | null>(null);

  useEffect(() => {
    if (pourEvent) pourRef.current = { start: performance.now(), stepId: pourEvent.stepId, result: pourEvent.result };
  }, [pourEvent]);

  useFrame((state, delta) => {
    const mesh = group.current;
    if (!mesh) return;
    const damp = Math.min(1, delta * 9);
    const now = performance.now();
    const pour = pourRef.current;
    const pouring = Boolean(pour && now - pour.start < POUR_MS);
    const step = pouring && pour ? pour.stepId : currentStepId;

    let targetPosition: THREE.Vector3;
    let targetRotation: THREE.Euler;

    if (draggingRef.current && pointerWorldRef.current) {
      const pointer = pointerWorldRef.current;
      targetPosition = new THREE.Vector3(
        clamp(pointer.x, -1.55, 1.55),
        clamp(pointer.y, 0.85, 1.95),
        clamp(pointer.z, 0.4, 1.5),
      );
      targetRotation = new THREE.Euler(0.1, 0, 0.22);
    } else if (step && pour?.result !== "wrong") {
      const pose = LADLE_POSES[step];
      targetPosition = new THREE.Vector3(...pose.position);
      targetRotation = new THREE.Euler(...pose.rotation);
      if (pouring) {
        const progress = Math.min(1, (now - pour!.start) / POUR_MS);
        const tilt = Math.sin(Math.PI * progress) * 0.5;
        if (step === "left-hand") targetRotation.z += tilt;
        else if (step === "right-hand") targetRotation.z -= tilt;
        else if (step === "rinse-mouth") targetRotation.x -= tilt;
        else targetRotation.z -= tilt * 0.35;
      }
    } else {
      targetPosition = new THREE.Vector3(...LADLE_REST_POSITION);
      targetRotation = new THREE.Euler(...LADLE_REST_ROTATION);
      if (pour?.result === "wrong" && pouring) {
        const progress = (now - pour.start) / POUR_MS;
        targetRotation.z += Math.sin(progress * Math.PI * 9) * 0.12 * (1 - progress);
      }
    }

    mesh.position.lerp(targetPosition, damp);
    mesh.rotation.x += (targetRotation.x - mesh.rotation.x) * damp;
    mesh.rotation.y += (targetRotation.y - mesh.rotation.y) * damp;
    mesh.rotation.z += (targetRotation.z - mesh.rotation.z) * damp;
    if (pour && !pouring) pourRef.current = null;
  });

  return <group ref={group} position={LADLE_REST_POSITION} rotation={LADLE_REST_ROTATION}>
    {/* 勺口：竹筒削成的淺杯 */}
    <mesh material={MATERIALS.bamboo}>
      <cylinderGeometry args={[0.15, 0.12, 0.15, 12, 1, true]} />
    </mesh>
    <mesh position={[0, -0.072, 0]} material={MATERIALS.bambooDark}>
      <cylinderGeometry args={[0.12, 0.12, 0.02, 12]} />
    </mesh>
    <mesh position={[0, 0.074, 0]} rotation={[Math.PI / 2, 0, 0]} material={MATERIALS.bambooDark}>
      <torusGeometry args={[0.148, 0.016, 6, 18]} />
    </mesh>
    {/* 長柄 */}
    <mesh position={[0.82, 0.02, 0]} rotation={[0, 0, Math.PI / 2]} material={MATERIALS.bamboo}>
      <cylinderGeometry args={[0.034, 0.038, 1.44, 7]} />
    </mesh>
    {[0.48, 0.92, 1.32].map((x) => <mesh key={`ladle-joint-${x}`} position={[x, 0.02, 0]} rotation={[0, 0, Math.PI / 2]} material={MATERIALS.bambooJoint}>
      <cylinderGeometry args={[0.046, 0.046, 0.07, 7]} />
    </mesh>)}
    <mesh position={[1.52, 0.02, 0]} material={MATERIALS.bambooDark}>
      <sphereGeometry args={[0.048, 8, 6]} />
    </mesh>
  </group>;
}

function WaterPour({ pourEvent }: { pourEvent: TemizuPourEvent | null }) {
  const points = useRef<THREE.Points>(null);
  const stream = useRef<THREE.Mesh>(null);
  const startRef = useRef<{ start: number; stepId: TemizuStepId } | null>(null);
  const { geometry, material, seeds } = useMemo(() => {
    const positions = new Float32Array(26 * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: "#a9e6ff",
      size: 0.055,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return {
      geometry: geo,
      material: mat,
      seeds: Array.from({ length: 26 }, (_, index) => ({
        phase: index / 26,
        x: Math.sin(index * 12.9898) * 0.12,
        z: Math.cos(index * 7.233) * 0.1,
      })),
    };
  }, []);

  useEffect(() => () => {
    geometry.dispose();
    material.dispose();
  }, [geometry, material]);

  useEffect(() => {
    if (pourEvent?.result === "success") startRef.current = { start: performance.now(), stepId: pourEvent.stepId };
  }, [pourEvent]);

  useFrame(() => {
    const mesh = points.current;
    const start = startRef.current;
    if (!mesh) return;
    if (!start) {
      mesh.visible = false;
      if (stream.current) stream.current.visible = false;
      return;
    }
    const progress = (performance.now() - start.start) / POUR_MS;
    if (progress >= 1) {
      startRef.current = null;
      mesh.visible = false;
      if (stream.current) stream.current.visible = false;
      return;
    }
    mesh.visible = true;
    const target = TARGETS[start.stepId].position;
    const anchorY = target[1] + 0.46;
    const attribute = geometry.getAttribute("position") as THREE.BufferAttribute;
    seeds.forEach((seed, index) => {
      const local = (progress * 1.7 + seed.phase) % 1;
      attribute.setXYZ(
        index,
        target[0] + seed.x * (1 - local * 0.4),
        anchorY - local * 0.72,
        target[2] + seed.z * (1 - local * 0.4),
      );
    });
    attribute.needsUpdate = true;
    material.opacity = Math.max(0, 0.75 * (1 - progress * 0.7));

    const streamMesh = stream.current;
    if (streamMesh) {
      streamMesh.visible = true;
      streamMesh.position.set(target[0], anchorY - 0.36, target[2]);
      const stretch = Math.sin(Math.PI * Math.min(1, progress * 1.4)) * 0.9;
      streamMesh.scale.set(1, Math.max(0.05, stretch), 1);
      (streamMesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.45 * (1 - progress));
    }
  });

  return <group>
    <points ref={points} geometry={geometry} material={material} visible={false} />
    <mesh ref={stream} material={MATERIALS.waterStream} visible={false}>
      <cylinderGeometry args={[0.025, 0.045, 0.72, 7]} />
    </mesh>
  </group>;
}

function SplashRings({ pourEvent }: { pourEvent: TemizuPourEvent | null }) {
  const rings = [useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null)];
  const startRef = useRef<{ start: number; stepId: TemizuStepId } | null>(null);
  const materials = useMemo(() => [0, 1, 2].map(() => new THREE.MeshBasicMaterial({
    color: "#d8f6ff",
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })), []);

  useEffect(() => () => materials.forEach((material) => material.dispose()), [materials]);
  useEffect(() => {
    if (pourEvent?.result === "success") startRef.current = { start: performance.now(), stepId: pourEvent.stepId };
  }, [pourEvent]);

  useFrame(() => {
    const start = startRef.current;
    const elapsed = start ? (performance.now() - start.start) / 1000 : Infinity;
    rings.forEach((ring, index) => {
      const mesh = ring.current;
      if (!mesh) return;
      const local = clamp((elapsed - index * 0.08) / 0.7, 0, 1);
      const active = Boolean(start) && elapsed < 0.95 && local > 0 && local < 1;
      mesh.visible = active;
      if (!active || !start) return;
      const target = TARGETS[start.stepId].position;
      const stand = start.stepId === "stand-ladle";
      mesh.position.set(
        target[0],
        stand ? 1.16 - index * 0.18 : target[1] - 0.05,
        target[2],
      );
      mesh.scale.setScalar(0.25 + local * (stand ? 0.65 : 0.95));
      materials[index].opacity = (1 - local) * 0.65;
    });
  });

  return <group>
    {rings.map((ring, index) => <mesh key={`temizu-splash-${index}`} ref={ring} rotation={[-Math.PI / 2, 0, 0]} material={materials[index]} visible={false}>
      <ringGeometry args={[0.26, 0.31, 36]} />
    </mesh>)}
  </group>;
}

export default function Temizu3DStage({ mobile, currentStepId, pourEvent, onAct }: Temizu3DStageProps) {
  const cameraRef = useRef<THREE.Camera | null>(null);
  const pointerWorldRef = useRef<THREE.Vector3 | null>(null);
  const draggingRef = useRef(false);
  const dragStartRef = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const [dragging, setDragging] = useState(false);
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, 1), -1.05), []);
  const ndc = useMemo(() => new THREE.Vector2(), []);

  const toPointer = (event: ReactPointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 2 - 1,
      y: -((event.clientY - rect.top) / rect.height) * 2 + 1,
      px: event.clientX,
      py: event.clientY,
    };
  };

  const nearestTarget = (x: number, y: number) => {
    const camera = cameraRef.current;
    if (!camera) return null;
    let best: { id: TemizuStepId; distance: number } | null = null;
    for (const id of STEP_ORDER) {
      const projected = new THREE.Vector3(...TARGETS[id].position).project(camera);
      const distance = Math.hypot(projected.x - x, projected.y - y);
      if (!best || distance < best.distance) best = { id, distance };
    }
    return best;
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    const camera = cameraRef.current;
    if (!camera || event.button !== 0) return;
    const point = toPointer(event);
    ndc.set(point.x, point.y);
    raycaster.setFromCamera(ndc, camera);
    const hit = new THREE.Vector3();
    if (!raycaster.ray.intersectPlane(plane, hit)) return;
    pointerWorldRef.current = hit;
    draggingRef.current = true;
    dragStartRef.current = { x: point.px, y: point.py, moved: false };
    setDragging(true);
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      /* 部分瀏覽器不支援 pointer capture，拖曳仍可運作 */
    }
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const camera = cameraRef.current;
    if (!camera) return;
    const point = toPointer(event);
    ndc.set(point.x, point.y);
    raycaster.setFromCamera(ndc, camera);
    const hit = new THREE.Vector3();
    if (raycaster.ray.intersectPlane(plane, hit)) pointerWorldRef.current = hit;
    const start = dragStartRef.current;
    if (start && Math.hypot(point.px - start.x, point.py - start.y) > 8) start.moved = true;
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const start = dragStartRef.current;
    const point = toPointer(event);
    draggingRef.current = false;
    dragStartRef.current = null;
    pointerWorldRef.current = null;
    setDragging(false);
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      /* noop */
    }

    const nearest = nearestTarget(point.x, point.y);
    if (start?.moved) {
      if (nearest && nearest.distance <= 0.5) onAct(nearest.id);
      return;
    }
    const camera = cameraRef.current;
    if (camera && currentStepId) {
      const ladlePosition = LADLE_POSES[currentStepId]?.position ?? LADLE_REST_POSITION;
      const projected = new THREE.Vector3(...ladlePosition).project(camera);
      if (Math.hypot(projected.x - point.x, projected.y - point.y) <= 0.45) {
        onAct(currentStepId);
        return;
      }
    }
    if (nearest && nearest.distance <= 0.24) onAct(nearest.id);
  };

  return <div
    className={`temizu-stage ${dragging ? "is-dragging" : ""}`}
    style={{ touchAction: "none" }}
    onPointerDown={handlePointerDown}
    onPointerMove={handlePointerMove}
    onPointerUp={handlePointerUp}
    onPointerCancel={handlePointerUp}
    role="application"
    aria-label="3D 手水舍：拖曳或點擊竹勺，依序完成淋左手、淋右手、漱口與立起勺柄"
  >
    <Canvas
      frameloop="always"
      dpr={canvasDpr(mobile)}
      gl={canvasGl(mobile)}
      camera={{ position: [0, 1.95, 4.15], fov: 46, near: 0.1, far: 40 }}
      onCreated={({ camera }) => {
        cameraRef.current = camera;
        camera.lookAt(0, 1.05, 0.2);
      }}
    >
      <color attach="background" args={["#eaf4f2"]} />
      <fog attach="fog" args={["#eaf4f2", 6, 14]} />
      <ambientLight intensity={0.68} />
      <hemisphereLight args={["#f2fbff", "#b7c9b2", 0.72]} />
      <directionalLight position={[3, 6, 5]} intensity={1.05} color="#fff5e2" />
      <directionalLight position={[-4, 3, -2]} intensity={0.34} color="#d8f1ff" />
      <pointLight position={[0, 2.4, 1.6]} intensity={6} distance={7} decay={2} color="#d7f4ff" />

      <Chozubachi />
      {STEP_ORDER.map((id) => <HandTarget key={id} stepId={id} active={id === currentStepId} />)}
      <Ladle
        currentStepId={currentStepId}
        pourEvent={pourEvent}
        pointerWorldRef={pointerWorldRef}
        draggingRef={draggingRef}
      />
      <WaterPour pourEvent={pourEvent} />
      <SplashRings pourEvent={pourEvent} />
    </Canvas>
  </div>;
}

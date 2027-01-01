"use client";

import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import type { SanpaiAction } from "@/data/culture/shrineRituals";
import { canvasDpr, canvasGl } from "@/utils/canvasQuality";
import { SceneResourceCleanup, guardWebGLContext, markSharedGeometries } from "@/utils/threeResources";
import { usePageHidden } from "@/hooks/usePageVisibility";

export interface SanpaiCoinFlight {
  key: number;
  result: "hit" | "miss";
}

export interface SanpaiClapBurst {
  key: number;
  count: number;
}

export interface Sanpai3DStageProps {
  mobile: boolean;
  action: SanpaiAction;
  coinFlight: SanpaiCoinFlight | null;
  bellRingKey: number;
  bowKey: number;
  clapBurst: SanpaiClapBurst | null;
  /** 0～1：鈴緒被往下拉的距離（以 ref 傳遞，拖曳時不必每幀 re-render）。 */
  ropePullRef: MutableRefObject<number>;
  /** 0～1：許願集氣進度（以 ref 傳遞，供點光源即時發光）。 */
  wishChargeRef: MutableRefObject<number>;
}

const BELL_Y = 2.5;
const ROPE_TOP = BELL_Y - 0.12;
const ROPE_LENGTH = 1.22;
const COIN_HIT_MS = 640;
const COIN_MISS_MS = 820;
const BOW_MS = 1000;
const CLAP_FADE_MS = 430;

const CAMERA_POSITION = new THREE.Vector3(0, 1.5, 3.2);
const COIN_REST = new THREE.Vector3(0.66, 1.02, 1.68);
const COIN_ARC = new THREE.Vector3(0.32, 1.92, 1.02);
const COIN_SLOT = new THREE.Vector3(0, 1.02, 0.34);
const COIN_BOUNCE = new THREE.Vector3(0.5, 1.16, 0.66);
const SLOT_BURST = new THREE.Vector3(0, 0.94, 0.2);

const MATERIALS = {
  wood: new THREE.MeshStandardMaterial({ color: "#8a5f3b", roughness: 0.85, flatShading: true }),
  woodLight: new THREE.MeshStandardMaterial({ color: "#b0834f", roughness: 0.8, flatShading: true }),
  woodDark: new THREE.MeshStandardMaterial({ color: "#4a3224", roughness: 0.9, flatShading: true }),
  plaster: new THREE.MeshStandardMaterial({ color: "#e8dcc4", roughness: 0.95 }),
  roof: new THREE.MeshStandardMaterial({ color: "#37433d", roughness: 0.95, flatShading: true }),
  vermilion: new THREE.MeshStandardMaterial({ color: "#b23a2c", roughness: 0.7, flatShading: true }),
  stone: new THREE.MeshStandardMaterial({ color: "#9c9a90", roughness: 1, flatShading: true }),
  hemp: new THREE.MeshStandardMaterial({ color: "#cfb384", roughness: 1, flatShading: true }),
  hempRed: new THREE.MeshStandardMaterial({ color: "#a8483a", roughness: 0.95, flatShading: true }),
  copper: new THREE.MeshStandardMaterial({ color: "#b87333", roughness: 0.32, metalness: 0.82 }),
  copperDark: new THREE.MeshStandardMaterial({ color: "#7c4a22", roughness: 0.45, metalness: 0.7 }),
  gold: new THREE.MeshStandardMaterial({ color: "#e8c04c", roughness: 0.26, metalness: 0.88 }),
  plaque: new THREE.MeshStandardMaterial({ color: "#2c2018", roughness: 0.8 }),
  paper: new THREE.MeshStandardMaterial({ color: "#f6efe1", roughness: 0.9, side: THREE.DoubleSide }),
  lantern: new THREE.MeshStandardMaterial({ color: "#ffe1a8", emissive: "#ff9f45", emissiveIntensity: 1.5, roughness: 0.6 }),
};

/** 拜殿舞台共用模組層級材質與五円硬幣幾何，卸載時保留。 */
const SANPAI_SHARED_MATERIALS: ReadonlySet<THREE.Material> = new Set<THREE.Material>(Object.values(MATERIALS));

/** 五円硬幣：圓盤中央開孔，幾何只在模組載入時建立一次。 */
const COIN_GEOMETRY = (() => {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, 0.105, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, 0.028, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.016, bevelEnabled: false, curveSegments: 22 });
  geometry.center();
  return geometry;
})();

const SANPAI_SHARED_GEOMETRIES: ReadonlySet<THREE.BufferGeometry> = new Set([COIN_GEOMETRY]);
markSharedGeometries(SANPAI_SHARED_GEOMETRIES);

const SHIDE_POSITIONS: number[] = [-1.5, -0.5, 0.5, 1.5];

function quadraticBezier(out: THREE.Vector3, from: THREE.Vector3, control: THREE.Vector3, to: THREE.Vector3, t: number) {
  const inv = 1 - t;
  return out.set(
    inv * inv * from.x + 2 * inv * t * control.x + t * t * to.x,
    inv * inv * from.y + 2 * inv * t * control.y + t * t * to.y,
    inv * inv * from.z + 2 * inv * t * control.z + t * t * to.z,
  );
}

function easeOutCubic(t: number) {
  return 1 - (1 - t) ** 3;
}

function easeOutBack(t: number) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2;
}

/**
 * 第一人稱參拜鏡頭：固定站在賽錢箱前，只有深鞠躬時向前傾 90 度，
 * 許願集氣時鏡頭會微微被暖光吸向前方。
 */
function CameraRig({ bowKey, wishChargeRef }: { bowKey: number; wishChargeRef: MutableRefObject<number> }) {
  const camera = useThree((state) => state.camera);
  const bowStart = useRef<number | null>(null);

  useEffect(() => {
    if (bowKey > 0) bowStart.current = performance.now();
  }, [bowKey]);

  useFrame((state, delta) => {
    const damp = Math.min(1, delta * 9);
    const now = performance.now();
    let bow = 0;
    if (bowStart.current !== null) {
      const t = (now - bowStart.current) / BOW_MS;
      if (t >= 1) bowStart.current = null;
      else bow = Math.sin(Math.PI * Math.max(0, Math.min(1, t)));
    }
    const time = state.clock.elapsedTime;
    const breathe = Math.sin(time * 1.35) * 0.006;
    const charge = wishChargeRef.current;

    const targetPitch = -0.07 + breathe - bow * Math.PI * 0.5;
    camera.rotation.x += (targetPitch - camera.rotation.x) * damp;
    camera.rotation.y += (0 - camera.rotation.y) * damp;
    camera.rotation.z += (0 - camera.rotation.z) * damp;
    camera.position.x += (CAMERA_POSITION.x - camera.position.x) * damp;
    camera.position.y += ((CAMERA_POSITION.y - bow * 0.16 + Math.sin(time * 0.9) * 0.004) - camera.position.y) * damp;
    camera.position.z += ((CAMERA_POSITION.z - bow * 0.24 + charge * 0.08) - camera.position.z) * damp;
  });

  return null;
}

function OfferingFloor() {
  return <group>
    <mesh position={[0, -0.18, 0.6]} material={MATERIALS.stone}>
      <boxGeometry args={[8.4, 0.36, 7]} />
    </mesh>
    <mesh position={[0, 0.02, 1.1]} material={MATERIALS.woodLight}>
      <boxGeometry args={[3.8, 0.12, 2.4]} />
    </mesh>
    <mesh position={[0, 0.03, -0.7]} material={MATERIALS.wood}>
      <boxGeometry args={[5.2, 0.14, 2]} />
    </mesh>
    {[-1, 1].map((side) => <group key={`lantern-${side}`} position={[side * 2.85, 0, 1.15]}>
      <mesh position={[0, 0.16, 0]} material={MATERIALS.stone}>
        <boxGeometry args={[0.52, 0.32, 0.52]} />
      </mesh>
      <mesh position={[0, 0.62, 0]} material={MATERIALS.stone}>
        <cylinderGeometry args={[0.13, 0.16, 0.6, 8]} />
      </mesh>
      <mesh position={[0, 0.98, 0]} material={MATERIALS.stone}>
        <boxGeometry args={[0.46, 0.14, 0.46]} />
      </mesh>
      <mesh position={[0, 1.16, 0]} material={MATERIALS.lantern}>
        <boxGeometry args={[0.3, 0.24, 0.3]} />
      </mesh>
      <mesh position={[0, 1.34, 0]} material={MATERIALS.stone}>
        <boxGeometry args={[0.52, 0.12, 0.52]} />
      </mesh>
    </group>)}
  </group>;
}

function HaidenBackdrop() {
  return <group>
    <mesh position={[0, 1.5, -2.1]} material={MATERIALS.plaster}>
      <boxGeometry args={[6.4, 3.2, 0.22]} />
    </mesh>
    <mesh position={[0, 3.05, -1.9]} material={MATERIALS.woodDark}>
      <boxGeometry args={[6.8, 0.28, 0.34]} />
    </mesh>
    {[-2.4, 2.4].map((x) => <mesh key={`pillar-${x}`} position={[x, 1.6, -1.72]} material={MATERIALS.vermilion}>
      <cylinderGeometry args={[0.16, 0.18, 3.2, 12]} />
    </mesh>)}
    <mesh position={[0, 3.35, -0.9]} material={MATERIALS.roof}>
      <boxGeometry args={[7.4, 0.3, 3.4]} />
    </mesh>
    <mesh position={[0, 3.16, 0.62]} material={MATERIALS.roof}>
      <boxGeometry args={[7.4, 0.18, 0.7]} />
    </mesh>
    <mesh position={[0, 2.86, 0.42]} rotation={[0, 0, Math.PI / 2]} material={MATERIALS.hemp}>
      <cylinderGeometry args={[0.075, 0.075, 4.6, 10]} />
    </mesh>
    {SHIDE_POSITIONS.map((x) => <mesh key={`shide-${x}`} position={[x, 2.58, 0.44]} material={MATERIALS.paper}>
      <planeGeometry args={[0.17, 0.44]} />
    </mesh>)}
  </group>;
}

function SaisenBox() {
  return <group position={[0, 0, 0.2]}>
    <mesh position={[0, 0.47, 0]} material={MATERIALS.wood}>
      <boxGeometry args={[1.74, 0.7, 0.88]} />
    </mesh>
    <mesh position={[0, 0.85, 0]} material={MATERIALS.woodDark}>
      <boxGeometry args={[1.86, 0.1, 0.98]} />
    </mesh>
    {Array.from({ length: 7 }, (_, index) => <mesh
      key={`top-slat-${index}`}
      position={[-0.66 + index * 0.22, 0.91, 0]}
      material={MATERIALS.woodLight}
    >
      <boxGeometry args={[0.11, 0.05, 0.84]} />
    </mesh>)}
    {Array.from({ length: 9 }, (_, index) => <mesh
      key={`front-slat-${index}`}
      position={[-0.68 + index * 0.17, 0.56, 0.45]}
      material={MATERIALS.woodLight}
    >
      <boxGeometry args={[0.07, 0.42, 0.05]} />
    </mesh>)}
    <mesh position={[0, 0.24, 0.452]} material={MATERIALS.vermilion}>
      <boxGeometry args={[0.72, 0.16, 0.03]} />
    </mesh>
    <mesh position={[0, 0.24, 0.468]} material={MATERIALS.plaque}>
      <boxGeometry args={[0.62, 0.1, 0.02]} />
    </mesh>
    {[-0.74, 0.74].flatMap((x) => [-0.3, 0.3].map((z) => <mesh
      key={`foot-${x}-${z}`}
      position={[x, 0.06, z]}
      material={MATERIALS.woodDark}
    >
      <boxGeometry args={[0.16, 0.12, 0.16]} />
    </mesh>))}
  </group>;
}

/**
 * 鈴緒與銅鈴：鈴緒以群組 scale.y 往下伸長，銅鈴則繞著吊點左右擺動。
 */
function BellAssembly({ ringKey, ropePullRef }: { ringKey: number; ropePullRef: MutableRefObject<number> }) {
  const bell = useRef<THREE.Group>(null);
  const rope = useRef<THREE.Group>(null);
  const swingStart = useRef<number | null>(null);

  useEffect(() => {
    if (ringKey > 0) swingStart.current = performance.now();
  }, [ringKey]);

  useFrame(() => {
    const now = performance.now();
    if (bell.current) {
      let angle = 0;
      if (swingStart.current !== null) {
        const t = (now - swingStart.current) / 1400;
        if (t >= 1) swingStart.current = null;
        else angle = Math.sin(t * Math.PI * 5) * Math.exp(-t * 3.4) * 0.5;
      }
      bell.current.rotation.z = angle;
    }
    if (rope.current) {
      const pull = Math.max(0, Math.min(1, ropePullRef.current));
      const scale = 1 + pull * 0.24;
      rope.current.scale.y = scale;
      rope.current.position.y = ROPE_TOP - (ROPE_LENGTH * scale) / 2;
    }
  });

  return <group>
    <mesh position={[0, 3.02, 0]} material={MATERIALS.woodDark}>
      <boxGeometry args={[5.2, 0.2, 0.42]} />
    </mesh>
    <mesh position={[0, 2.92, 0]} material={MATERIALS.hemp}>
      <cylinderGeometry args={[0.022, 0.022, 0.36, 8]} />
    </mesh>

    <group ref={bell} position={[0, BELL_Y, 0]}>
      <mesh material={MATERIALS.copper}>
        <sphereGeometry args={[0.21, 22, 16]} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={MATERIALS.copperDark}>
        <torusGeometry args={[0.195, 0.022, 8, 24]} />
      </mesh>
      <mesh position={[0, -0.21, 0]} material={MATERIALS.copperDark}>
        <sphereGeometry args={[0.055, 12, 10]} />
      </mesh>
      <mesh position={[0, 0.2, 0]} material={MATERIALS.hemp}>
        <cylinderGeometry args={[0.02, 0.02, 0.14, 8]} />
      </mesh>
    </group>

    <group ref={rope} position={[0, ROPE_TOP - ROPE_LENGTH / 2, 0]}>
      <mesh material={MATERIALS.hemp}>
        <cylinderGeometry args={[0.048, 0.056, ROPE_LENGTH, 12]} />
      </mesh>
      {[-0.36, 0, 0.36].map((offset) => <mesh key={`band-${offset}`} position={[0, offset, 0]} material={MATERIALS.hempRed}>
        <cylinderGeometry args={[0.058, 0.058, 0.1, 12]} />
      </mesh>)}
      <mesh position={[0, -ROPE_LENGTH / 2 - 0.07, 0]} material={MATERIALS.hempRed}>
        <cylinderGeometry args={[0.072, 0.042, 0.16, 10]} />
      </mesh>
      {Array.from({ length: 6 }, (_, index) => <mesh
        key={`fringe-${index}`}
        position={[(index - 2.5) * 0.026, -ROPE_LENGTH / 2 - 0.2, 0]}
        material={MATERIALS.hemp}
      >
        <cylinderGeometry args={[0.008, 0.006, 0.12, 5]} />
      </mesh>)}
    </group>
  </group>;
}

function BellRings({ ringKey }: { ringKey: number }) {
  const rings = [useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null)];
  const startRef = useRef<number | null>(null);
  const materials = useMemo(() => Array.from({ length: 3 }, () => new THREE.MeshBasicMaterial({
    color: "#ffe6b0",
    transparent: true,
    opacity: 0,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  })), []);

  useEffect(() => () => materials.forEach((material) => material.dispose()), [materials]);
  useEffect(() => {
    if (ringKey > 0) startRef.current = performance.now();
  }, [ringKey]);

  useFrame(() => {
    const start = startRef.current;
    const elapsed = start === null ? Infinity : (performance.now() - start) / 1000;
    rings.forEach((ring, index) => {
      const mesh = ring.current;
      if (!mesh) return;
      const local = Math.max(0, Math.min(1, (elapsed - index * 0.11) / 0.9));
      const active = start !== null && local > 0 && local < 1;
      mesh.visible = active;
      if (!active) return;
      mesh.scale.setScalar(0.35 + local * 2.6);
      materials[index].opacity = (1 - local) * 0.5;
    });
  });

  return <group position={[0, BELL_Y, 0.06]}>
    {rings.map((ring, index) => <mesh
      key={`ring-${index}`}
      ref={ring}
      material={materials[index]}
      visible={false}
      rotation={[0, 0, 0]}
    >
      <torusGeometry args={[0.4, 0.012, 6, 40]} />
    </mesh>)}
  </group>;
}

function FloatingCoin({ flight, visible }: { flight: SanpaiCoinFlight | null; visible: boolean }) {
  const group = useRef<THREE.Group>(null);
  const run = useRef<{ start: number; result: "hit" | "miss"; key: number } | null>(null);
  const spent = useRef(false);

  useEffect(() => {
    if (!flight) return;
    run.current = { start: performance.now(), result: flight.result, key: flight.key };
    spent.current = false;
  }, [flight]);

  useFrame((state) => {
    const mesh = group.current;
    if (!mesh) return;
    const now = performance.now();
    const time = state.clock.elapsedTime;
    const bob = Math.sin(time * 1.9) * 0.035;
    const active = run.current;

    if (!active) {
      mesh.visible = visible && !spent.current;
      mesh.position.set(COIN_REST.x, COIN_REST.y + bob, COIN_REST.z);
      mesh.rotation.set(0.22, Math.sin(time * 0.7) * 0.55, Math.sin(time * 1.1) * 0.1);
      mesh.scale.setScalar(1);
      return;
    }

    mesh.visible = true;
    if (active.result === "hit") {
      const p = Math.min(1, (now - active.start) / COIN_HIT_MS);
      quadraticBezier(mesh.position, COIN_REST, COIN_ARC, COIN_SLOT, easeOutCubic(p) * 0.5 + p * 0.5);
      mesh.rotation.set(p * 6.4, p * 4.6, p * 8.2);
      mesh.scale.setScalar(1 - Math.max(0, (p - 0.78) / 0.22));
      if (p >= 1) {
        run.current = null;
        spent.current = true;
        mesh.visible = false;
      }
      return;
    }

    const p = Math.min(1, (now - active.start) / COIN_MISS_MS);
    if (p < 0.42) {
      const q = p / 0.42;
      mesh.position.lerpVectors(COIN_REST, COIN_BOUNCE, easeOutCubic(q));
    } else {
      const q = (p - 0.42) / 0.58;
      mesh.position.lerpVectors(COIN_BOUNCE, COIN_REST, easeOutBack(q));
      mesh.position.y += Math.sin(q * Math.PI) * 0.14;
    }
    mesh.rotation.set(p * 9, p * 6, -p * 11);
    mesh.scale.setScalar(1);
    if (p >= 1) run.current = null;
  });

  return <group ref={group}>
    <mesh geometry={COIN_GEOMETRY} material={MATERIALS.gold} />
    <mesh position={[0, 0, 0.011]} material={MATERIALS.woodDark}>
      <torusGeometry args={[0.062, 0.006, 6, 24]} />
    </mesh>
  </group>;
}

function GoldBurst({ flight }: { flight: SanpaiCoinFlight | null }) {
  const points = useRef<THREE.Points>(null);
  const startRef = useRef<number | null>(null);
  const { positions, velocities } = useMemo(() => {
    let seed = 20261217;
    const random = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    const pos = new Float32Array(48 * 3);
    const vel: THREE.Vector3[] = [];
    for (let index = 0; index < 48; index += 1) {
      pos[index * 3] = SLOT_BURST.x;
      pos[index * 3 + 1] = SLOT_BURST.y;
      pos[index * 3 + 2] = SLOT_BURST.z;
      vel.push(new THREE.Vector3((random() - 0.5) * 1.5, 0.7 + random() * 1.5, (random() - 0.5) * 1.1));
    }
    return { positions: pos, velocities: vel };
  }, []);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [positions]);

  const material = useMemo(() => new THREE.PointsMaterial({
    color: "#ffd27a",
    size: 0.06,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }), []);

  useEffect(() => () => {
    geometry.dispose();
    material.dispose();
  }, [geometry, material]);

  useEffect(() => {
    if (flight?.result === "hit") startRef.current = performance.now();
  }, [flight]);

  useFrame(() => {
    const mesh = points.current;
    const start = startRef.current;
    if (!mesh) return;
    if (start === null) {
      mesh.visible = false;
      return;
    }
    const t = (performance.now() - start) / 1000;
    if (t >= 1.15) {
      startRef.current = null;
      mesh.visible = false;
      return;
    }
    mesh.visible = true;
    const attribute = geometry.getAttribute("position") as THREE.BufferAttribute;
    for (let index = 0; index < velocities.length; index += 1) {
      const velocity = velocities[index];
      attribute.setXYZ(
        index,
        SLOT_BURST.x + velocity.x * t,
        SLOT_BURST.y + velocity.y * t - 1.7 * t * t,
        SLOT_BURST.z + velocity.z * t,
      );
    }
    attribute.needsUpdate = true;
    material.opacity = Math.max(0, 1 - t / 1.15);
  });

  return <points ref={points} geometry={geometry} material={material} visible={false} />;
}

function ClapHands({ burst }: { burst: SanpaiClapBurst | null }) {
  const left = useRef<THREE.Group>(null);
  const right = useRef<THREE.Group>(null);
  const startRef = useRef<number | null>(null);
  const materials = useMemo(() => [0, 1].map(() => new THREE.MeshBasicMaterial({
    color: "#fff6e4",
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  })), []);

  useEffect(() => () => materials.forEach((material) => material.dispose()), [materials]);
  useEffect(() => {
    if (burst) startRef.current = performance.now();
  }, [burst]);

  useFrame(() => {
    const start = startRef.current;
    const t = start === null ? 1 : (performance.now() - start) / CLAP_FADE_MS;
    const visible = t < 1;
    const fade = visible ? Math.sin(Math.PI * Math.min(1, t)) : 0;
    materials.forEach((material) => { material.opacity = fade * 0.55; });
    if (left.current) {
      left.current.visible = visible;
      left.current.position.x = -1.02 + fade * 0.24;
      left.current.scale.setScalar(0.85 + fade * 0.2);
    }
    if (right.current) {
      right.current.visible = visible;
      right.current.position.x = 1.02 - fade * 0.24;
      right.current.scale.setScalar(0.85 + fade * 0.2);
    }
  });

  return <group>
    <group ref={left} position={[-1.02, 1.3, 1.02]} rotation={[0, 0.42, -0.12]} visible={false}>
      <HandSilhouette material={materials[0]} />
    </group>
    <group ref={right} position={[1.02, 1.3, 1.02]} rotation={[0, -0.42, 0.12]} visible={false}>
      <HandSilhouette material={materials[1]} flip />
    </group>
  </group>;
}

function HandSilhouette({ material, flip = false }: { material: THREE.Material; flip?: boolean }) {
  return <group scale={[flip ? -1 : 1, 1, 1]}>
    <mesh material={material}>
      <circleGeometry args={[0.17, 22]} />
    </mesh>
    {[-0.09, -0.03, 0.03, 0.09].map((x, index) => <mesh
      key={`finger-${x}`}
      position={[x, 0.2 + (index === 0 || index === 3 ? -0.02 : 0.02), 0]}
      material={material}
    >
      <capsuleGeometry args={[0.028, 0.12, 4, 8]} />
    </mesh>)}
    <mesh position={[-0.15, -0.02, 0]} rotation={[0, 0, 0.7]} material={material}>
      <capsuleGeometry args={[0.032, 0.1, 4, 8]} />
    </mesh>
  </group>;
}

function ClapRipples({ burst }: { burst: SanpaiClapBurst | null }) {
  const rings = [useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null)];
  const startRef = useRef<number | null>(null);
  const materials = useMemo(() => [0, 1].map(() => new THREE.MeshBasicMaterial({
    color: "#ffffff",
    transparent: true,
    opacity: 0,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  })), []);

  useEffect(() => () => materials.forEach((material) => material.dispose()), [materials]);
  useEffect(() => {
    if (burst) startRef.current = performance.now();
  }, [burst]);

  useFrame(() => {
    const start = startRef.current;
    const elapsed = start === null ? Infinity : (performance.now() - start) / 1000;
    rings.forEach((ring, index) => {
      const mesh = ring.current;
      if (!mesh) return;
      const local = Math.max(0, Math.min(1, (elapsed - index * 0.09) / 0.62));
      const active = start !== null && local > 0 && local < 1;
      mesh.visible = active;
      if (!active) return;
      mesh.scale.setScalar(0.6 + local * 2.4);
      materials[index].opacity = (1 - local) * 0.6;
    });
  });

  return <group>
    {rings.map((ring, index) => <mesh
      key={`clap-ring-${index}`}
      ref={ring}
      position={[0, 1.42 - index * 0.12, 0.92 - index * 0.18]}
      material={materials[index]}
      visible={false}
    >
      <ringGeometry args={[0.3, 0.34, 48]} />
    </mesh>)}
  </group>;
}

function WishGlow({ chargeRef }: { chargeRef: MutableRefObject<number> }) {
  const light = useRef<THREE.PointLight>(null);
  const motes = useRef<THREE.Points>(null);
  const { geometry, material, seeds } = useMemo(() => {
    const positions = new Float32Array(26 * 3);
    const seedList = Array.from({ length: 26 }, (_, index) => index / 26);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: "#ffcf8a",
      size: 0.05,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { geometry: geo, material: mat, seeds: seedList };
  }, []);

  useEffect(() => () => {
    geometry.dispose();
    material.dispose();
  }, [geometry, material]);

  useFrame((state) => {
    const charge = chargeRef.current;
    if (light.current) {
      light.current.intensity = charge * 26;
      light.current.position.set(Math.sin(state.clock.elapsedTime * 0.9) * 0.18, 1.55, 1.15);
    }
    const mesh = motes.current;
    if (!mesh) return;
    mesh.visible = charge > 0.02;
    material.opacity = charge * 0.75;
    const attribute = geometry.getAttribute("position") as THREE.BufferAttribute;
    seeds.forEach((seed, index) => {
      const time = state.clock.elapsedTime * 0.55 + seed * 6.28;
      const radius = 0.5 + Math.sin(time * 0.7 + seed * 3) * 0.22;
      const angle = time + seed * Math.PI * 2;
      attribute.setXYZ(
        index,
        Math.cos(angle) * radius,
        0.5 + ((time * 0.35 + seed) % 1) * 1.5,
        0.7 + Math.sin(angle) * radius * 0.7,
      );
    });
    attribute.needsUpdate = true;
  });

  return <group>
    <pointLight ref={light} position={[0, 1.55, 1.15]} intensity={0} distance={7} decay={2} color="#ffc078" />
    <points ref={motes} geometry={geometry} material={material} visible={false} />
  </group>;
}

/**
 * 拜殿第一人稱 3D 舞台：木造賽錢箱、鈴緒與銅鈴、五円硬幣、拍手氣流與許願暖光。
 *
 * 所有動畫都由 `useFrame` 以時間差內插，React state 只負責傳遞「觸發事件」，
 * 因此拖曳鈴緒或集氣時不需要每幀 re-render。
 */
export default function Sanpai3DStage({
  mobile,
  action,
  coinFlight,
  bellRingKey,
  bowKey,
  clapBurst,
  ropePullRef,
  wishChargeRef,
}: Sanpai3DStageProps) {
  const pageHidden = usePageHidden();
  return <Canvas
    className="sanpai-canvas"
    frameloop={pageHidden ? "never" : "always"}
    dpr={canvasDpr(mobile)}
    gl={canvasGl(mobile)}
    onCreated={guardWebGLContext}
    camera={{ position: [0, 1.5, 3.2], fov: 56, near: 0.1, far: 60 }}
  >
    <SceneResourceCleanup keepMaterials={SANPAI_SHARED_MATERIALS} keepGeometries={SANPAI_SHARED_GEOMETRIES} />
    <color attach="background" args={["#241c17"]} />
    <fog attach="fog" args={["#241c17", 7, 20]} />

    <ambientLight intensity={0.55} />
    <hemisphereLight args={["#ffe9c9", "#5b4632", 0.6]} />
    <directionalLight position={[3, 6, 4]} intensity={0.9} color="#fff1d6" />
    <directionalLight position={[-4, 4, -3]} intensity={0.28} color="#ffd0a0" />
    <pointLight position={[0, 2.7, 1.4]} intensity={9} distance={9} decay={2} color="#ffb765" />
    <pointLight position={[0, 1.1, 2.2]} intensity={5} distance={6} decay={2} color="#ffcf8a" />

    <CameraRig bowKey={bowKey} wishChargeRef={wishChargeRef} />
    <OfferingFloor />
    <HaidenBackdrop />
    <SaisenBox />
    <BellAssembly ringKey={bellRingKey} ropePullRef={ropePullRef} />
    <BellRings ringKey={bellRingKey} />
    <FloatingCoin flight={coinFlight} visible={action === "coin"} />
    <GoldBurst flight={coinFlight} />
    <ClapHands burst={clapBurst} />
    <ClapRipples burst={clapBurst} />
    <WishGlow chargeRef={wishChargeRef} />
  </Canvas>;
}

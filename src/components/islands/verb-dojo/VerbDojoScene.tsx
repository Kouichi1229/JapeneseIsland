'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { canvasDpr, canvasGl } from '../../../utils/canvasQuality';
import { SceneResourceCleanup, guardWebGLContext, markSharedGeometries } from '../../../utils/threeResources';
import { usePageHidden } from '../../../hooks/usePageVisibility';
import { useI18n } from '../../../i18n';

export interface DojoShot {
  id: number;
  kind: 'hit' | 'miss';
  fire: boolean;
  start: number;
}

export interface DojoHudQuestion {
  dictionary: string;
  reading: string;
  meaning: string;
  formLabel: string;
}

interface VerbDojoSceneProps {
  mobile: boolean;
  shot: DojoShot | null;
  impactKey: number;
  hp: number;
  fireMode: boolean;
  question: DojoHudQuestion;
}

const PLANE_IDLE = new THREE.Vector3(0, 1.02, 2.9);
const HIT_TARGET = new THREE.Vector3(0, 1.16, -2.02);
const HIT_CONTROL = new THREE.Vector3(0, 2.3, 0.7);
const MISS_ARC = new THREE.Vector3(0, 2.2, 1.05);
const MISS_MID = new THREE.Vector3(0, 1.5, 0.55);
const MISS_FLOOR = new THREE.Vector3(0.14, 0.14, 0.02);
const HIT_DURATION = 0.58;
const MISS_DURATION = 1;
const TRAIL_POINTS = 24;
const BURST_COUNT = 48;

const WOOD_FLOOR = new THREE.MeshStandardMaterial({ color: '#8a5a34', roughness: 0.88, flatShading: true });
const WOOD_FLOOR_LIGHT = new THREE.MeshStandardMaterial({ color: '#a06d40', roughness: 0.85, flatShading: true });
const WOOD = new THREE.MeshStandardMaterial({ color: '#7a4c2c', roughness: 0.82, flatShading: true });
const WOOD_LIGHT = new THREE.MeshStandardMaterial({ color: '#c08a55', roughness: 0.78, flatShading: true });
const WOOD_DARK = new THREE.MeshStandardMaterial({ color: '#4a2f1c', roughness: 0.9, flatShading: true });
const PLASTER = new THREE.MeshStandardMaterial({ color: '#e6d3b3', roughness: 0.95 });
const VERMILION = new THREE.MeshStandardMaterial({ color: '#b23a2c', roughness: 0.7, flatShading: true });
const GOLD = new THREE.MeshStandardMaterial({ color: '#e8c04c', roughness: 0.3, metalness: 0.65, flatShading: true });
const INK = new THREE.MeshStandardMaterial({ color: '#2a1c12', roughness: 0.8 });
const LANTERN = new THREE.MeshStandardMaterial({ color: '#ffe1a8', emissive: '#ff9f45', emissiveIntensity: 1.4, roughness: 0.6 });

/** 道場共用模組層級材質與紙飛機幾何：卸載時保留，避免重新進場時重建。 */
const DOJO_SHARED_MATERIALS: ReadonlySet<THREE.Material> = new Set<THREE.Material>([
  WOOD_FLOOR, WOOD_FLOOR_LIGHT, WOOD, WOOD_LIGHT, WOOD_DARK,
  PLASTER, VERMILION, GOLD, INK, LANTERN,
]);

const PLANE_GEOMETRY = (() => {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array([
    0, 0, 0.58, -0.3, 0.12, -0.34, 0, 0, -0.24,
    0, 0, 0.58, 0, 0, -0.24, 0.3, 0.12, -0.34,
    0, 0, 0.58, 0, 0.22, -0.3, 0, -0.02, -0.22,
  ]), 3));
  geometry.computeVertexNormals();
  return geometry;
})();

const DOJO_SHARED_GEOMETRIES: ReadonlySet<THREE.BufferGeometry> = new Set([PLANE_GEOMETRY]);
markSharedGeometries(DOJO_SHARED_GEOMETRIES);

const _planePos = new THREE.Vector3();
const _tangent = new THREE.Vector3();
const _lookAt = new THREE.Vector3();
const _trailPoint = new THREE.Vector3();

function hitPoint(out: THREE.Vector3, t: number) {
  const inv = 1 - t;
  return out.set(
    inv * inv * PLANE_IDLE.x + 2 * inv * t * HIT_CONTROL.x + t * t * HIT_TARGET.x,
    inv * inv * PLANE_IDLE.y + 2 * inv * t * HIT_CONTROL.y + t * t * HIT_TARGET.y,
    inv * inv * PLANE_IDLE.z + 2 * inv * t * HIT_CONTROL.z + t * t * HIT_TARGET.z,
  );
}

function hitTangent(out: THREE.Vector3, t: number) {
  return out.set(
    2 * (1 - t) * (HIT_CONTROL.x - PLANE_IDLE.x) + 2 * t * (HIT_TARGET.x - HIT_CONTROL.x),
    2 * (1 - t) * (HIT_CONTROL.y - PLANE_IDLE.y) + 2 * t * (HIT_TARGET.y - HIT_CONTROL.y),
    2 * (1 - t) * (HIT_CONTROL.z - PLANE_IDLE.z) + 2 * t * (HIT_TARGET.z - HIT_CONTROL.z),
  );
}

function missPoint(out: THREE.Vector3, t: number) {
  if (t < 0.45) {
    const k = t / 0.45;
    const inv = 1 - k;
    return out.set(
      inv * inv * PLANE_IDLE.x + 2 * inv * k * MISS_ARC.x + k * k * MISS_MID.x,
      inv * inv * PLANE_IDLE.y + 2 * inv * k * MISS_ARC.y + k * k * MISS_MID.y,
      inv * inv * PLANE_IDLE.z + 2 * inv * k * MISS_ARC.z + k * k * MISS_MID.z,
    );
  }
  const k = (t - 0.45) / 0.55;
  return out.set(
    MISS_MID.x + (MISS_FLOOR.x - MISS_MID.x) * k + Math.sin(k * Math.PI) * 0.18,
    MISS_MID.y + (MISS_FLOOR.y - MISS_MID.y) * (k * k),
    MISS_MID.z + (MISS_FLOOR.z - MISS_MID.z) * k,
  );
}

function CameraRig() {
  const camera = useThree((state) => state.camera);

  useFrame(() => {
    const time = performance.now() / 1000;
    camera.position.x = Math.sin(time * 0.45) * 0.02;
    camera.position.y = 1.58 + Math.sin(time * 0.75) * 0.012;
    camera.lookAt(0, 1.2, -1.9);
  });

  return null;
}

function DojoRoom() {
  return <group>
    <mesh position={[0, -0.12, 0]} material={WOOD_DARK}>
      <boxGeometry args={[10, 0.24, 12]} />
    </mesh>
    {Array.from({ length: 14 }, (_, index) => <mesh
      key={`plank-${index}`}
      position={[0, 0.005, -5.4 + index * 0.75]}
      material={index % 2 === 0 ? WOOD_FLOOR : WOOD_FLOOR_LIGHT}
    >
      <boxGeometry args={[9.8, 0.04, 0.7]} />
    </mesh>)}

    <mesh position={[0, 1.7, -5.45]} material={PLASTER}>
      <boxGeometry args={[10, 3.6, 0.2]} />
    </mesh>
    <mesh position={[0, 3.35, -5.32]} material={WOOD_DARK}>
      <boxGeometry args={[10.4, 0.28, 0.38]} />
    </mesh>
    <mesh position={[0, 0.08, -5.3]} material={WOOD_DARK}>
      <boxGeometry args={[10.4, 0.22, 0.38]} />
    </mesh>
    {[-4.2, -2.1, 0, 2.1, 4.2].map((x) => <mesh key={`post-${x}`} position={[x, 1.7, -5.28]} material={WOOD_DARK}>
      <boxGeometry args={[0.18, 3.3, 0.3]} />
    </mesh>)}

    <mesh position={[-5, 1.7, -0.6]} rotation={[0, Math.PI / 2, 0]} material={PLASTER}>
      <boxGeometry args={[10, 3.6, 0.2]} />
    </mesh>
    <mesh position={[5, 1.7, -0.6]} rotation={[0, Math.PI / 2, 0]} material={PLASTER}>
      <boxGeometry args={[10, 3.6, 0.2]} />
    </mesh>

    {[-3.7, 3.7].map((x) => <mesh key={`pillar-${x}`} position={[x, 1.5, -2.5]} material={WOOD}>
      <cylinderGeometry args={[0.14, 0.17, 3, 10]} />
    </mesh>)}
    <mesh position={[0, 3.12, -1.6]} material={WOOD_DARK}>
      <boxGeometry args={[8.6, 0.24, 0.32]} />
    </mesh>

    {[-2.65, 2.65].map((x) => <group key={`lantern-${x}`} position={[x, 2.55, -1.35]}>
      <mesh position={[0, 0.3, 0]} material={WOOD_DARK}>
        <cylinderGeometry args={[0.02, 0.02, 0.34, 6]} />
      </mesh>
      <mesh material={LANTERN}>
        <cylinderGeometry args={[0.16, 0.16, 0.38, 10]} />
      </mesh>
      <mesh position={[0, 0.22, 0]} material={WOOD_DARK}>
        <cylinderGeometry args={[0.18, 0.18, 0.04, 10]} />
      </mesh>
      <mesh position={[0, -0.22, 0]} material={WOOD_DARK}>
        <cylinderGeometry args={[0.18, 0.18, 0.04, 10]} />
      </mesh>
      <pointLight position={[0, 0, 0.35]} intensity={4.5} distance={5} decay={2} color="#ffb765" />
    </group>)}
  </group>;
}

function WoodenPuppet({ impactKey }: { impactKey: number }) {
  const pivot = useRef<THREE.Group>(null);
  const leftArm = useRef<THREE.Group>(null);
  const rightArm = useRef<THREE.Group>(null);
  const hitAt = useRef<number | null>(null);

  useEffect(() => {
    if (impactKey > 0) hitAt.current = performance.now();
  }, [impactKey]);

  useFrame(() => {
    const now = performance.now();
    let tilt = 0;
    let flail = 0;
    if (hitAt.current !== null) {
      const t = (now - hitAt.current) / 1000;
      if (t > 1.8) {
        hitAt.current = null;
      } else {
        const decay = Math.exp(-2.3 * t);
        tilt = -0.62 * decay * Math.sin(t * 9);
        flail = Math.abs(Math.sin(t * 11)) * decay;
      }
    }
    if (pivot.current) {
      pivot.current.rotation.x = tilt;
      pivot.current.rotation.z = Math.sin(now / 900) * 0.012;
    }
    if (leftArm.current) leftArm.current.rotation.z = 0.58 + flail * 0.75;
    if (rightArm.current) rightArm.current.rotation.z = -0.58 - flail * 0.75;
  });

  return <group position={[0, 0, -2.35]} scale={1.15}>
    <mesh position={[0, 0.08, 0]} material={WOOD_DARK}>
      <cylinderGeometry args={[0.42, 0.5, 0.16, 10]} />
    </mesh>
    <mesh position={[0, 0.18, 0]} material={WOOD}>
      <cylinderGeometry args={[0.3, 0.36, 0.12, 10]} />
    </mesh>

    <group ref={pivot}>
      {[-0.13, 0.13].map((x) => <mesh key={`leg-${x}`} position={[x, 0.32, 0]} material={WOOD}>
        <cylinderGeometry args={[0.075, 0.085, 0.3, 7]} />
      </mesh>)}

      <mesh position={[0, 0.78, 0]} material={WOOD_LIGHT}>
        <cylinderGeometry args={[0.24, 0.3, 0.78, 12]} />
      </mesh>
      <mesh position={[0, 1.1, 0]} material={WOOD_LIGHT}>
        <cylinderGeometry args={[0.13, 0.15, 0.16, 10]} />
      </mesh>
      <mesh position={[0, 1.36, 0]} material={WOOD_LIGHT}>
        <sphereGeometry args={[0.255, 14, 12]} />
      </mesh>

      <mesh position={[0, 1.52, 0]} material={VERMILION}>
        <coneGeometry args={[0.12, 0.2, 8]} />
      </mesh>
      <mesh position={[0, 1.43, 0]} rotation={[Math.PI / 2, 0, 0]} material={VERMILION}>
        <torusGeometry args={[0.245, 0.022, 6, 18]} />
      </mesh>

      {[-0.09, 0.09].map((x) => <mesh key={`eye-${x}`} position={[x, 1.4, 0.235]} material={INK}>
        <sphereGeometry args={[0.034, 8, 8]} />
      </mesh>)}
      <mesh position={[0, 1.3, 0.25]} material={VERMILION}>
        <boxGeometry args={[0.09, 0.028, 0.02]} />
      </mesh>

      <group ref={leftArm} position={[-0.27, 1.02, 0]}>
        <mesh position={[0, -0.2, 0]} material={WOOD_LIGHT}>
          <cylinderGeometry args={[0.052, 0.06, 0.44, 7]} />
        </mesh>
        <mesh position={[0, -0.44, 0]} material={WOOD}>
          <sphereGeometry args={[0.075, 8, 7]} />
        </mesh>
      </group>
      <group ref={rightArm} position={[0.27, 1.02, 0]}>
        <mesh position={[0, -0.2, 0]} material={WOOD_LIGHT}>
          <cylinderGeometry args={[0.052, 0.06, 0.44, 7]} />
        </mesh>
        <mesh position={[0, -0.44, 0]} material={WOOD}>
          <sphereGeometry args={[0.075, 8, 7]} />
        </mesh>
      </group>

      <mesh position={[0, 0.82, 0.27]} material={VERMILION}>
        <torusGeometry args={[0.135, 0.022, 6, 18]} />
      </mesh>
      <mesh position={[0, 0.82, 0.28]} material={GOLD}>
        <circleGeometry args={[0.055, 12]} />
      </mesh>
    </group>
  </group>;
}

function TargetHud({ hp, fireMode, question, mobile }: { hp: number; fireMode: boolean; question: DojoHudQuestion; mobile?: boolean }) {
  const { locale, t } = useI18n();
  if (hp <= 0) return null;
  const hpPercent = Math.max(0, Math.min(100, hp));
  return <Html position={[0, mobile ? 3.15 : 2.8, -2.35]} center distanceFactor={mobile ? 3.6 : 6.2} zIndexRange={[30, 0]} style={{ pointerEvents: 'none' }}>
    <div className={`dojo-target-hud ${locale === 'en' ? 'is-en' : ''}`}>
      <div className="dojo-hp-row">
        <span className="dojo-hp-tag">HP</span>
        <div className="dojo-hp-track"><i style={{ width: `${hpPercent}%` }} /></div>
        <strong>{hp}</strong>
      </div>
      <div className={`dojo-question-plaque ${fireMode ? 'is-fire' : ''} ${locale === 'en' ? 'is-en' : ''}`}>
        <span className="dojo-plaque-kicker">{t('動詞鍛造題目')}</span>
        <div className="dojo-plaque-main">
          <span className="dojo-plaque-bracket">【</span>
          <b lang="ja" className="font-jp">{question.dictionary}</b>
          <span className="dojo-plaque-form">→ {question.formLabel}</span>
          <span className="dojo-plaque-bracket">】</span>
        </div>
        <small><span lang="ja" className="font-jp">{question.reading}</span>・{question.meaning}</small>
      </div>
      {fireMode && <div className="dojo-fire-badge">{t("🔥 火焰紙飛機 · 傷害 -25")}</div>}
    </div>
  </Html>;
}

function PaperPlane({ shot, fireMode, impactKey }: { shot: DojoShot | null; fireMode: boolean; impactKey: number }) {
  const plane = useRef<THREE.Group>(null);
  const flame = useRef<THREE.Mesh>(null);
  const burst = useRef<THREE.Points>(null);
  const burstAge = useRef(1);
  const burstVelocity = useRef(new Float32Array(BURST_COUNT * 3));

  const planeMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#fdf7e6',
    roughness: 0.62,
    metalness: 0.04,
    flatShading: true,
    side: THREE.DoubleSide,
  }), []);

  const trailGeometry = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(TRAIL_POINTS * 3), 3));
    return geometry;
  }, []);

  const trailMaterial = useMemo(() => new THREE.LineBasicMaterial({
    color: '#fff7e2',
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }), []);

  const trail = useMemo(() => {
    const line = new THREE.Line(trailGeometry, trailMaterial);
    line.frustumCulled = false;
    line.renderOrder = 2;
    return line;
  }, [trailGeometry, trailMaterial]);

  const burstGeometry = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(BURST_COUNT * 3), 3));
    return geometry;
  }, []);

  const burstMaterial = useMemo(() => new THREE.PointsMaterial({
    color: '#ffd25e',
    size: 0.085,
    transparent: true,
    opacity: 1,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }), []);

  useEffect(() => {
    if (impactKey <= 0 || !burst.current) return;
    const attribute = burst.current.geometry.getAttribute('position') as THREE.BufferAttribute;
    const array = attribute.array as Float32Array;
    const velocities = burstVelocity.current;
    for (let index = 0; index < BURST_COUNT; index += 1) {
      array[index * 3] = HIT_TARGET.x + (Math.random() - 0.5) * 0.16;
      array[index * 3 + 1] = HIT_TARGET.y + (Math.random() - 0.5) * 0.16;
      array[index * 3 + 2] = HIT_TARGET.z + (Math.random() - 0.5) * 0.16;
      velocities[index * 3] = (Math.random() - 0.5) * 2.6;
      velocities[index * 3 + 1] = Math.random() * 2.8 + 0.3;
      velocities[index * 3 + 2] = (Math.random() - 0.5) * 2.2;
    }
    attribute.needsUpdate = true;
    burstAge.current = 0;
    burst.current.visible = true;
    burstMaterial.opacity = 1;
  }, [impactKey, burstMaterial]);

  useEffect(() => () => {
    planeMaterial.dispose();
    trailGeometry.dispose();
    trailMaterial.dispose();
    burstGeometry.dispose();
    burstMaterial.dispose();
  }, [planeMaterial, trailGeometry, trailMaterial, burstGeometry, burstMaterial]);

  useFrame((_, delta) => {
    const now = performance.now();
    const group = plane.current;
    const step = Math.min(delta, 0.05);

    planeMaterial.emissive.set(fireMode ? '#ff5a00' : '#000000');
    planeMaterial.emissiveIntensity = fireMode ? 0.95 + Math.sin(now / 90) * 0.3 : 0;
    if (flame.current) {
      const pulse = 1 + Math.sin(now / 70) * 0.16;
      flame.current.scale.set(pulse, 0.9 + Math.sin(now / 55) * 0.12, pulse);
    }

    if (group) {
      if (!shot) {
        const time = now / 1000;
        group.visible = true;
        group.position.set(
          PLANE_IDLE.x + Math.sin(time * 0.8) * 0.035,
          PLANE_IDLE.y + Math.sin(time * 1.7) * 0.055,
          PLANE_IDLE.z,
        );
        group.rotation.set(0, Math.PI + Math.sin(time * 0.7) * 0.09, Math.sin(time * 1.15) * 0.05);
        trailMaterial.opacity = 0;
      } else if (shot.kind === 'hit') {
        const t = Math.min(1, (now - shot.start) / 1000 / HIT_DURATION);
        hitPoint(_planePos, t);
        group.position.copy(_planePos);
        if (t < 1) {
          hitTangent(_tangent, t).normalize();
          _lookAt.copy(_planePos).add(_tangent);
          group.lookAt(_lookAt);
          group.rotateZ(Math.sin(t * 22) * 0.16);
          group.visible = true;
        } else {
          group.visible = false;
        }
        updateTrail(t, shot.kind);
      } else {
        const t = Math.min(1, (now - shot.start) / 1000 / MISS_DURATION);
        missPoint(_planePos, t);
        group.position.copy(_planePos);
        const dive = Math.max(0, (t - 0.35) / 0.65);
        group.rotation.set(0.12 + dive * 1.3, Math.PI + t * 3.4, Math.sin(t * 9) * 0.4 + dive * 0.9);
        group.visible = true;
        updateTrail(t, shot.kind);
      }
    }

    if (burst.current && burst.current.visible) {
      burstAge.current += step;
      const age = burstAge.current;
      if (age >= 0.95) {
        burst.current.visible = false;
      } else {
        const attribute = burst.current.geometry.getAttribute('position') as THREE.BufferAttribute;
        const array = attribute.array as Float32Array;
        const velocities = burstVelocity.current;
        for (let index = 0; index < BURST_COUNT; index += 1) {
          velocities[index * 3 + 1] -= 5.2 * step;
          array[index * 3] += velocities[index * 3] * step;
          array[index * 3 + 1] += velocities[index * 3 + 1] * step;
          array[index * 3 + 2] += velocities[index * 3 + 2] * step;
        }
        attribute.needsUpdate = true;
        burstMaterial.opacity = Math.max(0, 1 - age / 0.95);
      }
    }
  });

  function updateTrail(t: number, kind: DojoShot['kind']) {
    const attribute = trailGeometry.getAttribute('position') as THREE.BufferAttribute;
    const array = attribute.array as Float32Array;
    for (let index = 0; index < TRAIL_POINTS; index += 1) {
      const point = Math.max(0, t - index * 0.022);
      if (kind === 'hit') hitPoint(_trailPoint, point);
      else missPoint(_trailPoint, point);
      array[index * 3] = _trailPoint.x;
      array[index * 3 + 1] = _trailPoint.y;
      array[index * 3 + 2] = _trailPoint.z;
    }
    attribute.needsUpdate = true;
    trailMaterial.opacity = t >= 1 ? 0 : kind === 'hit' ? 0.82 : 0.5;
  }

  return <>
    <group ref={plane} scale={0.95}>
      <mesh geometry={PLANE_GEOMETRY} material={planeMaterial} />
      <mesh position={[0, 0.025, 0.06]} material={VERMILION}>
        <boxGeometry args={[0.03, 0.012, 0.42]} />
      </mesh>
      <mesh ref={flame} position={[0, 0, -0.4]} rotation={[-Math.PI / 2, 0, 0]} visible={fireMode}>
        <coneGeometry args={[0.1, 0.44, 7]} />
        <meshBasicMaterial color="#ff8a1e" transparent opacity={0.78} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      <pointLight position={[0, 0, 0]} intensity={fireMode ? 7 : 0} distance={5} decay={2} color="#ff7a1a" />
    </group>
    <primitive object={trail} />
    <points ref={burst} geometry={burstGeometry} material={burstMaterial} visible={false} />
  </>;
}

export default function VerbDojoScene({ mobile, shot, impactKey, hp, fireMode, question }: VerbDojoSceneProps) {
  const pageHidden = usePageHidden();
  return <Canvas
    className="verb-dojo-canvas"
    frameloop={pageHidden ? 'never' : 'always'}
    dpr={canvasDpr(mobile)}
    gl={canvasGl(mobile)}
    onCreated={guardWebGLContext}
    camera={{ position: [0, 1.58, 4.5], fov: 44, near: 0.1, far: 50 }}
  >
    <SceneResourceCleanup keepMaterials={DOJO_SHARED_MATERIALS} keepGeometries={DOJO_SHARED_GEOMETRIES} />
    <color attach="background" args={['#2a1c12']} />
    <fog attach="fog" args={['#2a1c12', 8, 24]} />

    <ambientLight intensity={0.6} />
    <hemisphereLight args={['#ffe4bb', '#4a3222', 0.65]} />
    <directionalLight position={[3.5, 6, 5]} intensity={1.15} color="#fff1d6" />
    <directionalLight position={[-4, 3, -2]} intensity={0.35} color="#ffb87a" />
    <pointLight position={[0, 2.7, 0.6]} intensity={7} distance={11} decay={2} color="#ffb765" />

    <CameraRig />
    <DojoRoom />
    <WoodenPuppet impactKey={impactKey} />
    <TargetHud hp={hp} fireMode={fireMode} question={question} mobile={mobile} />
    <PaperPlane shot={shot} fireMode={fireMode} impactKey={impactKey} />
  </Canvas>;
}

'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import type { LoveNpcSpec } from '../../../data/love/npcs';
import { useI18n } from '../../../i18n';
import { getLoveGroundHeight, isLoveBlocked, resolveLoveWalk } from './loveLayout';

type LoveNpcProps = {
  npc: LoveNpcSpec;
  night: boolean;
  playerRef: React.MutableRefObject<THREE.Vector3>;
  npcPositionsRef: React.MutableRefObject<Record<string, { x: number; z: number }>>;
  talking?: boolean;
  onSelect: (npc: LoveNpcSpec) => void;
};

function lerpAngle(from: number, to: number, alpha: number) {
  let diff = ((to - from + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return from + diff * alpha;
}

/** 外部 GLB 熱插拔：檔案存在就顯示模型，404／解析失敗則降級為色票名牌。 */
export default function LoveNpc({ npc, night, playerRef, npcPositionsRef, talking = false, onSelect }: LoveNpcProps) {
  const { t } = useI18n();
  const [model, setModel] = useState<THREE.Group | null>(null);
  const [failed, setFailed] = useState(false);
  const group = useRef<THREE.Group>(null);
  const groundOffset = npc.groundOffset ?? 0;
  const groundY = getLoveGroundHeight(npc.position[0], npc.position[1]) + groundOffset;
  const homeY = groundY;
  const ai = useRef({
    x: npc.position[0],
    z: npc.position[1],
    yaw: npc.rotation,
    mode: 'idle' as 'idle' | 'walk' | 'talk',
    timer: 1.2 + Math.random() * 2.2,
    targetX: npc.position[0],
    targetZ: npc.position[1],
    lookYaw: npc.rotation,
  });

  useEffect(() => {
    npcPositionsRef.current[npc.id] = { x: npc.position[0], z: npc.position[1] };
  }, [npc.id, npc.position, npcPositionsRef]);

  useEffect(() => {
    let disposed = false;
    const loader = new GLTFLoader();
    const draco = new DRACOLoader();
    draco.setDecoderPath('/draco/');
    loader.setDRACOLoader(draco);
    let loaded: THREE.Group | null = null;

    loader.load(
      `/models/love/${npc.id}.glb`,
      (gltf) => {
        if (disposed) {
          disposeObject(gltf.scene);
          return;
        }
        const root = gltf.scene;
        optimizeNpcMaterials(root, night, npc.id);
        const box = new THREE.Box3().setFromObject(root);
        const size = box.getSize(new THREE.Vector3());
        const scale = size.y > 0.001 ? 1.85 / size.y : 1;
        root.scale.setScalar(scale);
        root.updateMatrixWorld(true);
        const scaledBox = new THREE.Box3().setFromObject(root);
        const scaledCenter = scaledBox.getCenter(new THREE.Vector3());
        root.position.set(-scaledCenter.x, -scaledBox.min.y - 0.015, -scaledCenter.z);
        loaded = root;
        setModel(root);
      },
      undefined,
      () => {
        if (!disposed) setFailed(true);
      },
    );

    return () => {
      disposed = true;
      draco.dispose();
      if (loaded) disposeObject(loaded);
    };
  }, [npc.id]);

  useEffect(() => {
    if (model) optimizeNpcMaterials(model, night, npc.id);
  }, [model, night, npc.id]);

  useFrame(({ clock }, delta) => {
    if (!group.current) return;
    const dt = Math.min(delta, 0.1);
    const s = ai.current;
    const dxP = playerRef.current.x - s.x;
    const dzP = playerRef.current.z - s.z;
    const distP = Math.hypot(dxP, dzP);
    let walkBob = 0;

    if (talking || distP < 3.2) {
      s.mode = 'talk';
      const facePlayer = Math.atan2(dxP, dzP);
      s.yaw = lerpAngle(s.yaw, facePlayer, 1 - Math.exp(-dt * 8));
    } else {
      if (s.mode === 'talk') {
        s.mode = 'idle';
        s.timer = 1.6 + Math.random() * 2.0;
        s.lookYaw = s.yaw;
      }
      if (s.mode === 'idle') {
        s.timer -= dt;
        s.yaw = lerpAngle(s.yaw, s.lookYaw, 1 - Math.exp(-dt * 3));
        if (s.timer <= 0) {
          const roamRadius = npc.id === 'reina' ? 3.2 : 4.8;
          let picked = false;
          for (let attempt = 0; attempt < 6; attempt++) {
            const angle = Math.random() * Math.PI * 2;
            const dist = 1.4 + Math.random() * (roamRadius - 1.4);
            const cx = npc.position[0] + Math.cos(angle) * dist;
            const cz = npc.position[1] + Math.sin(angle) * dist;
            if (!isLoveBlocked(cx, cz) && Math.abs(getLoveGroundHeight(cx, cz) + groundOffset - homeY) < 0.8) {
              s.targetX = cx;
              s.targetZ = cz;
              s.mode = 'walk';
              s.timer = 4.5;
              picked = true;
              break;
            }
          }
          if (!picked) {
            s.lookYaw = s.yaw + (Math.random() - 0.5) * 1.8;
            s.timer = 2.0 + Math.random() * 2.2;
          }
        }
      } else if (s.mode === 'walk') {
        s.timer -= dt;
        const dx = s.targetX - s.x;
        const dz = s.targetZ - s.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 0.25 || s.timer <= 0) {
          s.mode = 'idle';
          s.timer = 2.5 + Math.random() * 3.5;
          s.lookYaw = s.yaw + (Math.random() - 0.5) * 1.5;
        } else {
          const speed = 1.15;
          const next = resolveLoveWalk(s.x, s.z, s.x + (dx / dist) * speed * dt, s.z + (dz / dist) * speed * dt);
          if (Math.hypot(next.x - s.x, next.z - s.z) < 0.002 || Math.abs(getLoveGroundHeight(next.x, next.z) + groundOffset - homeY) > 0.8) {
            s.mode = 'idle';
            s.timer = 2.0 + Math.random() * 2.5;
            s.lookYaw = s.yaw + (Math.random() - 0.5) * 2.0;
          } else {
            s.x = next.x;
            s.z = next.z;
            const walkYaw = Math.atan2(dx, dz);
            s.yaw = lerpAngle(s.yaw, walkYaw, 1 - Math.exp(-dt * 7));
            walkBob = Math.abs(Math.sin(clock.elapsedTime * 7.5)) * 0.03;
          }
        }
      }
    }

    const y = getLoveGroundHeight(s.x, s.z) + groundOffset;
    group.current.position.set(s.x, y + walkBob, s.z);
    group.current.rotation.y = s.yaw;
    npcPositionsRef.current[npc.id] = { x: s.x, z: s.z };
  });

  const heartGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0.32);
    shape.bezierCurveTo(0, 0.5, 0.34, 0.58, 0.34, 0.3);
    shape.bezierCurveTo(0.34, 0.06, 0.05, -0.12, 0, -0.32);
    shape.bezierCurveTo(-0.05, -0.12, -0.34, 0.06, -0.34, 0.3);
    shape.bezierCurveTo(-0.34, 0.58, 0, 0.5, 0, 0.32);
    return new THREE.ExtrudeGeometry(shape, { depth: 0.08, bevelEnabled: false });
  }, []);

  return <group
    ref={group}
    position={[npc.position[0], groundY, npc.position[1]]}
    rotation={[0, npc.rotation, 0]}
    onClick={(event) => {
      event.stopPropagation();
      const s = ai.current;
      s.yaw = Math.atan2(playerRef.current.x - s.x, playerRef.current.z - s.z);
      if (group.current) group.current.rotation.y = s.yaw;
      onSelect(npc);
    }}
    onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
    onPointerOut={() => { document.body.style.cursor = ''; }}
  >
    <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.52, 0.72, 24]} />
      <meshBasicMaterial color={night ? '#ffd79a' : '#ffd6e0'} transparent opacity={0.55} depthWrite={false} toneMapped={false} />
    </mesh>
    <mesh position={[0, 0.9, 0]} visible={false}>
      <capsuleGeometry args={[0.42, 1.1, 4, 8]} />
      <meshBasicMaterial transparent opacity={0} />
    </mesh>

    {model
      ? <primitive object={model} />
      : <PlaceholderMarker npc={npc} failed={failed} night={night} />}

    {/* 專屬柔和正面補光燈，確保鳥居下或夜間臉部與服裝粉嫩明亮不背光 */}
    <pointLight
      position={[0, 1.45, 1.45]}
      color={night ? '#ffe4d6' : '#fff4eb'}
      intensity={npc.id === 'shion' ? (night ? 2.4 : 2.0) : (night ? 3.2 : 2.8)}
      distance={5.5}
      decay={2}
    />

    <FloatingHearts geometry={heartGeometry} palette={npc.palette} night={night} />

    <Html position={[0, 2.65, 0]} center distanceFactor={11} zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
      <button
        type="button"
        className={`love-npc-label ${night ? 'is-night' : ''}`}
        style={{ ['--npc-primary' as string]: npc.palette.primary, ['--npc-accent' as string]: npc.palette.accent }}
        onClick={(event) => { event.stopPropagation(); onSelect(npc); }}
      >
        <span className="love-npc-label-name">{npc.name}</span>
        <span className="love-npc-label-role">{t(npc.role)}</span>
        <span className="love-npc-label-heart" aria-hidden="true">♥</span>
      </button>
    </Html>
  </group>;
}

function PlaceholderMarker({ npc, failed, night }: { npc: LoveNpcSpec; failed: boolean; night: boolean }) {
  const { t } = useI18n();
  return <group>
    <mesh position={[0, 0.18, 0]} castShadow>
      <cylinderGeometry args={[0.42, 0.5, 0.36, 12]} />
      <meshStandardMaterial color={npc.palette.accent} roughness={0.7} />
    </mesh>
    <mesh position={[0, 1.0, 0]} castShadow>
      <cylinderGeometry args={[0.3, 0.38, 1.15, 10]} />
      <meshStandardMaterial color={npc.palette.primary} roughness={0.75} />
    </mesh>
    <mesh position={[0, 1.78, 0]} castShadow>
      <sphereGeometry args={[0.31, 14, 12]} />
      <meshStandardMaterial color={npc.palette.primary} roughness={0.7} />
    </mesh>
    <mesh position={[0, 1.94, -0.02]} castShadow>
      <sphereGeometry args={[0.32, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
      <meshStandardMaterial color={npc.palette.hair} roughness={0.8} />
    </mesh>
    <mesh position={[0, 1.28, 0.32]}>
      <planeGeometry args={[0.5, 0.3]} />
      <meshStandardMaterial color={night ? '#ffd79a' : '#fff6ea'} emissive={night ? '#ffb066' : '#000000'} emissiveIntensity={night ? 0.6 : 0} />
    </mesh>
    <Html position={[0, 0.62, 0.55]} center distanceFactor={12} zIndexRange={[15, 0]} style={{ pointerEvents: 'none' }}>
      <span className={`love-npc-badge ${night ? 'is-night' : ''}`} style={{ ['--npc-accent' as string]: npc.palette.accent }}>
        {failed ? t('模型待上傳 ·') : t('模型載入中 ·')} {npc.name}
      </span>
    </Html>
  </group>;
}

function FloatingHearts({ geometry, palette, night }: {
  geometry: THREE.BufferGeometry;
  palette: LoveNpcSpec['palette'];
  night: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    group.current.children.forEach((child, index) => {
      const phase = clock.elapsedTime * 0.9 + index * 1.7;
      child.position.y = 1.4 + index * 0.42 + Math.sin(phase) * 0.14;
      child.position.x = Math.sin(phase * 0.7) * (0.3 + index * 0.08);
      child.rotation.y = Math.sin(phase * 0.5) * 0.5;
    });
  });
  return <group ref={group}>
    {[0, 1, 2].map((index) => <mesh key={index} geometry={geometry} scale={0.26 - index * 0.04}>
      <meshStandardMaterial
        color={index % 2 ? '#ff9fba' : palette.accent}
        emissive={night ? '#ff7fa8' : '#e0607f'}
        emissiveIntensity={night ? 0.9 : 0.35}
        transparent
        opacity={0.9}
        roughness={0.4}
      />
    </mesh>)}
  </group>;
}

function optimizeNpcMaterials(root: THREE.Object3D, night: boolean, npcId: string) {
  const boostWarm = npcId !== 'shion';
  const emissiveTint = boostWarm ? '#fff0e6' : '#fff4f7';
  const texIntensity = boostWarm ? (night ? 0.36 : 0.38) : (night ? 0.24 : 0.28);
  const flatIntensity = boostWarm ? (night ? 0.22 : 0.24) : (night ? 0.14 : 0.16);
  root.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const material of materials) {
      if (!(material instanceof THREE.MeshStandardMaterial)) continue;
      material.roughness = THREE.MathUtils.clamp(material.roughness * 0.76, 0.42, 0.76);
      material.metalness = Math.min(material.metalness ?? 0, 0.08);
      if (material.map) {
        material.emissiveMap = material.map;
        material.emissive = new THREE.Color(emissiveTint);
        material.emissiveIntensity = texIntensity;
      } else if (!material.emissiveMap && material.color.getHex() > 0x050505) {
        material.emissive = material.color.clone().lerp(new THREE.Color(emissiveTint), 0.35);
        material.emissiveIntensity = flatIntensity;
      }
      material.needsUpdate = true;
    }
  });
}

function disposeObject(root: THREE.Object3D) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  root.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) geometries.add(mesh.geometry);
    const material = mesh.material;
    if (Array.isArray(material)) material.forEach((entry) => materials.add(entry));
    else if (material) materials.add(material);
  });
  geometries.forEach((geometry) => geometry.dispose());
  materials.forEach((material) => material.dispose());
}

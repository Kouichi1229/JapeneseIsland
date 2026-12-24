'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import type { LoveNpcSpec } from '../../../data/love/npcs';
import { useI18n } from '../../../i18n';
import { getLoveGroundHeight } from './loveLayout';

type LoveNpcProps = {
  npc: LoveNpcSpec;
  night: boolean;
  onSelect: (npc: LoveNpcSpec) => void;
};

/** 外部 GLB 熱插拔：檔案存在就顯示模型，404／解析失敗則降級為色票名牌。 */
export default function LoveNpc({ npc, night, onSelect }: LoveNpcProps) {
  const { t } = useI18n();
  const [model, setModel] = useState<THREE.Group | null>(null);
  const [failed, setFailed] = useState(false);
  const group = useRef<THREE.Group>(null);
  const groundY = getLoveGroundHeight(npc.position[0], npc.position[1]);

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
        optimizeNpcMaterials(root, night);
        const box = new THREE.Box3().setFromObject(root);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const scale = size.y > 0.001 ? 1.72 / size.y : 1;
        root.scale.setScalar(scale);
        root.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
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
    if (model) optimizeNpcMaterials(model, night);
  }, [model, night]);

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
    onClick={(event) => { event.stopPropagation(); onSelect(npc); }}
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
      position={[0, 1.55, 1.45]}
      color={night ? '#ffe4d6' : '#fff4eb'}
      intensity={night ? 2.4 : 2.0}
      distance={5.5}
      decay={2}
    />

    <FloatingHearts geometry={heartGeometry} palette={npc.palette} night={night} />

    <Html position={[0, 2.25, 0]} center distanceFactor={11} zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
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

function optimizeNpcMaterials(root: THREE.Object3D, night: boolean) {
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
        material.emissive = new THREE.Color('#fff4f7');
        material.emissiveIntensity = night ? 0.24 : 0.28;
      } else if (!material.emissiveMap && material.color.getHex() > 0x050505) {
        material.emissive = material.color.clone().lerp(new THREE.Color('#fff4f7'), 0.35);
        material.emissiveIntensity = night ? 0.14 : 0.16;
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

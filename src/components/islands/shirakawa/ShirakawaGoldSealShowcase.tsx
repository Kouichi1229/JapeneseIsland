'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  SHIRAKAWA_GOLD_SEAL_PARTICLE_COUNT,
  shirakawaGoldSealHoldPose,
  shirakawaGoldSealParticles,
  shirakawaGoldSealReveal,
} from '../../../features/shirakawa/engine/shirakawaGoldSealShowcase';

/**
 * 村長頒獎演出：玩家雙手捧在胸口前方的金色八角「合掌達人印章」＋金粉與雪花紙吹雪。
 *
 * 印章是純幾何（八角金箔圓牌＋合掌屋山牆浮雕＋外圈金環），慢速自轉微光；
 * 位置、傾角與浮現比例全部讀 `shirakawaGoldSealHoldPose` 的純函式，
 * 一律留在木亭屋簷下，不會再高舉過頭插穿亭頂。
 * 粒子位置由 `shirakawaGoldSealParticles` 算出，元件只寫入 transform。
 */
export default function ShirakawaGoldSealShowcase({ elapsed }: { elapsed: number }) {
  const seal = useRef<THREE.Group>(null);
  const particles = useRef<THREE.Group>(null);

  const starGeometry = useMemo(() => new THREE.OctahedronGeometry(1, 0), []);
  const snowGeometry = useMemo(() => new THREE.CircleGeometry(1, 6), []);
  const goldMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#F4C948',
    metalness: 0.92,
    roughness: 0.24,
    emissive: '#8A5A00',
    emissiveIntensity: 0.55,
  }), []);
  const reliefMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#FFE9A6',
    metalness: 0.85,
    roughness: 0.3,
    emissive: '#7A4A00',
    emissiveIntensity: 0.45,
  }), []);
  const glowMaterial = useMemo(() => new THREE.MeshBasicMaterial({
    color: '#FFD873',
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }), []);
  const starMaterial = useMemo(() => new THREE.MeshBasicMaterial({
    color: '#FFD86B',
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
  }), []);
  const snowMaterial = useMemo(() => new THREE.MeshBasicMaterial({
    color: '#EAF2FF',
    transparent: true,
    opacity: 0.8,
    depthWrite: false,
  }), []);

  useEffect(() => () => {
    starGeometry.dispose();
    snowGeometry.dispose();
    goldMaterial.dispose();
    reliefMaterial.dispose();
    glowMaterial.dispose();
    starMaterial.dispose();
    snowMaterial.dispose();
  }, [glowMaterial, goldMaterial, reliefMaterial, snowGeometry, snowMaterial, starGeometry, starMaterial]);

  useFrame(() => {
    const node = seal.current;
    if (node) {
      const pose = shirakawaGoldSealHoldPose(elapsed);
      node.position.set(...pose.position);
      node.rotation.set(...pose.rotation);
      node.scale.setScalar(Math.max(0.001, shirakawaGoldSealReveal(elapsed)));
    }

    const field = particles.current;
    if (!field) return;
    const data = shirakawaGoldSealParticles(elapsed);
    data.forEach((particle, index) => {
      const mesh = field.children[index] as THREE.Mesh | undefined;
      if (!mesh) return;
      mesh.visible = particle.opacity > 0.02;
      mesh.position.set(particle.x, particle.y, particle.z);
      mesh.scale.setScalar(Math.max(0.0001, particle.scale));
      mesh.rotation.z = particle.spin;
    });
    starMaterial.opacity = data[0]?.opacity ?? 0;
    snowMaterial.opacity = data[1]?.opacity ?? 0;
  });

  return <group>
    <group ref={seal}>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={goldMaterial} castShadow>
        <cylinderGeometry args={[0.2, 0.2, 0.05, 8]} />
      </mesh>
      <mesh position={[0, 0, 0.032]} material={reliefMaterial}>
        <torusGeometry args={[0.155, 0.011, 8, 32]} />
      </mesh>
      <mesh position={[-0.052, 0.018, 0.034]} rotation={[0, 0, Math.PI / 3]} material={reliefMaterial}>
        <boxGeometry args={[0.165, 0.024, 0.022]} />
      </mesh>
      <mesh position={[0.052, 0.018, 0.034]} rotation={[0, 0, -Math.PI / 3]} material={reliefMaterial}>
        <boxGeometry args={[0.165, 0.024, 0.022]} />
      </mesh>
      <mesh position={[0, -0.028, 0.034]} material={reliefMaterial}>
        <boxGeometry args={[0.19, 0.062, 0.02]} />
      </mesh>
      <mesh position={[0, 0, -0.02]} material={glowMaterial}>
        <sphereGeometry args={[0.34, 16, 12]} />
      </mesh>
    </group>

    <group ref={particles}>
      {Array.from({ length: SHIRAKAWA_GOLD_SEAL_PARTICLE_COUNT }, (_, index) => (index % 2 === 0
        ? <mesh key={`star-${index}`} geometry={starGeometry} material={starMaterial} />
        : <mesh key={`snow-${index}`} geometry={snowGeometry} material={snowMaterial} />))}
    </group>
  </group>;
}

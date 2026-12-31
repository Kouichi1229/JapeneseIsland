'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { CheerHandAnchors } from '../../world/CharacterModel';
import {
  SHIRAKAWA_GOLD_SEAL_PARTICLE_COUNT,
  shirakawaGoldSealParticles,
  shirakawaGoldSealReveal,
  shirakawaGoldSealSpin,
} from '../../../features/shirakawa/engine/shirakawaGoldSealShowcase';

/**
 * 村長頒獎演出：玩家雙手正上方懸浮的金色八角「合掌達人印章」＋金粉與雪花紙吹雪。
 *
 * 印章是純幾何（八角金箔圓牌＋合掌屋山牆浮雕＋外圈金環），慢速自轉微光；
 * 位置即時跟著 `CharacterModel` 的 `cheerHandsRef` 雙手錨點，不會浮在錯的位置。
 * 粒子位置全部由 `shirakawaGoldSealParticles` 的純函式算出，元件只寫入 transform。
 */
export default function ShirakawaGoldSealShowcase({
  elapsed,
  hands,
}: {
  elapsed: number;
  hands: React.MutableRefObject<CheerHandAnchors | null>;
}) {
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
    const anchors = hands.current;
    const node = seal.current;
    if (node) {
      const x = anchors ? (anchors.left.x + anchors.right.x) / 2 : 0;
      const y = anchors ? Math.max(anchors.left.y, anchors.right.y) + 0.42 : 1.66;
      node.position.set(x, y, 0.14);
      node.scale.setScalar(Math.max(0.001, shirakawaGoldSealReveal(elapsed)));
      node.rotation.z = shirakawaGoldSealSpin(elapsed) * 0.35;
      node.rotation.y = Math.sin(elapsed * 0.9) * 0.26;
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

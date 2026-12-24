'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export type KeepsakeId = 'haru' | 'momo' | 'ren' | 'kotoha' | 'reina' | 'shion';

export interface KeepsakeMeshProps {
  keepsakeId: KeepsakeId | null | undefined;
  isMoving?: boolean;
  scale?: number;
}

const MOUNT_OFFSETS: Record<KeepsakeId, [number, number, number]> = {
  haru: [0, 1.48, 0],
  momo: [0.22, 1.42, 0.24],
  ren: [0.28, 0.72, 0.14],
  kotoha: [-0.28, 0.72, 0.14],
  reina: [0, 0.98, 0.18],
  shion: [-0.14, 0.92, 0.22],
};

function buildKeepsakeGroup(id: KeepsakeId): THREE.Group {
  const g = new THREE.Group();
  const mat = (color: number, extra: THREE.MeshStandardMaterialParameters = {}) =>
    new THREE.MeshStandardMaterial({ color, ...extra });

  if (id === 'haru') {
    const vine = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.022, 8, 24), mat(0x65a30d, { roughness: 0.7 }));
    vine.rotation.x = Math.PI / 2;
    g.add(vine);
    const centerMat = mat(0xfacc15);
    const petalMat = mat(0xffffff);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const flower = new THREE.Group();
      flower.add(new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), centerMat));
      for (let p = 0; p < 5; p++) {
        const pa = (p / 5) * Math.PI * 2;
        const petal = new THREE.Mesh(new THREE.SphereGeometry(0.026, 6, 6), petalMat);
        petal.scale.set(1.3, 0.4, 0.8);
        petal.position.set(Math.cos(pa) * 0.045, 0, Math.sin(pa) * 0.045);
        flower.add(petal);
      }
      flower.position.set(Math.cos(a) * 0.32, 0.02, Math.sin(a) * 0.32);
      flower.rotation.set(0.3, -a, 0);
      g.add(flower);
    }
  } else if (id === 'momo') {
    g.add(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.025, 0.04), mat(0xf472b6, { metalness: 0.4 })));
    const berry = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.15, 12), mat(0xf43f5e, { roughness: 0.35 }));
    berry.rotation.z = Math.PI;
    berry.position.set(-0.05, -0.01, 0.03);
    const leaf = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.015, 0.03, 6), mat(0x22c55e));
    leaf.position.set(-0.05, 0.065, 0.03);
    const starMat = mat(0xfde047, { emissive: 0xfacc15, emissiveIntensity: 0.5 });
    const s1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.048, 0), starMat);
    s1.position.set(0.07, 0.02, 0.03);
    g.add(berry, leaf, s1);
  } else if (id === 'ren') {
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.65),
      new THREE.MeshPhysicalMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.72, side: THREE.DoubleSide })
    );
    dome.position.y = 0.04;
    const clapper = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), mat(0xfbbf24, { metalness: 0.8 }));
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 0.008), mat(0xe0f2fe));
    strip.position.y = -0.12;
    strip.name = 'swingPart';
    g.add(dome, clapper, strip);
  } else if (id === 'kotoha') {
    const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.05, 0.012, 28, 6, 2, 3), mat(0xdc2626));
    knot.position.y = 0.14;
    const swing = new THREE.Group();
    swing.name = 'swingPart';
    const bag = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.17, 0.035), mat(0xb91c1c, { roughness: 0.6 }));
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), mat(0xfde047, { metalness: 0.85 }));
    bell.position.y = -0.1;
    swing.add(bag, bell);
    g.add(knot, swing);
  } else if (id === 'reina') {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.02, 8, 24, Math.PI * 1.25), mat(0x3b0764, { metalness: 0.5 }));
    band.rotation.z = -Math.PI * 0.125;
    band.rotation.x = Math.PI * 0.35;
    g.add(band);
    const cupMat = mat(0x1e1b4b, { metalness: 0.6 });
    const glowMat = mat(0xc084fc, { emissive: 0xa855f7, emissiveIntensity: 0.95 });
    [-0.17, 0.17].forEach((x) => {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 14), cupMat);
      cup.rotation.z = Math.PI / 2;
      cup.position.set(x, -0.04, 0.03);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.01, 6, 16), glowMat);
      ring.rotation.y = Math.PI / 2;
      ring.position.set(x + (x > 0 ? 0.028 : -0.028), -0.04, 0.03);
      g.add(cup, ring);
    });
  } else if (id === 'shion') {
    const book = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.14, 0.03), mat(0x334155, { roughness: 0.4 }));
    const pages = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.125, 0.034), mat(0xf8fafc));
    pages.position.x = 0.008;
    const feather = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.2, 6), mat(0xe2e8f0, { metalness: 0.85, roughness: 0.2 }));
    feather.scale.set(1, 1, 0.2);
    feather.position.set(0.06, -0.025, 0.025);
    feather.rotation.z = -0.35;
    g.add(book, pages, feather);
  }
  return g;
}

export function KeepsakeAttachment({ keepsakeId, isMoving = false, scale = 1 }: KeepsakeMeshProps) {
  const rootRef = useRef<THREE.Group>(null);
  const model = useMemo(() => (keepsakeId ? buildKeepsakeGroup(keepsakeId) : null), [keepsakeId]);

  useEffect(() => {
    return () => {
      if (!model) return;
      model.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => m?.dispose());
        }
      });
    };
  }, [model]);

  useFrame(({ clock }) => {
    if (!rootRef.current || !keepsakeId) return;
    const t = clock.getElapsedTime();
    const swing = rootRef.current.getObjectByName('swingPart');
    if (swing) {
      swing.rotation.x = isMoving ? 0.32 + Math.sin(t * 10) * 0.2 : Math.sin(t * 2) * 0.05;
    }
    if (keepsakeId === 'haru') {
      rootRef.current.position.y = MOUNT_OFFSETS.haru[1] + Math.sin(t * 2.5) * 0.012;
    }
  });

  if (!keepsakeId || !model) return null;

  return (
    <group ref={rootRef} position={MOUNT_OFFSETS[keepsakeId]} scale={scale}>
      <primitive object={model} />
    </group>
  );
}

'use client';

import { Suspense, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import CharacterModel from '../world/CharacterModel';
import { guardWebGLContext } from '../../utils/threeResources';
import { createTeaShop3D, frameTeaShopCamera } from './art/TeaShop3D';
import { createDepthFog } from './art/SceneAtmosphere3D';
import type { CharacterAppearance } from '../../types';
import type { VocabRpgTheme } from '../../utils/vocabRpg/types';

const BACKGROUND: Record<VocabRpgTheme, string> = {
  'milk-tea': '#FEF3C7',
  'night-sea': '#0F172A',
};

function TeaShopCameraRig() {
  const camera = useThree((state) => state.camera);
  useLayoutEffect(() => {
    if (camera instanceof THREE.PerspectiveCamera) frameTeaShopCamera(camera);
  }, [camera]);
  return null;
}

function TeaShopScene({
  theme,
  appearance,
  celebration,
}: {
  theme: VocabRpgTheme;
  appearance: CharacterAppearance;
  celebration: number;
}) {
  const rig = useMemo(() => createTeaShop3D(theme), [theme]);
  const seen = useRef(celebration);
  useFrame(({ clock }) => {
    if (celebration !== seen.current) {
      seen.current = celebration;
      rig.celebrate(clock.elapsedTime);
    }
    rig.update(clock.elapsedTime);
  });
  useEffect(() => () => {
    rig.root.traverse((object) => {
      const mesh = object as unknown as { geometry?: { dispose(): void }; material?: { dispose(): void } | { dispose(): void }[] };
      mesh.geometry?.dispose();
      const material = mesh.material;
      if (Array.isArray(material)) material.forEach((entry) => entry.dispose());
      else material?.dispose();
    });
  }, [rig]);
  return (
    <>
      <primitive object={rig.root} />
      {/* 老闆 NPC：沿用既有小人素體，站在櫃檯後方的踏台上 */}
      <group position={[rig.npcAnchor.x, rig.npcAnchor.y, rig.npcAnchor.z]}>
        <Suspense fallback={null}>
          <CharacterModel appearance={appearance} scale={0.62} wave celebrate={celebration} />
        </Suspense>
      </group>
    </>
  );
}

/** 行前整備道具屋的 3D 攤位場景。 */
export default function TeaShopCanvas({
  theme,
  appearance,
  celebration = 0,
}: {
  theme: VocabRpgTheme;
  appearance: CharacterAppearance;
  celebration?: number;
}) {
  const isNight = theme === 'night-sea';
  const fog = useMemo(() => createDepthFog(theme), [theme]);
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop="always"
      camera={{ position: [0, 2.05, 5.8], fov: 44 }}
      gl={{ antialias: true, powerPreference: 'low-power' }}
      onCreated={guardWebGLContext}
    >
      <color attach="background" args={[BACKGROUND[theme]]} />
      <primitive object={fog} attach="fog" />
      <hemisphereLight args={['#BFDBFE', isNight ? '#1E3A8A' : '#FDE68A', isNight ? 0.45 : 0.72]} />
      <ambientLight intensity={isNight ? 0.4 : 0.58} color="#BFDBFE" />
      <directionalLight position={[3, 5, 4]} intensity={isNight ? 0.75 : 1.1} color="#FFF1D6" />
      <pointLight position={[0.9, 1.8, 1]} intensity={isNight ? 1.4 : 0.6} color="#F97316" />
      <pointLight position={[0, 1.35, 0.8]} intensity={isNight ? 0.9 : 0.45} color="#FDE68A" />
      <TeaShopCameraRig />
      <Suspense fallback={null}>
        <TeaShopScene theme={theme} appearance={appearance} celebration={celebration} />
      </Suspense>
    </Canvas>
  );
}

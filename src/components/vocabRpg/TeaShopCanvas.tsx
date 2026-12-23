'use client';

import { Suspense, useEffect, useLayoutEffect, useMemo } from 'react';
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

function TeaShopScene({ theme, appearance }: { theme: VocabRpgTheme; appearance: CharacterAppearance }) {
  const rig = useMemo(() => createTeaShop3D(theme), [theme]);
  useFrame(({ clock }) => rig.update(clock.elapsedTime));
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
      {/* 老闆 NPC：沿用既有小人素體站在櫃檯後方 */}
      <group position={[rig.npcAnchor.x, rig.npcAnchor.y, rig.npcAnchor.z]}>
        <Suspense fallback={null}>
          <CharacterModel appearance={appearance} scale={0.62} wave />
        </Suspense>
      </group>
    </>
  );
}

/** 行前整備茶屋的 3D 場景。 */
export default function TeaShopCanvas({ theme, appearance }: { theme: VocabRpgTheme; appearance: CharacterAppearance }) {
  const isNight = theme === 'night-sea';
  const fog = useMemo(() => createDepthFog(theme), [theme]);
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop="always"
      camera={{ position: [0, 2.1, 5.6], fov: 46 }}
      gl={{ antialias: true, powerPreference: 'low-power' }}
      onCreated={guardWebGLContext}
    >
      <color attach="background" args={[BACKGROUND[theme]]} />
      <primitive object={fog} attach="fog" />
      <hemisphereLight args={['#BFDBFE', isNight ? '#1E3A8A' : '#FDE68A', isNight ? 0.45 : 0.7]} />
      <ambientLight intensity={isNight ? 0.4 : 0.55} color="#BFDBFE" />
      <directionalLight position={[3, 5, 4]} intensity={isNight ? 0.75 : 1.05} color="#FFF1D6" />
      <pointLight position={[0.9, 1.8, 1]} intensity={isNight ? 1.4 : 0.55} color="#F97316" />
      <TeaShopCameraRig />
      <Suspense fallback={null}>
        <TeaShopScene theme={theme} appearance={appearance} />
      </Suspense>
    </Canvas>
  );
}

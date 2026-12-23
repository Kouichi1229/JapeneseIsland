'use client';

import { Suspense, useEffect, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import CharacterModel from '../world/CharacterModel';
import { guardWebGLContext } from '../../utils/threeResources';
import { createTeaShop3D } from './art/TeaShop3D';
import type { CharacterAppearance } from '../../types';
import type { VocabRpgTheme } from '../../utils/vocabRpg/types';

const BACKGROUND: Record<VocabRpgTheme, string> = {
  'milk-tea': '#E8E2D2',
  'night-sea': '#0B1220',
};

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
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop="always"
      camera={{ position: [0, 1.7, 5.2], fov: 42 }}
      gl={{ antialias: true, powerPreference: 'low-power' }}
      onCreated={guardWebGLContext}
    >
      <color attach="background" args={[BACKGROUND[theme]]} />
      <ambientLight intensity={theme === 'night-sea' ? 0.55 : 0.95} />
      <directionalLight position={[3, 5, 4]} intensity={theme === 'night-sea' ? 0.75 : 1} color="#FFF6E5" />
      <pointLight position={[0.9, 1.8, 1]} intensity={theme === 'night-sea' ? 1.4 : 0.5} color="#F97316" />
      <Suspense fallback={null}>
        <TeaShopScene theme={theme} appearance={appearance} />
      </Suspense>
    </Canvas>
  );
}

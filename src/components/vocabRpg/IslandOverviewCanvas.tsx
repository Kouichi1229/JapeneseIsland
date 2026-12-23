'use client';

import { Suspense, useEffect, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { guardWebGLContext } from '../../utils/threeResources';
import { createIslandOverview3D } from './art/IslandOverview3D';
import type { VocabRpgTheme } from '../../utils/vocabRpg/types';

const BACKGROUND: Record<VocabRpgTheme, string> = {
  'milk-tea': '#DFEDE4',
  'night-sea': '#0B1220',
};

function OverviewScene({ theme }: { theme: VocabRpgTheme }) {
  const rig = useMemo(() => createIslandOverview3D(theme), [theme]);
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
  return <primitive object={rig.root} />;
}

/** 章節地圖的浮空島全景（純程式碼幾何，無外部模型）。 */
export default function IslandOverviewCanvas({ theme }: { theme: VocabRpgTheme }) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop="always"
      camera={{ position: [0, 2.4, 6.4], fov: 40 }}
      gl={{ antialias: true, powerPreference: 'low-power' }}
      onCreated={guardWebGLContext}
    >
      <color attach="background" args={[BACKGROUND[theme]]} />
      <ambientLight intensity={theme === 'night-sea' ? 0.6 : 0.95} />
      <directionalLight position={[4, 6, 5]} intensity={theme === 'night-sea' ? 0.7 : 1} color="#FFF6E5" />
      <group position={[0, 0.4, 0]} rotation={[0, -0.5, 0]}>
        <Suspense fallback={null}>
          <OverviewScene theme={theme} />
        </Suspense>
      </group>
    </Canvas>
  );
}

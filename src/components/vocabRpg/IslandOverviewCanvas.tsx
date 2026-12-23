'use client';

import { Suspense, useEffect, useLayoutEffect, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { guardWebGLContext } from '../../utils/threeResources';
import { createIslandOverview3D, frameIslandCamera } from './art/IslandOverview3D';
import { createDepthFog } from './art/SceneAtmosphere3D';
import type { VocabRpgTheme } from '../../utils/vocabRpg/types';

const BACKGROUND: Record<VocabRpgTheme, string> = {
  'milk-tea': '#FEF3C7',
  'night-sea': '#0F172A',
};

function OverviewCameraRig() {
  const camera = useThree((state) => state.camera);
  useLayoutEffect(() => {
    if (camera instanceof THREE.PerspectiveCamera) frameIslandCamera(camera);
  }, [camera]);
  return null;
}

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
  const isNight = theme === 'night-sea';
  const fog = useMemo(() => createDepthFog(theme), [theme]);
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop="always"
      camera={{ position: [0, 2.9, 7.8], fov: 44 }}
      gl={{ antialias: true, powerPreference: 'low-power' }}
      onCreated={guardWebGLContext}
    >
      <color attach="background" args={[BACKGROUND[theme]]} />
      <primitive object={fog} attach="fog" />
      <hemisphereLight args={['#BFDBFE', isNight ? '#1E3A8A' : '#FDE68A', isNight ? 0.5 : 0.75]} />
      <ambientLight intensity={isNight ? 0.45 : 0.55} color="#BFDBFE" />
      <directionalLight position={[4, 6, 5]} intensity={isNight ? 0.7 : 1.05} color="#FFF1D6" />
      <OverviewCameraRig />
      <group position={[0, 0.4, 0]} rotation={[0, -0.5, 0]}>
        <Suspense fallback={null}>
          <OverviewScene theme={theme} />
        </Suspense>
      </group>
    </Canvas>
  );
}

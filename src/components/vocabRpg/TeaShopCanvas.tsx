'use client';

import { Suspense, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { guardWebGLContext, SceneResourceCleanup } from '../../utils/threeResources';
import { applyCanvasPixelRatio } from '../../utils/canvasQuality';
import { useMobileViewport } from '../../hooks/useMobileViewport';
import { usePageHidden } from '../../hooks/usePageVisibility';
import { useSoloWebGLCanvas } from './webglLifecycle';
import { createTeaShop3D, frameTeaShopCamera } from './art/TeaShop3D';
import { createDepthFog } from './art/SceneAtmosphere3D';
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

function TeaShopScene({ theme, celebration, mobile }: { theme: VocabRpgTheme; celebration: number; mobile: boolean }) {
  const rig = useMemo(() => createTeaShop3D(theme, mobile), [mobile, theme]);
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
  return <primitive object={rig.root} />;
}

/** 行前整備道具屋的 3D 攤位場景：掌櫃造型內建於 createTeaShop3D，不再沿用玩家外觀。 */
export default function TeaShopCanvas({
  theme,
  celebration = 0,
}: {
  theme: VocabRpgTheme;
  celebration?: number;
}) {
  const isNight = theme === 'night-sea';
  const active = useSoloWebGLCanvas();
  const hidden = usePageHidden();
  const mobile = useMobileViewport();
  const fog = useMemo(() => createDepthFog(theme), [theme]);
  if (!active) return <div className="vrpg-canvas-placeholder" aria-hidden="true" />;
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={hidden ? 'never' : 'always'}
      camera={{ position: [0, 2.05, 5.8], fov: 44 }}
      gl={{ antialias: !mobile, powerPreference: 'low-power' }}
      onCreated={(state) => {
        guardWebGLContext(state);
        applyCanvasPixelRatio(state.gl);
      }}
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
        <TeaShopScene theme={theme} celebration={celebration} mobile={mobile} />
      </Suspense>
      <SceneResourceCleanup />
    </Canvas>
  );
}

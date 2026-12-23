'use client';

import { Suspense, useEffect, useLayoutEffect, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { guardWebGLContext, SceneResourceCleanup } from '../../utils/threeResources';
import { applyCanvasPixelRatio, canvasShadowMapSize } from '../../utils/canvasQuality';
import { useMobileViewport } from '../../hooks/useMobileViewport';
import { usePageHidden } from '../../hooks/usePageVisibility';
import { useSoloWebGLCanvas } from './webglLifecycle';
import { createIslandHero3D, frameIslandCamera, type IslandHeroRig } from './art/IslandHero3D';
import { createDepthFog } from './art/SceneAtmosphere3D';
import type { VocabRpgTheme } from '../../utils/vocabRpg/types';

const BACKGROUND: Record<VocabRpgTheme, string> = {
  'milk-tea': '#FDF6E3',
  'night-sea': '#0F172A',
};

function HeroCameraRig() {
  const camera = useThree((state) => state.camera);
  useLayoutEffect(() => {
    if (camera instanceof THREE.PerspectiveCamera) frameIslandCamera(camera);
  }, [camera]);
  return null;
}

function HeroScene({ rig }: { rig: IslandHeroRig }) {
  useFrame(({ clock }) => rig.update(clock.elapsedTime));
  useEffect(() => () => {
    rig.root.traverse((object) => {
      const mesh = object as THREE.Mesh;
      mesh.geometry?.dispose();
      const material = mesh.material;
      const list = Array.isArray(material) ? material : material ? [material] : [];
      list.forEach((entry) => entry.dispose());
    });
  }, [rig]);
  return <primitive object={rig.root} />;
}

/** 章節地圖的 3D 單字冒險島浮空島全景（純程式碼幾何，無外部模型）。 */
export default function IslandOverviewCanvas({ theme }: { theme: VocabRpgTheme }) {
  const isNight = theme === 'night-sea';
  const active = useSoloWebGLCanvas();
  const hidden = usePageHidden();
  const mobile = useMobileViewport();
  const fog = useMemo(() => createDepthFog(theme), [theme]);
  const rig = useMemo(() => (active ? createIslandHero3D(theme, mobile) : null), [active, mobile, theme]);
  if (!active || !rig) return <div className="vrpg-canvas-placeholder" aria-hidden="true" />;
  return (
    <Canvas
      shadows="soft"
      dpr={[1, 1.5]}
      frameloop={hidden ? 'never' : 'always'}
      camera={{ position: [0, 3.4, 8.6], fov: 43 }}
      gl={{ antialias: !mobile, powerPreference: 'low-power' }}
      onCreated={(state) => {
        guardWebGLContext(state);
        applyCanvasPixelRatio(state.gl);
        state.gl.shadowMap.enabled = true;
        state.gl.shadowMap.type = mobile ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
      }}
    >
      <color attach="background" args={[BACKGROUND[theme]]} />
      <primitive object={fog} attach="fog" />
      <hemisphereLight args={['#BFDBFE', isNight ? '#1E1B4B' : '#FDE68A', isNight ? 0.55 : 0.75]} />
      <ambientLight intensity={isNight ? 0.35 : 0.45} color="#BFDBFE" />
      <directionalLight
        castShadow
        position={[5, 7, 6]}
        intensity={isNight ? 0.8 : 1.25}
        color="#FFF1D6"
        shadow-mapSize={[canvasShadowMapSize(mobile), canvasShadowMapSize(mobile)]}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
        shadow-camera-near={0.5}
        shadow-camera-far={28}
        shadow-bias={-0.0006}
      />
      <directionalLight position={[-4, 2.5, -3]} intensity={isNight ? 0.5 : 0.35} color={isNight ? '#64DFDF' : '#BAE6FD'} />
      <HeroCameraRig />
      <Suspense fallback={null}>
        <HeroScene rig={rig} />
      </Suspense>
      <SceneResourceCleanup />
    </Canvas>
  );
}

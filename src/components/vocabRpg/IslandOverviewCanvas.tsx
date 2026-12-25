'use client';

import { Suspense, useEffect, useLayoutEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { canvasShadowMapSize } from '../../utils/canvasQuality';
import { useMobileViewport } from '../../hooks/useMobileViewport';
import IslandCanvas from '../world/shared/IslandCanvas';
import { createIslandHero3D, frameIslandCamera } from './art/IslandHero3D';
import { createDepthFog } from './art/SceneAtmosphere3D';
import { chapterIslandThemeOf } from './art/islandHero/chapterIslandThemes';
import { CHAPTER_1_ID } from '../../data/vocabRpg/constants';
import type { VocabRpgTheme } from '../../utils/vocabRpg/types';

function HeroCameraRig() {
  const camera = useThree((state) => state.camera);
  useLayoutEffect(() => {
    if (camera instanceof THREE.PerspectiveCamera) frameIslandCamera(camera);
  }, [camera]);
  return null;
}

function HeroScene({ theme, mobile, chapterId }: { theme: VocabRpgTheme; mobile: boolean; chapterId: string }) {
  const rig = useMemo(() => createIslandHero3D(theme, mobile, chapterId), [chapterId, mobile, theme]);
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

export interface IslandOverviewCanvasProps {
  theme: VocabRpgTheme;
  /** 目前選取的章節；三章各自對應不同島型、天空與打光。 */
  chapterId?: string;
}

/** 章節地圖的 3D 單字冒險島浮空島全景（純程式碼幾何，無外部模型）。 */
export default function IslandOverviewCanvas({ theme, chapterId = CHAPTER_1_ID }: IslandOverviewCanvasProps) {
  const mobile = useMobileViewport();
  const themeDef = useMemo(() => chapterIslandThemeOf(chapterId), [chapterId]);
  const sky = themeDef.sky[theme];
  const light = themeDef.lighting[theme];
  const fog = useMemo(() => createDepthFog(theme, sky), [sky, theme]);
  return (
    <IslandCanvas
      profile="rpg"
      solo
      mobile={mobile}
      cleanup
      placeholderClassName="vrpg-canvas-placeholder"
      camera={{ position: [0, 3.4, 8.6], fov: 43 }}
    >
      <color attach="background" args={[light.background]} />
      <primitive object={fog} attach="fog" />
      <hemisphereLight args={[light.hemisphereSky, light.hemisphereGround, light.hemisphereIntensity]} />
      <ambientLight intensity={light.ambientIntensity} color={light.ambientColor} />
      <directionalLight
        castShadow
        position={[5, 7, 6]}
        intensity={light.keyIntensity}
        color={light.keyColor}
        shadow-mapSize={[canvasShadowMapSize(mobile), canvasShadowMapSize(mobile)]}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
        shadow-camera-near={0.5}
        shadow-camera-far={28}
        shadow-bias={-0.0006}
      />
      <directionalLight position={[-4, 2.5, -3]} intensity={light.rimIntensity} color={light.rimColor} />
      <HeroCameraRig />
      <Suspense fallback={null}>
        <HeroScene theme={theme} mobile={mobile} chapterId={chapterId} />
      </Suspense>
    </IslandCanvas>
  );
}

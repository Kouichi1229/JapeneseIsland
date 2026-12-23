'use client';

import React, { Suspense, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { guardWebGLContext, SceneResourceCleanup } from '../../utils/threeResources';
import { applyCanvasPixelRatio, canvasShadowMapSize, setLowDetailMode } from '../../utils/canvasQuality';
import { useMobileViewport } from '../../hooks/useMobileViewport';
import { usePageHidden } from '../../hooks/usePageVisibility';
import { useSoloWebGLCanvas } from './webglLifecycle';
import { BattleActors } from './BattleActors';
import { BattleCameraRig } from './BattleCameraRig';
import { BATTLE_CAMERA } from './art/BattleStage3D';
import { createDepthFog } from './art/SceneAtmosphere3D';
import type { YokaiId } from './art/Yokai3D';
import type { CharacterAppearance } from '../../types';
import type { BattleEnvironment, VocabRpgTheme } from '../../utils/vocabRpg/types';

export interface BattleStageCanvasProps {
  theme: VocabRpgTheme;
  env: BattleEnvironment;
  enemyId: YokaiId;
  appearance: CharacterAppearance;
  weaponId: string;
  attackPulse: number;
  hitPulse: number;
  ultimatePulse: number;
  wrongPulse: number;
  playerDefeated: boolean;
  enemyDefeated: boolean;
}

const BACKGROUND: Record<VocabRpgTheme, string> = {
  'milk-tea': '#FDF6E3',
  'night-sea': '#0F172A',
};

/** 3D 透視戰場：3/4 過肩鏡頭、PCFSoftShadowMap 柔影與雙向暖冷補光。 */
export default function BattleStageCanvas({
  theme,
  env,
  enemyId,
  appearance,
  weaponId,
  attackPulse,
  hitPulse,
  ultimatePulse,
  wrongPulse,
  playerDefeated,
  enemyDefeated,
}: BattleStageCanvasProps) {
  const isNight = theme === 'night-sea';
  const active = useSoloWebGLCanvas();
  const hidden = usePageHidden();
  const mobile = useMobileViewport();
  const fog = useMemo(() => createDepthFog(theme), [theme]);
  useMemo(() => setLowDetailMode(mobile), [mobile]);
  if (!active) return <div className="vrpg-canvas-placeholder" aria-hidden="true" />;
  return (
    <Canvas
      shadows="soft"
      dpr={[1, 1.5]}
      frameloop={hidden ? 'never' : 'always'}
      camera={{ position: [BATTLE_CAMERA.home.x, BATTLE_CAMERA.home.y, BATTLE_CAMERA.home.z], fov: BATTLE_CAMERA.fov }}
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
      <hemisphereLight args={['#BFDBFE', isNight ? '#1E1B4B' : '#FDE68A', isNight ? 0.5 : 0.7]} />
      <ambientLight intensity={isNight ? 0.32 : 0.42} color="#BFDBFE" />
      <directionalLight
        castShadow
        position={[4.5, 6.5, 4.8]}
        intensity={isNight ? 0.85 : 1.35}
        color="#FFF1D6"
        shadow-mapSize={[canvasShadowMapSize(mobile), canvasShadowMapSize(mobile)]}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-camera-near={0.5}
        shadow-camera-far={32}
        shadow-bias={-0.0006}
      />
      <directionalLight position={[-5, 3, -4.5]} intensity={isNight ? 0.55 : 0.4} color={isNight ? '#64DFDF' : '#BAE6FD'} />
      <BattleCameraRig attackPulse={attackPulse} ultimatePulse={ultimatePulse} />
      <Suspense fallback={null}>
        <BattleActors
          theme={theme}
          env={env}
          enemyId={enemyId}
          appearance={appearance}
          weaponId={weaponId}
          attackPulse={attackPulse}
          hitPulse={hitPulse}
          ultimatePulse={ultimatePulse}
          wrongPulse={wrongPulse}
          playerDefeated={playerDefeated}
          enemyDefeated={enemyDefeated}
        />
      </Suspense>
      <SceneResourceCleanup />
    </Canvas>
  );
}

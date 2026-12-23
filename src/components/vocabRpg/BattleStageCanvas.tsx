'use client';

import React, { Suspense, useLayoutEffect, useMemo } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { guardWebGLContext } from '../../utils/threeResources';
import { BattleActors } from './BattleActors';
import { frameBattleCamera } from './art/BattleStage3D';
import { createDepthFog } from './art/SceneAtmosphere3D';
import type { CharacterAppearance } from '../../types';
import type { YokaiId } from './art/Yokai3DFactory';
import type { VocabRpgTheme } from '../../utils/vocabRpg/types';

export interface BattleStageCanvasProps {
  theme: VocabRpgTheme;
  enemyId: YokaiId;
  appearance: CharacterAppearance;
  attackPulse: number;
  hitPulse: number;
  enemyDefeated: boolean;
  playerDefeated: boolean;
  combo: number;
  ultimatePulse: number;
  wrongPulse: number;
  crit: boolean;
}

const BACKGROUND: Record<VocabRpgTheme, string> = {
  'milk-tea': '#FEF3C7',
  'night-sea': '#0F172A',
};

/** 依 3D 舞台尺寸重設鏡頭距離與俯角，確保雙方與鳥居完整入鏡。 */
function BattleCameraRig() {
  const camera = useThree((state) => state.camera);
  useLayoutEffect(() => {
    if (camera instanceof THREE.PerspectiveCamera) frameBattleCamera(camera);
  }, [camera]);
  return null;
}

/**
 * 3D 戰場專屬 Canvas：直向窄螢幕（375px）獨立校準鏡頭，
 * 讓左側小人與右側妖怪都留在畫面中央偏下，左右各留安全邊距。
 */
export default function BattleStageCanvas(props: BattleStageCanvasProps) {
  const { theme } = props;
  const isNight = theme === 'night-sea';
  const fog = useMemo(() => createDepthFog(theme), [theme]);
  return (
    <Canvas
      dpr={[1, 1.6]}
      frameloop="always"
      camera={{ position: [0, 2.2, 6.8], fov: 50 }}
      gl={{ antialias: true, powerPreference: 'low-power' }}
      onCreated={guardWebGLContext}
    >
      <color attach="background" args={[BACKGROUND[theme]]} />
      <primitive object={fog} attach="fog" />
      <hemisphereLight args={['#BFDBFE', isNight ? '#1E3A8A' : '#FDE68A', isNight ? 0.45 : 0.65]} />
      <ambientLight intensity={isNight ? 0.4 : 0.5} color="#BFDBFE" />
      <directionalLight position={[3.5, 5.5, 4.5]} intensity={isNight ? 0.8 : 1.15} color="#FFF1D6" />
      <directionalLight position={[-4, 2, -3]} intensity={0.4} color={isNight ? '#64DFDF' : '#BAE6FD'} />
      <BattleCameraRig />
      <Suspense fallback={null}>
        <BattleActors {...props} />
      </Suspense>
    </Canvas>
  );
}

'use client';

import React, { Suspense, useLayoutEffect, useMemo } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { guardWebGLContext } from '../../utils/threeResources';
import { BattleActors } from './BattleActors';
import { frameBattleCamera } from './art/BattleStage3D';
import { createDepthFog } from './art/SceneAtmosphere3D';
import type { CharacterAppearance } from '../../types';
import type { VocabRpgTheme } from '../../utils/vocabRpg/types';

export interface BattleStageCanvasProps {
  theme: VocabRpgTheme;
  appearance: CharacterAppearance;
  attackPulse: number;
  playerDefeated: boolean;
}

const BACKGROUND: Record<VocabRpgTheme, string> = {
  'milk-tea': '#FEF3C7',
  'night-sea': '#0F172A',
};

/** 依寬幅舞台比例重算鏡頭，讓 3D 小人固定在左側三分之一。 */
function BattleCameraRig() {
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  useLayoutEffect(() => {
    if (camera instanceof THREE.PerspectiveCamera) {
      frameBattleCamera(camera, size.width / Math.max(size.height, 1));
    }
  }, [camera, size.height, size.width]);
  return null;
}

/** 3D 庭院戰場：只保留環境與玩家小人，妖怪由右側 SVG 立繪負責。 */
export default function BattleStageCanvas({ theme, appearance, attackPulse, playerDefeated }: BattleStageCanvasProps) {
  const isNight = theme === 'night-sea';
  const fog = useMemo(() => createDepthFog(theme), [theme]);
  return (
    <Canvas
      dpr={[1, 1.6]}
      frameloop="always"
      camera={{ position: [0, 2.05, 6.4], fov: 50 }}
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
        <BattleActors
          theme={theme}
          appearance={appearance}
          attackPulse={attackPulse}
          playerDefeated={playerDefeated}
        />
      </Suspense>
    </Canvas>
  );
}

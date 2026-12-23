'use client';

import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { guardWebGLContext } from '../../utils/threeResources';
import { BattleActors } from './BattleActors';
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
}

const BACKGROUND: Record<VocabRpgTheme, string> = {
  'milk-tea': '#DCEBE4',
  'night-sea': '#0B1220',
};

/**
 * 3D 戰場專屬 Canvas：直向窄螢幕（375px）獨立校準鏡頭，
 * 讓左側小人與右側妖怪都留在畫面中央偏下，左右各留安全邊距。
 */
export default function BattleStageCanvas(props: BattleStageCanvasProps) {
  const { theme } = props;
  return (
    <Canvas
      dpr={[1, 1.6]}
      frameloop="always"
      camera={{ position: [0, 1.55, 5.6], fov: 42 }}
      gl={{ antialias: true, powerPreference: 'low-power' }}
      onCreated={guardWebGLContext}
    >
      <color attach="background" args={[BACKGROUND[theme]]} />
      <ambientLight intensity={theme === 'night-sea' ? 0.55 : 0.9} />
      <directionalLight position={[3, 6, 4]} intensity={theme === 'night-sea' ? 0.8 : 1.1} color="#FFF6E5" />
      <directionalLight position={[-4, 2, -3]} intensity={0.35} color={theme === 'night-sea' ? '#64DFDF' : '#FDE68A'} />
      <Suspense fallback={null}>
        <BattleActors {...props} />
      </Suspense>
    </Canvas>
  );
}

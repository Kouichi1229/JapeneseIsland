'use client';

import { Suspense, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import CharacterModel from '../world/CharacterModel';
import type { CharacterAppearance } from '../../types';
import { createBattleStage3D } from './art/BattleStage3D';
import type { VocabRpgTheme } from '../../utils/vocabRpg/types';

interface BattleActorsProps {
  theme: VocabRpgTheme;
  appearance: CharacterAppearance;
  attackPulse: number;
  playerDefeated: boolean;
}

function useGroupCleanup(group: THREE.Group) {
  useEffect(() => () => {
    group.traverse((object) => {
      const mesh = object as THREE.Mesh;
      mesh.geometry?.dispose();
      const material = mesh.material;
      const list = Array.isArray(material) ? material : material ? [material] : [];
      list.forEach((entry) => entry.dispose());
    });
  }, [group]);
}

/** 玩家小人：站在原地詠唱，答對時只做前傾與微幅上浮，不衝撞妖怪。 */
function PlayerActor({
  anchor,
  appearance,
  attackPulse,
  playerDefeated,
}: {
  anchor: THREE.Vector3;
  appearance: CharacterAppearance;
  attackPulse: number;
  playerDefeated: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const startedAt = useRef(-10);
  const seen = useRef(attackPulse);

  useFrame(({ clock }) => {
    if (attackPulse !== seen.current) {
      seen.current = attackPulse;
      startedAt.current = clock.elapsedTime;
    }
    const elapsed = clock.elapsedTime - startedAt.current;
    const cast = elapsed >= 0 && elapsed < 0.5 ? Math.sin((elapsed / 0.5) * Math.PI) : 0;
    if (!group.current) return;
    group.current.position.x = anchor.x;
    group.current.position.y = playerDefeated ? -0.18 : cast * 0.04;
    group.current.rotation.z = -cast * 0.1;
  });

  return (
    <group ref={group} position={[anchor.x, anchor.y, anchor.z]} rotation={[0, Math.PI / 2.35, 0]}>
      <Suspense fallback={null}>
        <CharacterModel appearance={appearance} scale={1.08} pose={playerDefeated ? 'sit' : 'none'} />
      </Suspense>
    </group>
  );
}

/** 3D 戰場內容：寬幅和風庭院＋左側玩家小人。 */
export function BattleActors({ theme, appearance, attackPulse, playerDefeated }: BattleActorsProps) {
  const stage = useMemo(() => createBattleStage3D(theme), [theme]);
  useGroupCleanup(stage.sceneGroup);

  useFrame(({ clock }) => {
    stage.update(clock.elapsedTime);
  });

  return (
    <>
      <primitive object={stage.sceneGroup} />
      <PlayerActor
        anchor={stage.playerAnchor}
        appearance={appearance}
        attackPulse={attackPulse}
        playerDefeated={playerDefeated}
      />
    </>
  );
}

'use client';

import { Suspense, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import CharacterModel from '../world/CharacterModel';
import type { CharacterAppearance } from '../../types';
import { createBattleStage3D } from './art/BattleStage3D';
import { createYokaiMesh, type YokaiId } from './art/Yokai3DFactory';
import type { VocabRpgTheme } from '../../utils/vocabRpg/types';

interface BattleActorsProps {
  theme: VocabRpgTheme;
  enemyId: YokaiId;
  appearance: CharacterAppearance;
  attackPulse: number;
  hitPulse: number;
  enemyDefeated: boolean;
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

/** 玩家小人：沿用全站既有素體，前衝位移＋前傾 15°，不新增骨骼動畫。 */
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
    const lunge = elapsed >= 0 && elapsed < 0.42 ? Math.sin((elapsed / 0.42) * Math.PI) : 0;
    if (!group.current) return;
    group.current.position.x = anchor.x + lunge * 0.6;
    group.current.rotation.z = -lunge * 0.26;
    group.current.position.y = playerDefeated ? -0.18 : 0;
  });

  return (
    <group ref={group} position={[anchor.x, anchor.y, anchor.z]} rotation={[0, Math.PI / 2.35, 0]}>
      <Suspense fallback={null}>
        <CharacterModel appearance={appearance} scale={0.92} pose={playerDefeated ? 'sit' : 'none'} />
      </Suspense>
    </group>
  );
}

/** 妖怪：命中瞬間 0.08s 頓幀 + 果凍彈性縮放 + 白光閃爍。 */
function YokaiActor({
  anchor,
  enemyId,
  hitPulse,
  defeated,
}: {
  anchor: THREE.Vector3;
  enemyId: YokaiId;
  hitPulse: number;
  defeated: boolean;
}) {
  const rig = useMemo(() => createYokaiMesh(enemyId), [enemyId]);
  const group = useRef<THREE.Group>(null);
  const hitAt = useRef(-10);
  const seen = useRef(hitPulse);
  useGroupCleanup(rig.root);

  const materials = useMemo(() => {
    const list: THREE.MeshStandardMaterial[] = [];
    rig.root.traverse((object) => {
      const mesh = object as THREE.Mesh;
      const material = mesh.material;
      if (material instanceof THREE.MeshStandardMaterial) list.push(material);
    });
    return list;
  }, [rig]);

  useFrame(({ clock }) => {
    if (hitPulse !== seen.current) {
      seen.current = hitPulse;
      hitAt.current = clock.elapsedTime;
    }
    const elapsed = clock.elapsedTime - hitAt.current;
    const frozen = elapsed >= 0 && elapsed < 0.08;
    const jelly = !frozen && elapsed >= 0.08 && elapsed < 0.7
      ? Math.sin(((elapsed - 0.08) / 0.62) * Math.PI * 2) * Math.exp(-(elapsed - 0.08) * 7)
      : 0;
    const flash = !frozen && elapsed >= 0.08 && elapsed < 0.32 ? 1 - (elapsed - 0.08) / 0.24 : 0;

    if (rig.body) {
      rig.body.scale.set(1 + jelly * 0.22, 1 - jelly * 0.28, 1 + jelly * 0.18);
      rig.body.position.y = defeated ? -0.25 : 0;
      rig.body.rotation.z = defeated ? 0.35 : 0;
    }
    for (const material of materials) {
      material.emissive.setRGB(flash, flash, flash);
      material.emissiveIntensity = flash * 0.9;
    }
    if (group.current) {
      group.current.position.y = defeated ? -0.1 : Math.sin(clock.elapsedTime * 1.6) * 0.04;
    }
    rig.shields?.forEach((shield, index) => {
      const angle = clock.elapsedTime * 0.9 + (index * Math.PI * 2) / 3;
      shield.position.set(Math.cos(angle) * 1.25, 1.35, Math.sin(angle) * 1.25);
    });
  });

  return (
    <group ref={group} position={[anchor.x, anchor.y, anchor.z]} rotation={[0, -Math.PI / 2.35, 0]}>
      <primitive object={rig.root} />
    </group>
  );
}

/** 3D 戰場內容：圓形鳥居石板舞台＋左右對峙的雙方角色。 */
export function BattleActors({
  theme,
  enemyId,
  appearance,
  attackPulse,
  hitPulse,
  enemyDefeated,
  playerDefeated,
}: BattleActorsProps) {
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
      <YokaiActor anchor={stage.enemyAnchor} enemyId={enemyId} hitPulse={hitPulse} defeated={enemyDefeated} />
    </>
  );
}

'use client';

import { Suspense, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import CharacterModel from '../world/CharacterModel';
import type { CharacterAppearance } from '../../types';
import { createBattleStage3D } from './art/BattleStage3D';
import { createYokai3D, YOKAI_SCALE, type YokaiId, type YokaiMood } from './art/Yokai3D';
import { createBattleProjectile } from './art/battle/BattleProjectile3D';
import type { VocabRpgTheme } from '../../utils/vocabRpg/types';

interface BattleActorsProps {
  theme: VocabRpgTheme;
  enemyId: YokaiId;
  appearance: CharacterAppearance;
  attackPulse: number;
  hitPulse: number;
  ultimatePulse: number;
  playerDefeated: boolean;
  enemyDefeated: boolean;
}

function disposeGroup(group: THREE.Group) {
  group.traverse((object) => {
    const mesh = object as THREE.Mesh;
    mesh.geometry?.dispose();
    const material = mesh.material;
    const list = Array.isArray(material) ? material : material ? [material] : [];
    list.forEach((entry) => entry.dispose());
  });
}

function useGroupCleanup(group: THREE.Group | null) {
  useEffect(() => () => {
    if (group) disposeGroup(group);
  }, [group]);
}

/** 玩家小人：背向鏡頭的 3/4 角，答對時原地舉起 3D 法器發射言靈球。 */
function PlayerActor({
  anchor,
  facing,
  appearance,
  attackPulse,
  playerDefeated,
}: {
  anchor: THREE.Vector3;
  facing: number;
  appearance: CharacterAppearance;
  attackPulse: number;
  playerDefeated: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const wand = useRef<THREE.Group>(null);
  const startedAt = useRef(-10);
  const seen = useRef(attackPulse);

  useFrame(({ clock }) => {
    if (attackPulse !== seen.current) {
      seen.current = attackPulse;
      startedAt.current = clock.elapsedTime;
    }
    const elapsed = clock.elapsedTime - startedAt.current;
    const cast = elapsed >= 0 && elapsed < 0.55 ? Math.sin((elapsed / 0.55) * Math.PI) : 0;
    if (group.current) {
      group.current.position.y = playerDefeated ? -0.18 : cast * 0.05;
      group.current.rotation.z = -cast * 0.06;
    }
    if (wand.current) {
      wand.current.rotation.z = -0.35 - cast * 1.15;
      wand.current.position.y = 0.95 + cast * 0.18;
    }
  });

  return (
    <group ref={group} position={[anchor.x, anchor.y, anchor.z]} rotation={[0, facing, 0]}>
      <Suspense fallback={null}>
        <CharacterModel appearance={appearance} scale={1.08} pose={playerDefeated ? 'sit' : 'none'} />
      </Suspense>
      <group ref={wand} position={[0.34, 0.95, 0.18]} rotation={[0, 0, -0.35]}>
        <mesh castShadow position={[0, 0.32, 0]}>
          <cylinderGeometry args={[0.022, 0.03, 0.86, 8]} />
          <meshStandardMaterial color={0x7c3f1d} roughness={0.6} />
        </mesh>
        <mesh castShadow position={[0, 0.78, 0]}>
          <sphereGeometry args={[0.075, 14, 12]} />
          <meshStandardMaterial color={0xf2c14e} emissive={0xf59e0b} emissiveIntensity={0.9} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.92, 0]}>
          <coneGeometry args={[0.1, 0.28, 6]} />
          <meshStandardMaterial color={0xfff7d6} emissive={0xfbbf24} emissiveIntensity={0.6} roughness={0.5} />
        </mesh>
      </group>
    </group>
  );
}

/** 3D 立體妖怪：多部件雕塑、命中彈跳與暈眩，所有零件投射陰影。 */
function YokaiActor({
  anchor,
  facing,
  enemyId,
  hitPulse,
  enemyDefeated,
}: {
  anchor: THREE.Vector3;
  facing: number;
  enemyId: YokaiId;
  hitPulse: number;
  enemyDefeated: boolean;
}) {
  const model = useMemo(() => createYokai3D(enemyId), [enemyId]);
  const mood = useRef<YokaiMood>('idle');
  const hitAt = useRef(-10);
  const seen = useRef(hitPulse);
  useGroupCleanup(model.group);

  useFrame(({ clock }) => {
    const elapsed = clock.elapsedTime;
    if (hitPulse !== seen.current) {
      seen.current = hitPulse;
      hitAt.current = elapsed;
    }
    if (enemyDefeated) mood.current = 'stunned';
    else if (elapsed - hitAt.current < 0.45) mood.current = 'hit';
    else mood.current = 'idle';
    model.update(elapsed, mood.current);
  });

  return (
    <group position={[anchor.x, anchor.y, anchor.z]} rotation={[0, facing, 0]} scale={YOKAI_SCALE[enemyId]}>
      <primitive object={model.group} />
    </group>
  );
}

/** 3D 戰場內容：立體山巒庭院＋左前玩家小人＋右後 3D 妖怪＋立體言靈彈道。 */
export function BattleActors({
  theme,
  enemyId,
  appearance,
  attackPulse,
  hitPulse,
  ultimatePulse,
  playerDefeated,
  enemyDefeated,
}: BattleActorsProps) {
  const stage = useMemo(() => createBattleStage3D(theme), [theme]);
  const projectile = useMemo(() => createBattleProjectile(), []);
  useGroupCleanup(stage.sceneGroup);
  useGroupCleanup(projectile.group);

  const seen = useRef({ attack: attackPulse, hit: hitPulse, ultimate: ultimatePulse });
  const pending = useRef<{ at: number; ultimate: boolean } | null>(null);

  const playerFacing = useMemo(() => Math.atan2(
    stage.enemyAnchor.x - stage.playerAnchor.x,
    stage.enemyAnchor.z - stage.playerAnchor.z,
  ), [stage]);
  const enemyFacing = useMemo(() => Math.atan2(
    stage.playerAnchor.x - stage.enemyAnchor.x,
    stage.playerAnchor.z - stage.enemyAnchor.z,
  ), [stage]);

  useFrame(({ clock }) => {
    const elapsed = clock.elapsedTime;
    stage.update(elapsed);

    let ultimateNow = false;
    if (ultimatePulse !== seen.current.ultimate) {
      seen.current.ultimate = ultimatePulse;
      ultimateNow = true;
      projectile.launch(true);
    }
    if (attackPulse !== seen.current.attack) {
      seen.current.attack = attackPulse;
      if (!ultimateNow) projectile.launch(false);
    }
    if (hitPulse !== seen.current.hit) {
      seen.current.hit = hitPulse;
      pending.current = { at: elapsed + (ultimateNow ? 0.72 : 0.5), ultimate: ultimateNow };
    }
    if (pending.current && elapsed >= pending.current.at) {
      projectile.burst(pending.current.ultimate);
      pending.current = null;
    }
    projectile.update(elapsed);
  });

  return (
    <>
      <primitive object={stage.sceneGroup} />
      <PlayerActor
        anchor={stage.playerAnchor}
        facing={playerFacing}
        appearance={appearance}
        attackPulse={attackPulse}
        playerDefeated={playerDefeated}
      />
      <YokaiActor
        anchor={stage.enemyAnchor}
        facing={enemyFacing}
        enemyId={enemyId}
        hitPulse={hitPulse}
        enemyDefeated={enemyDefeated}
      />
      <primitive object={projectile.group} />
    </>
  );
}

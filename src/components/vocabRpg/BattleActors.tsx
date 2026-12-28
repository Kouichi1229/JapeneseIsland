'use client';

import { Suspense, useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import CharacterModel from '../world/CharacterModel';
import type { CharacterAppearance } from '../../types';
import { createBattleStage3D } from './art/BattleStage3D';
import { createYokai3D, YOKAI_SCALE, type YokaiId, type YokaiMood } from './art/Yokai3D';
import { createBattleProjectile } from './art/battle/BattleProjectile3D';
import { createBattleWeapon } from './art/battle/WeaponProps3D';
import { createSweatEmote, createYokaiEmote } from './art/battle/CombatEmotes3D';
import type { BattleEnvironment, VocabRpgTheme } from '../../utils/vocabRpg/types';

interface BattleActorsProps {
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

const PLAYER_SCALE = 1.08;
/** 角色模型尚未載入時，以右手約略位置作為法器掛載的後備。 */
const REST_HAND = new THREE.Vector3(-0.58, 0.88, 0.16);

/** 玩家小人：背向鏡頭的 3/4 角，右手掛載當前法器，答對時高舉法器發射言靈球。 */
function PlayerActor({
  anchor,
  facing,
  appearance,
  weaponId,
  theme,
  attackPulse,
  wrongPulse,
  playerDefeated,
  muzzleRef,
}: {
  anchor: THREE.Vector3;
  facing: number;
  appearance: CharacterAppearance;
  weaponId: string;
  theme: VocabRpgTheme;
  attackPulse: number;
  wrongPulse: number;
  playerDefeated: boolean;
  muzzleRef: MutableRefObject<THREE.Vector3>;
}) {
  const group = useRef<THREE.Group>(null);
  const handAnchor = useRef<THREE.Group>(null);
  const handPoint = useRef<THREE.Vector3 | null>(null);
  const armLift = useRef(0);
  const startedAt = useRef(-10);
  const seen = useRef(attackPulse);
  const seenWrong = useRef(wrongPulse);
  const weapon = useMemo(() => createBattleWeapon(weaponId, theme), [weaponId, theme]);
  const sweat = useMemo(() => createSweatEmote(), []);
  useGroupCleanup(weapon.group);
  useGroupCleanup(sweat.group);

  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    if (attackPulse !== seen.current) {
      seen.current = attackPulse;
      startedAt.current = time;
    }
    if (wrongPulse !== seenWrong.current) {
      seenWrong.current = wrongPulse;
      sweat.trigger(time);
    }
    const elapsed = time - startedAt.current;
    const cast = elapsed >= 0 && elapsed < 0.55 ? Math.sin((elapsed / 0.55) * Math.PI) : 0;
    armLift.current = cast;
    if (group.current) {
      group.current.position.y = playerDefeated ? -0.18 : cast * 0.05;
      group.current.rotation.z = -cast * 0.06;
    }
    weapon.update(time, cast);
    sweat.update(time);

    const mount = handAnchor.current;
    if (mount) {
      const hand = handPoint.current ?? REST_HAND;
      mount.position.set(hand.x * PLAYER_SCALE, hand.y * PLAYER_SCALE, hand.z * PLAYER_SCALE + 0.02);
      mount.rotation.z = 0.44 - cast * 0.2;
      mount.rotation.x = -cast * 0.12;
      mount.updateWorldMatrix(true, false);
      muzzleRef.current.copy(weapon.muzzle).applyMatrix4(mount.matrixWorld);
    }
  });

  return (
    <group ref={group} position={[anchor.x, anchor.y, anchor.z]} rotation={[0, facing, 0]}>
      <Suspense fallback={null}>
        <CharacterModel
          appearance={appearance}
          scale={PLAYER_SCALE}
          pose={playerDefeated ? 'sit' : 'none'}
          battleStance
          rightArmLiftRef={armLift}
          rightHandRef={handPoint}
        />
      </Suspense>
      <group ref={handAnchor} name="rightHandAnchor" position={[-0.63, 0.97, 0.19]} rotation={[0, 0, 0.44]}>
        <primitive object={weapon.group} />
      </group>
      <group position={[-0.42, 1.5, 0.02]}>
        <primitive object={sweat.group} />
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
  // 模型已對齊地面（可能被抬高或壓低），暈眩表情要跟著同一個位移才不會離開臉。
  const emote = useMemo(() => {
    const rig = createYokaiEmote(enemyId);
    rig.group.position.y += model.groundOffset ?? 0;
    return rig;
  }, [enemyId, model]);
  const mood = useRef<YokaiMood>('idle');
  const hitAt = useRef(-10);
  const seen = useRef(hitPulse);
  useGroupCleanup(model.group);
  useGroupCleanup(emote.group);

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
    emote.update(elapsed, enemyDefeated || elapsed - hitAt.current < 0.95);
  });

  return (
    <group position={[anchor.x, anchor.y, anchor.z]} rotation={[0, facing, 0]} scale={YOKAI_SCALE[enemyId]}>
      <primitive object={model.group} />
      <primitive object={emote.group} />
    </group>
  );
}

/** 3D 戰場內容：立體山巒庭院＋左前玩家小人＋右後 3D 妖怪＋立體言靈彈道。 */
export function BattleActors({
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
}: BattleActorsProps) {
  const stage = useMemo(() => createBattleStage3D(theme, env), [env, theme]);
  const projectile = useMemo(() => createBattleProjectile(), []);
  useGroupCleanup(stage.sceneGroup);
  useGroupCleanup(projectile.group);

  const seen = useRef({ attack: attackPulse, hit: hitPulse, ultimate: ultimatePulse });
  const pending = useRef<{ at: number; ultimate: boolean } | null>(null);
  const muzzle = useRef(new THREE.Vector3(-1.05, 1.35, 1.6));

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
      projectile.launch(true, muzzle.current);
    }
    if (attackPulse !== seen.current.attack) {
      seen.current.attack = attackPulse;
      if (!ultimateNow) projectile.launch(false, muzzle.current);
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
        weaponId={weaponId}
        theme={theme}
        attackPulse={attackPulse}
        wrongPulse={wrongPulse}
        playerDefeated={playerDefeated}
        muzzleRef={muzzle}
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

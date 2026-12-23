'use client';

import { Suspense, useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import CharacterModel from '../world/CharacterModel';
import type { CharacterAppearance } from '../../types';
import { createBattleStage3D } from './art/BattleStage3D';
import { createYokaiMesh, type YokaiId } from './art/Yokai3DFactory';
import {
  HITSTOP_SECONDS,
  createBurstVfx,
  createComboAuraVfx,
  createDizzyVfx,
  createProjectileVfx,
  createSweatDropVfx,
  createUltimateVfx,
} from './art/CombatVfx3D';
import type { VocabRpgTheme } from '../../utils/vocabRpg/types';

interface BattleActorsProps {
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
    const frozen = elapsed >= 0 && elapsed < HITSTOP_SECONDS;
    const jelly = !frozen && elapsed >= HITSTOP_SECONDS && elapsed < 0.7
      ? Math.sin(((elapsed - HITSTOP_SECONDS) / 0.62) * Math.PI * 2) * Math.exp(-(elapsed - HITSTOP_SECONDS) * 7)
      : 0;
    const flash = !frozen && elapsed >= HITSTOP_SECONDS && elapsed < 0.32 ? 1 - (elapsed - HITSTOP_SECONDS) / 0.24 : 0;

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
    if (rig.halo) {
      rig.halo.rotation.z = clock.elapsedTime * 1.4;
      rig.halo.scale.setScalar(defeated ? 0.001 : 1 + Math.sin(clock.elapsedTime * 1.8) * 0.03);
    }
  });

  return (
    <group ref={group} position={[anchor.x, anchor.y, anchor.z]} rotation={[0, -Math.PI / 2.35, 0]}>
      <primitive object={rig.root} />
    </group>
  );
}

/** 奧義施放時的鏡頭微震，結束後精準回到攝影機基準位置。 */
function CameraShake({ pulse }: { pulse: number }) {
  const camera = useThree((state) => state.camera);
  const base = useRef(new THREE.Vector3());
  const ready = useRef(false);
  const startedAt = useRef(-10);
  const seen = useRef(pulse);

  useFrame(({ clock }) => {
    if (!ready.current) {
      base.current.copy(camera.position);
      ready.current = true;
    }
    if (pulse !== seen.current) {
      seen.current = pulse;
      startedAt.current = clock.elapsedTime;
    }
    const elapsed = clock.elapsedTime - startedAt.current;
    if (elapsed >= 0 && elapsed < 0.55) {
      const amp = 0.07 * (1 - elapsed / 0.55);
      camera.position.set(
        base.current.x + Math.sin(elapsed * 80) * amp,
        base.current.y + Math.cos(elapsed * 64) * amp,
        base.current.z,
      );
    } else {
      camera.position.copy(base.current);
    }
  });
  return null;
}

/** 戰鬥特效層：言靈彈道、命中爆裂、奧義法陣與頭頂表情符號。 */
function CombatFx({
  playerAnchor,
  enemyAnchor,
  attackPulse,
  hitPulse,
  ultimatePulse,
  wrongPulse,
  combo,
  crit,
  enemyDefeated,
}: {
  playerAnchor: THREE.Vector3;
  enemyAnchor: THREE.Vector3;
  attackPulse: number;
  hitPulse: number;
  ultimatePulse: number;
  wrongPulse: number;
  combo: number;
  crit: boolean;
  enemyDefeated: boolean;
}) {
  const rigs = useMemo(() => {
    const castPoint = new THREE.Vector3(playerAnchor.x + 0.45, 1.2, playerAnchor.z + 0.32);
    const impactPoint = new THREE.Vector3(enemyAnchor.x - 0.08, 1.18, enemyAnchor.z + 0.36);
    return {
      projectile: createProjectileVfx(castPoint, impactPoint),
      burst: createBurstVfx(impactPoint),
      ultimate: createUltimateVfx(new THREE.Vector3(enemyAnchor.x, 0, enemyAnchor.z)),
      dizzy: createDizzyVfx(new THREE.Vector3(enemyAnchor.x, 2.02, enemyAnchor.z + 0.3)),
      sweat: createSweatDropVfx(new THREE.Vector3(playerAnchor.x, 1.85, playerAnchor.z + 0.25)),
      aura: createComboAuraVfx(new THREE.Vector3(playerAnchor.x, 0.2, playerAnchor.z)),
    };
  }, [enemyAnchor, playerAnchor]);
  useGroupCleanup(rigs.projectile.group);
  useGroupCleanup(rigs.burst.group);
  useGroupCleanup(rigs.ultimate.group);
  useGroupCleanup(rigs.dizzy.group);
  useGroupCleanup(rigs.sweat.group);
  useGroupCleanup(rigs.aura.group);

  const startedAt = useRef({ attack: -10, hit: -10, ultimate: -10, wrong: -10 });
  const seen = useRef({ attack: attackPulse, hit: hitPulse, ultimate: ultimatePulse, wrong: wrongPulse });

  useFrame(({ clock }) => {
    const now = clock.elapsedTime;
    if (attackPulse !== seen.current.attack) {
      seen.current.attack = attackPulse;
      startedAt.current.attack = now;
    }
    if (hitPulse !== seen.current.hit) {
      seen.current.hit = hitPulse;
      startedAt.current.hit = now;
    }
    if (ultimatePulse !== seen.current.ultimate) {
      seen.current.ultimate = ultimatePulse;
      startedAt.current.ultimate = now;
    }
    if (wrongPulse !== seen.current.wrong) {
      seen.current.wrong = wrongPulse;
      startedAt.current.wrong = now;
    }
    rigs.projectile.update(now - startedAt.current.attack, crit);
    rigs.burst.update(now - startedAt.current.hit);
    rigs.ultimate.update(now - startedAt.current.ultimate);
    rigs.dizzy.update(now - startedAt.current.hit, enemyDefeated);
    rigs.sweat.update(now - startedAt.current.wrong);
    rigs.aura.update(now, combo >= 3);
  });

  return (
    <>
      <primitive object={rigs.projectile.group} />
      <primitive object={rigs.burst.group} />
      <primitive object={rigs.ultimate.group} />
      <primitive object={rigs.dizzy.group} />
      <primitive object={rigs.sweat.group} />
      <primitive object={rigs.aura.group} />
    </>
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
  combo,
  ultimatePulse,
  wrongPulse,
  crit,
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
      <CombatFx
        playerAnchor={stage.playerAnchor}
        enemyAnchor={stage.enemyAnchor}
        attackPulse={attackPulse}
        hitPulse={hitPulse}
        ultimatePulse={ultimatePulse}
        wrongPulse={wrongPulse}
        combo={combo}
        crit={crit}
        enemyDefeated={enemyDefeated}
      />
      <CameraShake pulse={ultimatePulse} />
    </>
  );
}

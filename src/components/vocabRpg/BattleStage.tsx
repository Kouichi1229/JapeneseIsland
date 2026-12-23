'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { HpBars } from './HpBars';
import { BattleFx } from './BattleFx';
import type { DamagePopup } from './hooks/useVocabRpgBattle';
import type { VrpgT } from './text';
import type { CharacterAppearance } from '../../types';
import type {
  BattleEnvironment,
  VocabRpgBattleStatus,
  VocabRpgStageDef,
  VocabRpgTheme,
} from '../../utils/vocabRpg/types';

const BattleStageCanvas = dynamic(() => import('./BattleStageCanvas'), { ssr: false });

export interface BattleStageProps {
  t: VrpgT;
  theme: VocabRpgTheme;
  env: BattleEnvironment;
  enemyId: VocabRpgStageDef['enemyId'];
  enemyName: string;
  appearance: CharacterAppearance;
  weaponId: string;
  playerHp: number;
  playerMaxHp: number;
  enemyHp: number;
  enemyMaxHp: number;
  attackPulse: number;
  hitPulse: number;
  ultimatePulse: number;
  wrongPulse: number;
  status: VocabRpgBattleStatus;
  damagePopups: DamagePopup[];
}

/** 上半部寬幅 3D 透視戰場：左前玩家小人、右後立體妖怪，言靈球在 3D 空間劃過。 */
export function BattleStage({
  t,
  theme,
  env,
  enemyId,
  enemyName,
  appearance,
  weaponId,
  playerHp,
  playerMaxHp,
  enemyHp,
  enemyMaxHp,
  attackPulse,
  hitPulse,
  ultimatePulse,
  wrongPulse,
  status,
  damagePopups,
}: BattleStageProps) {
  return (
    <section className="vrpg-stage" data-enemy={enemyId} aria-label={t('vrpg.island.name')}>
      <HpBars
        t={t}
        playerHp={playerHp}
        playerMaxHp={playerMaxHp}
        enemyHp={enemyHp}
        enemyMaxHp={enemyMaxHp}
        enemyName={enemyName}
      />
      <div className="vrpg-stage-canvas" aria-hidden="true">
        <BattleStageCanvas
          theme={theme}
          env={env}
          enemyId={enemyId}
          appearance={appearance}
          weaponId={weaponId}
          attackPulse={attackPulse}
          hitPulse={hitPulse}
          ultimatePulse={ultimatePulse}
          wrongPulse={wrongPulse}
          playerDefeated={status === 'defeated'}
          enemyDefeated={status === 'victory'}
        />
      </div>
      <BattleFx wrongPulse={wrongPulse} />
      <div className="vrpg-damage-layer" aria-hidden="true">
        {damagePopups.map((popup) => (
          <span
            key={popup.id}
            className={`vrpg-damage ${popup.kind === 'crit' ? 'crit' : ''} ${popup.kind === 'taken' ? 'taken' : ''}`}
            style={{ left: popup.side === 'player' ? '20%' : '72%', top: '46%' }}
          >
            {popup.kind === 'taken'
              ? t('vrpg.battle.damageTaken', { value: popup.value })
              : t('vrpg.battle.damage', { value: popup.value })}
          </span>
        ))}
      </div>
    </section>
  );
}

export default BattleStage;

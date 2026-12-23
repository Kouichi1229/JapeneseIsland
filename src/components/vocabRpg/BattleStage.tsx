'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { HpBars } from './HpBars';
import { BattleFx } from './BattleFx';
import { YokaiIllustration, type YokaiMood } from './art/YokaiIllustration';
import type { DamagePopup } from './hooks/useVocabRpgBattle';
import type { VrpgT } from './text';
import type { CharacterAppearance } from '../../types';
import type {
  VocabRpgBattleStatus,
  VocabRpgStageDef,
  VocabRpgTheme,
} from '../../utils/vocabRpg/types';

const BattleStageCanvas = dynamic(() => import('./BattleStageCanvas'), { ssr: false });

export interface BattleStageProps {
  t: VrpgT;
  theme: VocabRpgTheme;
  enemyId: VocabRpgStageDef['enemyId'];
  enemyName: string;
  appearance: CharacterAppearance;
  playerHp: number;
  playerMaxHp: number;
  enemyHp: number;
  enemyMaxHp: number;
  attackPulse: number;
  hitPulse: number;
  ultimatePulse: number;
  wrongPulse: number;
  crit: boolean;
  status: VocabRpgBattleStatus;
  damagePopups: DamagePopup[];
}

/** 上半部寬幅戰場：3D 玩家在左、SVG 妖怪立繪在右，言靈光球橫越中央。 */
export function BattleStage({
  t,
  theme,
  enemyId,
  enemyName,
  appearance,
  playerHp,
  playerMaxHp,
  enemyHp,
  enemyMaxHp,
  attackPulse,
  hitPulse,
  ultimatePulse,
  wrongPulse,
  crit,
  status,
  damagePopups,
}: BattleStageProps) {
  const [mood, setMood] = useState<YokaiMood>('idle');

  useEffect(() => {
    if (status === 'defeated') {
      setMood('idle');
      return undefined;
    }
    if (status === 'victory') {
      const timer = window.setTimeout(() => setMood('stunned'), 420);
      return () => window.clearTimeout(timer);
    }
    if (!hitPulse) {
      setMood('idle');
      return undefined;
    }
    const impact = window.setTimeout(() => setMood('hit'), 420);
    const settle = window.setTimeout(() => setMood('idle'), 1420);
    return () => {
      window.clearTimeout(impact);
      window.clearTimeout(settle);
    };
  }, [hitPulse, status]);

  const shieldsLeft = enemyId === 'scroll_boss' && enemyMaxHp > 0
    ? Math.max(0, Math.ceil((enemyHp / enemyMaxHp) * 3))
    : 3;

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
          appearance={appearance}
          attackPulse={attackPulse}
          playerDefeated={status === 'defeated'}
        />
      </div>
      <div className="vrpg-yokai-wrap">
        <div className={`vrpg-yokai-body ${mood}`}>
          <YokaiIllustration
            enemyId={enemyId}
            state={mood}
            label={enemyName}
            shieldsLeft={shieldsLeft}
          />
        </div>
      </div>
      <BattleFx
        attackPulse={attackPulse}
        hitPulse={hitPulse}
        ultimatePulse={ultimatePulse}
        wrongPulse={wrongPulse}
        crit={crit}
      />
      <div className="vrpg-damage-layer" aria-hidden="true">
        {damagePopups.map((popup) => (
          <span
            key={popup.id}
            className={`vrpg-damage ${popup.kind === 'crit' ? 'crit' : ''} ${popup.kind === 'taken' ? 'taken' : ''}`}
            style={{ left: popup.side === 'player' ? '20%' : '76%', top: '46%' }}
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

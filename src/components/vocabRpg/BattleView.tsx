'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { HpBars } from './HpBars';
import { OptionsGrid } from './OptionsGrid';
import { QuestionCard } from './QuestionCard';
import { ResultSheet } from './ResultSheet';
import { UltimateBar } from './UltimateBar';
import { useVocabRpgBattle } from './hooks/useVocabRpgBattle';
import type { WeaponVisualVariant } from './art/UltimateGauges';
import type { VrpgT } from './text';
import { reviveCost } from '../../utils/vocabRpg/battleEngine';
import { computeStageReward, splitRetreatReward } from '../../utils/vocabRpg/rewards';
import type { CharacterAppearance } from '../../types';
import type {
  VocabQuestion,
  VocabRpgBattleSetup,
  VocabRpgReward,
  VocabRpgStageDef,
  VocabRpgTheme,
} from '../../utils/vocabRpg/types';

const BattleStageCanvas = dynamic(() => import('./BattleStageCanvas'), { ssr: false });

export interface BattleOutcome {
  kind: 'victory' | 'retreat';
  /** 立即入帳的獎勵（撤退時已折半）。 */
  reward: VocabRpgReward;
  /** 撤退時暫存、由錯題特訓領回的另一半。 */
  pendingReward?: VocabRpgReward;
  wrongWordIds: string[];
  lanternSync: boolean;
}

export interface BattleViewProps {
  t: VrpgT;
  theme: VocabRpgTheme;
  stage: VocabRpgStageDef;
  setup: VocabRpgBattleSetup;
  questions: VocabQuestion[];
  appearance: CharacterAppearance;
  gaugeVariant: WeaponVisualVariant;
  gold: number;
  daifukuCount: number;
  showFurigana: boolean;
  /** wordId → 已在地化讀音與釋義（用於振假名與答錯解析）。 */
  glossary: Record<string, { reading: string; meaning: string }>;
  onSpendGold: (amount: number) => boolean;
  onConsumeDaifuku: () => void;
  onFinish: (outcome: BattleOutcome) => void;
}

const OPPONENT_LABEL_KEY: Record<VocabRpgStageDef['enemyId'], string> = {
  daruma: 'vrpg.yokai.daruma',
  tanuki: 'vrpg.yokai.tanuki',
  chochin: 'vrpg.yokai.chochin',
  scroll_boss: 'vrpg.yokai.scroll',
};

/** 單場戰鬥：頂部狀態列＋34dvh 3D 戰場＋題目／蓄力區＋2×2 作答區。 */
export const BattleView: React.FC<BattleViewProps> = ({
  t,
  theme,
  stage,
  setup,
  questions,
  appearance,
  gaugeVariant,
  gold,
  daifukuCount,
  showFurigana,
  glossary,
  onSpendGold,
  onConsumeDaifuku,
  onFinish,
}) => {
  const [daifukuUsed, setDaifukuUsed] = useState(false);
  const [hiddenOption, setHiddenOption] = useState<string | null>(null);
  const battle = useVocabRpgBattle({
    setup,
    questions,
    timeLimitMs: stage.timeLimitMs ?? 0,
  });

  const { state, question, feedback, remainingMs } = battle;
  const reachedFever = state.maxCombo >= 3;
  const glossaryEntry = question ? glossary[question.wordId] : undefined;

  useEffect(() => {
    setHiddenOption(null);
  }, [battle.progress.current]);

  const handleRemoveOption = () => {
    if (!question || state.optionRemoved) return;
    setHiddenOption(question.options.find((option) => option !== question.answer) ?? null);
    battle.removeOption();
  };

  const reward = useMemo(() => computeStageReward({
    enemyMaxHp: setup.enemyMaxHp,
    correctCount: state.correctCount,
    wrongCount: state.wrongCount,
    reachedFever,
    retreated: false,
    isBoss: stage.kind === 'boss',
    goldBonus: setup.goldBonus,
    rewardMultiplier: setup.rewardMultiplier,
  }), [reachedFever, setup, stage.kind, state.correctCount, state.wrongCount]);

  const retreatReward = useMemo(() => computeStageReward({
    enemyMaxHp: setup.enemyMaxHp,
    correctCount: state.correctCount,
    wrongCount: state.wrongCount,
    reachedFever,
    retreated: true,
    isBoss: stage.kind === 'boss',
    goldBonus: setup.goldBonus,
    rewardMultiplier: setup.rewardMultiplier,
  }), [reachedFever, setup, stage.kind, state.correctCount, state.wrongCount]);
  const pendingReward = useMemo(() => splitRetreatReward(reward).pending, [reward]);

  const finishVictory = useCallback(() => {
    onFinish({ kind: 'victory', reward, wrongWordIds: state.wrongWordIds, lanternSync: setup.syncsNotebookOnUltimate });
  }, [onFinish, reward, setup.syncsNotebookOnUltimate, state.wrongWordIds]);

  useEffect(() => {
    if (state.status === 'victory') {
      const timer = window.setTimeout(finishVictory, 650);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [finishVictory, state.status]);

  const handleDaifuku = () => {
    if (daifukuUsed || daifukuCount <= 0) return;
    setDaifukuUsed(true);
    onConsumeDaifuku();
    battle.drinkDaifuku(30);
  };

  const cost = reviveCost(state.revives);
  const canPayRevive = gold >= cost;
  const canUseDaifukuRevive = daifukuCount > 0 && !daifukuUsed;

  const reviveWithGold = () => {
    if (!onSpendGold(cost)) return;
    battle.revive();
  };

  const retreat = () => {
    onFinish({
      kind: 'retreat',
      reward: retreatReward,
      pendingReward,
      wrongWordIds: state.wrongWordIds,
      lanternSync: setup.syncsNotebookOnUltimate,
    });
  };

  return (
    <div className="vrpg-battle" data-stage={stage.kind}>
      <header className="vrpg-topbar">
        <button type="button" onClick={retreat}>{t('vrpg.battle.retreat')}</button>
        <span>{t('vrpg.battle.stageProgress', battle.progress)}</span>
        <span className={reachedFever ? 'vrpg-fever' : 'vrpg-combo'}>
          {reachedFever ? t('vrpg.battle.fever') : t('vrpg.battle.combo', { count: state.combo })}
        </span>
        <span aria-hidden="true">{t(OPPONENT_LABEL_KEY[stage.enemyId])}</span>
      </header>

      <section className="vrpg-stage" aria-label={t('vrpg.island.name')}>
        <HpBars
          t={t}
          playerHp={state.playerHp}
          playerMaxHp={setup.playerMaxHp}
          enemyHp={state.enemyHp}
          enemyMaxHp={setup.enemyMaxHp}
          enemyName={t(OPPONENT_LABEL_KEY[stage.enemyId])}
        />
        <BattleStageCanvas
          theme={theme}
          enemyId={stage.enemyId}
          appearance={appearance}
          attackPulse={battle.attackPulse}
          hitPulse={battle.hitPulse}
          enemyDefeated={state.status === 'victory'}
          playerDefeated={state.status === 'defeated'}
          combo={state.combo}
          ultimatePulse={battle.ultimatePulse}
          wrongPulse={battle.wrongPulse}
          crit={battle.lastCrit}
        />
        <div className="vrpg-damage-layer" aria-hidden="true">
          {battle.damagePopups.map((popup) => (
            <span
              key={popup.id}
              className={`vrpg-damage ${popup.kind === 'crit' ? 'crit' : ''} ${popup.kind === 'taken' ? 'taken' : ''}`}
              style={{
                left: popup.side === 'player' ? '18%' : '68%',
                top: '46%',
              }}
            >
              {popup.kind === 'taken' ? t('vrpg.battle.damageTaken', { value: popup.value }) : t('vrpg.battle.damage', { value: popup.value })}
            </span>
          ))}
        </div>
      </section>

      <div className="vrpg-control-panel">
        <section className="vrpg-question">
          {question ? (
            <QuestionCard
              t={t}
              question={question}
              reading={showFurigana && question.kind === 'meaning' ? glossaryEntry?.reading ?? null : null}
              remainingMs={stage.timeLimitMs ? remainingMs : null}
            />
          ) : null}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <UltimateBar
                t={t}
                variant={gaugeVariant}
                current={state.gauge}
                max={setup.gaugeMax}
                ready={battle.ultimateReady}
                theme={theme}
                onCast={battle.castUltimate}
                disabled={Boolean(feedback) || state.status !== 'active'}
              />
            </div>
            {setup.canRemoveOption ? (
              <button
                type="button"
                className="vrpg-btn ghost"
                style={{ fontSize: 11, padding: '6px 8px' }}
                disabled={state.optionRemoved || Boolean(feedback)}
                onClick={handleRemoveOption}
                aria-label={t('vrpg.item.purifying_whisk.name')}
                title={t('vrpg.item.purifying_whisk.name')}
              >
                ✂
              </button>
            ) : null}
            {daifukuCount > 0 && !daifukuUsed ? (
              <button
                type="button"
                className="vrpg-btn ghost"
                style={{ fontSize: 11, padding: '6px 8px' }}
                disabled={state.status !== 'active' || state.playerHp >= setup.playerMaxHp}
                onClick={handleDaifuku}
                aria-label={t('vrpg.battle.daifuku', { count: daifukuCount })}
                title={t('vrpg.battle.daifuku', { count: daifukuCount })}
              >
                +30
              </button>
            ) : null}
          </div>
        </section>

        <section className="vrpg-answers">
          {question ? (
            <OptionsGrid
              options={question.options}
              revealed={Boolean(feedback)}
              answer={question.answer}
              chosen={feedback?.chosen ?? null}
              removedOption={feedback ? null : hiddenOption}
              disabled={Boolean(feedback) || state.status !== 'active'}
              onPick={(option) => battle.answer(option)}
            />
          ) : null}
          <p className="vrpg-feedback">
            {feedback
              ? feedback.correct
                ? t('vrpg.battle.correct')
                : feedback.timedOut
                  ? t('vrpg.battle.timeout')
                  : t('vrpg.battle.wrong')
              : ''}
          </p>
        </section>
      </div>

      {feedback && !feedback.ultimate && state.status === 'active' ? (
        <ResultSheet
          t={t}
          title={feedback.correct ? t('vrpg.battle.correct') : t('vrpg.battle.wrong')}
          description={feedback.resolution?.substituteConsumed ? t('vrpg.battle.substituteUsed') : undefined}
          stats={[
            { label: t('vrpg.battle.answerReveal'), value: question?.answer ?? '' },
            { label: t('vrpg.battle.readingLabel'), value: glossaryEntry?.reading ?? '' },
            { label: t('vrpg.battle.meaningLabel'), value: question && question.kind !== 'meaning' ? glossaryEntry?.meaning ?? '' : '' },
          ].filter((stat) => stat.value.length > 0)}
          actions={[{ label: t('vrpg.battle.next'), onClick: battle.next, variant: 'primary' }]}
        />
      ) : null}

      {state.status === 'defeated' ? (
        <ResultSheet
          t={t}
          title={t('vrpg.result.defeatTitle')}
          description={t('vrpg.result.defeatDesc')}
          stats={[
            { label: t('vrpg.result.gold'), value: `${retreatReward.gold}` },
            { label: t('vrpg.result.exp'), value: `${retreatReward.exp}` },
          ]}
          actions={[
            {
              label: t('vrpg.result.reviveGold', { cost }),
              onClick: reviveWithGold,
              variant: 'primary',
              disabled: !canPayRevive,
            },
            {
              label: t('vrpg.result.reviveItem', { count: daifukuCount }),
              onClick: () => {
                if (!canUseDaifukuRevive) return;
                setDaifukuUsed(true);
                onConsumeDaifuku();
                battle.revive();
              },
              disabled: !canUseDaifukuRevive,
            },
            { label: t('vrpg.result.retreat'), onClick: retreat },
          ]}
        />
      ) : null}
    </div>
  );
};

export default BattleView;

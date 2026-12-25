'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BattleStage } from './BattleStage';
import { OptionsGrid } from './OptionsGrid';
import { QuestionCard } from './QuestionCard';
import { ResultSheet } from './ResultSheet';
import { UltimateBar } from './UltimateBar';
import { useVocabRpgBattle, type BattleFeedback } from './hooks/useVocabRpgBattle';
import { useBgm } from '../audio/BgmManager';
import { playVocabCast, playVocabHit, playVocabMiss, playVocabUltimate } from '../../utils/soundEffects';
import type { WeaponVisualVariant } from './art/UltimateGauges';
import type { VrpgT } from './text';
import { isBlindTestStage } from '../../utils/vocabRpg/equipment';
import { computeStageReward, splitRetreatReward } from '../../utils/vocabRpg/rewards';
import { reviveCost } from '../../utils/vocabRpg/battleEngine';
import { buildRevealRows, type VocabRevealRowKey } from '../../features/vocabRpg/engine/answerReveal';
import type { CharacterAppearance } from '../../types';
import type {
  VocabGlossaryEntry,
  VocabQuestion,
  VocabRpgBattleSetup,
  VocabRpgStageDef,
  VocabRpgTheme,
} from '../../utils/vocabRpg/types';
import type { VocabRpgBattleOutcome } from '../../features/vocabRpg/engine/battleSettlement';

/** 戰鬥結果契約由結算 reducer 定義，UI 端沿用同一個型別。 */
export type BattleOutcome = VocabRpgBattleOutcome;

/** 解析卡片的列標題；答對與答錯共用同一組完整解析。 */
const REVEAL_LABEL_KEY: Record<VocabRevealRowKey, string> = {
  answer: 'vrpg.battle.answerReveal',
  reading: 'vrpg.battle.readingLabel',
  meaning: 'vrpg.battle.meaningLabel',
  example: 'vrpg.battle.exampleLabel',
  exampleTranslation: 'vrpg.battle.exampleTranslationLabel',
};

const JAPANESE_REVEAL_KEYS: ReadonlySet<VocabRevealRowKey> = new Set(['answer', 'example']);

export interface BattleViewProps {
  t: VrpgT;
  theme: VocabRpgTheme;
  stage: VocabRpgStageDef;
  setup: VocabRpgBattleSetup;
  questions: VocabQuestion[];
  appearance: CharacterAppearance;
  weaponId: string;
  gaugeVariant: WeaponVisualVariant;
  gold: number;
  daifukuCount: number;
  /** wordId → 讀音、釋義與例句（只在答題後的解析抽屜顯示）。 */
  glossary: Record<string, VocabGlossaryEntry>;
  /** 振假名放大鏡是否生效；神域盲測關卡由頁面先算成 false。 */
  showFurigana?: boolean;
  onSpendGold: (amount: number) => boolean;
  onConsumeDaifuku: () => void;
  onFinish: (outcome: BattleOutcome) => void;
}

const OPPONENT_LABEL_KEY: Record<VocabRpgStageDef['enemyId'], string> = {
  daruma: 'vrpg.yokai.daruma',
  tanuki: 'vrpg.yokai.tanuki',
  chochin: 'vrpg.yokai.chochin',
  scroll_boss: 'vrpg.yokai.scroll',
  kappa: 'vrpg.yokai.kappa',
  tengu: 'vrpg.yokai.tengu',
  tengu_boss: 'vrpg.yokai.tengu_boss',
  kitsune: 'vrpg.yokai.kitsune',
  oni_boss: 'vrpg.yokai.oni_boss',
};

/** 單場戰鬥：上半寬幅戰場、下半和風卷軸題目＋奧義蓄力＋2×2 指令區。 */
export const BattleView: React.FC<BattleViewProps> = ({
  t,
  theme,
  stage,
  setup,
  questions,
  appearance,
  weaponId,
  gaugeVariant,
  gold,
  daifukuCount,
  glossary,
  showFurigana = false,
  onSpendGold,
  onConsumeDaifuku,
  onFinish,
}) => {
  const [daifukuUsed, setDaifukuUsed] = useState(false);
  const [hiddenOption, setHiddenOption] = useState<string | null>(null);

  // 戰鬥時隱藏全站導覽／頁尾／浮動入口，讓 100dvh 舞台貼齊視窗、選項不被推到首屏外。
  useEffect(() => {
    document.body.classList.add('vrpg-battle-mode');
    return () => document.body.classList.remove('vrpg-battle-mode');
  }, []);

  const battle = useVocabRpgBattle({
    setup,
    questions,
    timeLimitMs: stage.timeLimitMs ?? 0,
  });

  const { setScene } = useBgm();
  // 一般妖怪戰與守關首領戰各自使用專屬 BGM；回到地圖交還浮空島曲。
  useEffect(() => {
    setScene(stage.kind === 'boss' ? 'vocabBoss' : 'vocabBattle');
    return () => setScene('vocabIsland');
  }, [setScene, stage.kind]);

  const lastFeedback = useRef<BattleFeedback | null>(null);
  useEffect(() => {
    const current = battle.feedback;
    if (!current || current === lastFeedback.current) return undefined;
    lastFeedback.current = current;
    if (current.ultimate) {
      playVocabUltimate();
      return undefined;
    }
    if (!current.correct) {
      playVocabMiss();
      return undefined;
    }
    playVocabCast();
    const critical = Boolean(current.resolution?.critical);
    const timer = window.setTimeout(() => playVocabHit(critical), 180);
    return () => window.clearTimeout(timer);
  }, [battle.feedback]);

  const { state, question, feedback, remainingMs } = battle;
  const reachedFever = state.maxCombo >= 3;
  const glossaryEntry = question ? glossary[question.wordId] : undefined;
  const enemyName = t(OPPONENT_LABEL_KEY[stage.enemyId]);
  const blindTest = isBlindTestStage(stage);
  // 逆向選字題的題幹本身就是平假名，再標一次讀音只會變成送分；盲測時一律不顯示。
  const furigana = showFurigana && !blindTest && question && question.kind !== 'kanji_reverse'
    ? glossaryEntry?.reading ?? null
    : null;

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
    <div className="vrpg-battle mx-auto w-full max-w-full overflow-x-hidden md:max-w-4xl" data-stage={stage.kind}>
      <header className="vrpg-topbar">
        <button type="button" onClick={retreat}>{t('vrpg.battle.retreat')}</button>
        <span>{t('vrpg.battle.stageProgress', battle.progress)}</span>
        <span className={reachedFever ? 'vrpg-fever' : 'vrpg-combo'}>
          {reachedFever ? t('vrpg.battle.fever') : t('vrpg.battle.combo', { count: state.combo })}
        </span>
        <span aria-hidden="true">{enemyName}</span>
      </header>

      {blindTest ? (
        <p className="vrpg-blind-test" role="note">{t('vrpg.battle.blindTest')}</p>
      ) : null}

      <BattleStage
        t={t}
        theme={theme}
        env={stage.env ?? 'shrine'}
        enemyId={stage.enemyId}
        enemyName={enemyName}
        appearance={appearance}
        weaponId={weaponId}
        playerHp={state.playerHp}
        playerMaxHp={setup.playerMaxHp}
        enemyHp={state.enemyHp}
        enemyMaxHp={setup.enemyMaxHp}
        attackPulse={battle.attackPulse}
        hitPulse={battle.hitPulse}
        ultimatePulse={battle.ultimatePulse}
        wrongPulse={battle.wrongPulse}
        status={state.status}
        damagePopups={battle.damagePopups}
      />

      <div className="vrpg-control-panel">
        <section className="vrpg-question">
          {question ? (
            <QuestionCard
              t={t}
              question={question}
              remainingMs={stage.timeLimitMs ? remainingMs : null}
              furigana={furigana}
            />
          ) : null}
          <div className="vrpg-command-row">
            <div className="vrpg-ultimate-gauge">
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
            <div className="vrpg-battle-tools">
              {setup.canRemoveOption ? (
                <button
                  type="button"
                  className="vrpg-btn ghost"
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
                  disabled={state.status !== 'active' || state.playerHp >= setup.playerMaxHp}
                  onClick={handleDaifuku}
                  aria-label={t('vrpg.battle.daifuku', { count: daifukuCount })}
                  title={t('vrpg.battle.daifuku', { count: daifukuCount })}
                >
                  +30
                </button>
              ) : null}
            </div>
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
          reveal={buildRevealRows(question?.answer ?? '', glossaryEntry).map((row) => ({
            label: t(REVEAL_LABEL_KEY[row.key]),
            value: row.value,
            japanese: JAPANESE_REVEAL_KEYS.has(row.key),
          }))}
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

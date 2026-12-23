'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useProgress } from '../../hooks/useProgress';
import { VOCAB_LOW_CH1 } from '../../data/vocabRpg/vocabLow';
import { VOCAB_MID_N3 } from '../../data/vocabRpg/vocab-mid-n3';
import { VOCAB_HIGH_N1 } from '../../data/vocabRpg/vocab-high-n1';
import { chapterPool, chapterReview, findStageDef, stageWords } from '../../data/vocabRpg/chapters';
import { findVocabRpgItem, WEAPON_GAUGE_VARIANT } from '../../data/vocabRpg/equipment';
import { generateQuestions, meaningText } from '../../utils/vocabRpg/questionGenerator';
import { resolveBattleSetup, showsFuriganaForStage } from '../../utils/vocabRpg/equipment';
import { nextStageId, wrongWordIdsOf } from '../../utils/vocabRpg/stageFlow';
import { CHAPTER_1_ID, CHAPTER_2_ID, CHAPTER_3_ID } from '../../utils/vocabRpg/constants';
import { applyAdminUnlock, lockAdminState, readAdminUnlock, resolveAdminUnlock } from '../../utils/vocabRpg/adminLock';
import { withWrongWords, withoutWrongWords } from '../../utils/vocabRpg/storage';
import { useBgm } from '../audio/BgmManager';
import { playShopEquip } from '../../utils/soundEffects';
import { useVocabRpgSave } from './hooks/useVocabRpgSave';
import { useVocabRpgText, useVocabRpgTheme } from './useVocabRpgText';
import ChapterMapView from './ChapterMapView';
import TeaShopView from './TeaShopView';
import BattleView, { type BattleOutcome } from './BattleView';
import MistakeDrillSheet from './MistakeDrillSheet';
import IslandLockScreen from './IslandLockScreen';
import { ResultSheet } from './ResultSheet';
import type { VocabRpgZoneId } from './zones';
import type { VocabQuestion, VocabRpgReward, VocabRpgStageDef } from '../../utils/vocabRpg/types';

type View = 'map' | 'shop' | 'battle';

interface BattleSession {
  stage: VocabRpgStageDef;
  questions: VocabQuestion[];
}

interface ResultState {
  outcome: BattleOutcome;
  stage: VocabRpgStageDef;
  drillQuestions: VocabQuestion[];
}

/** 各章首領淨化後的結算副標（英文模式同樣走字典）。 */
const BOSS_CLEARED_KEY: Record<string, string> = {
  [CHAPTER_1_ID]: 'vrpg.result.bossCleared',
  [CHAPTER_2_ID]: 'vrpg.result.bossClearedMid',
  [CHAPTER_3_ID]: 'vrpg.result.bossClearedHigh',
};

/** 島嶼主頁：戰區分頁 → 章節地圖 → 茶屋／戰鬥 → 結算與錯題特訓。 */
export default function VocabRpgIslandPage() {
  const router = useRouter();
  const { t, lang } = useVocabRpgText();
  const theme = useVocabRpgTheme();
  const { save, update, buyItem, equipItem } = useVocabRpgSave();
  const { setScene } = useBgm();
  const { progress, addCoins, spendCoins, markQuiz } = useProgress();
  const [view, setView] = useState<View>('map');
  const [zone, setZone] = useState<VocabRpgZoneId>('low');
  const [session, setSession] = useState<BattleSession | null>(null);
  const [result, setResult] = useState<ResultState | null>(null);
  const [drillOpen, setDrillOpen] = useState(false);
  const [pendingReward, setPendingReward] = useState<VocabRpgReward | null>(null);
  const [unlocked, setUnlocked] = useState(false);

  // 浮空島地圖／行前整備／道具屋茶屋共用同一首海島 BGM；離開本島即淡出恢復群島曲。
  useEffect(() => {
    setScene('vocabIsland');
    return () => setScene('islands');
  }, [setScene]);

  useEffect(() => {
    // 站長可用 ?rpg_preview=KOUICHI2026 直接進站，解鎖狀態會寫入 localStorage。
    applyAdminUnlock(resolveAdminUnlock({ stored: null, search: window.location.search }));
    setUnlocked(readAdminUnlock());
  }, []);

  const glossary = useMemo(() => Object.fromEntries(
    [...VOCAB_LOW_CH1, ...VOCAB_MID_N3, ...VOCAB_HIGH_N1].map((word) => [
      word.id,
      { reading: word.reading, meaning: meaningText(word, lang), example: word.example?.ja },
    ]),
  ), [lang]);

  const startStage = useCallback((stageId: string) => {
    const stage = findStageDef(stageId);
    if (!stage) return;
    const pool = chapterPool(stage.chapterId);
    let targets = stageWords(stage);
    if (stage.kind === 'review') {
      const wrongIds = wrongWordIdsOf(save, stage.chapterId);
      targets = pool.filter((word) => wrongIds.includes(word.id));
      if (targets.length === 0) return;
    }
    const questions = generateQuestions({ stage, pool, targetWords: targets, locale: lang });
    setSession({ stage, questions });
    setResult(null);
    setView('battle');
  }, [lang, save]);

  const finishBattle = (outcome: BattleOutcome) => {
    if (!session) return;
    const chapterId = session.stage.chapterId;
    const pool = chapterPool(chapterId);
    addCoins(outcome.reward.gold);
    const purifiedDuringReview = session.stage.kind === 'review'
      ? session.questions
        .map((question) => question.wordId)
        .filter((wordId) => !outcome.wrongWordIds.includes(wordId))
      : [];
    update((current) => {
      const withNewMistakes = withWrongWords(current, chapterId, outcome.wrongWordIds);
      // 錯題淨化戰答對的單字會從錯題清單移除，代表這次真的記住了。
      return purifiedDuringReview.length > 0
        ? withoutWrongWords(withNewMistakes, chapterId, purifiedDuringReview)
        : withNewMistakes;
    });
    if (outcome.kind === 'victory') {
      update((current) => ({
        ...current,
        clearedStages: {
          ...current.clearedStages,
          [session.stage.id]: Math.max(current.clearedStages[session.stage.id] ?? 0, outcome.reward.stars),
        },
      }));
    } else if (outcome.pendingReward) {
      setPendingReward(outcome.pendingReward);
    }
    if (outcome.lanternSync && outcome.wrongWordIds.length > 0) {
      outcome.wrongWordIds.forEach((wordId) => markQuiz(`vocab-rpg:${wordId}`, false, 'vocab-rpg-island'));
    }
    const drillWords = pool.filter((word) => outcome.wrongWordIds.includes(word.id));
    const drillQuestions = outcome.kind === 'retreat' && drillWords.length > 0
      ? generateQuestions({
        stage: chapterReview(chapterId),
        pool,
        targetWords: drillWords,
        locale: lang,
        seed: 'drill',
      })
      : [];
    setResult({ outcome, stage: session.stage, drillQuestions });
    setSession(null);
    setView('map');
  };

  const closeResult = () => {
    setResult(null);
    setDrillOpen(false);
  };

  const completeDrill = (allCorrect: boolean) => {
    if (allCorrect && pendingReward) addCoins(pendingReward.gold);
    setPendingReward(null);
    closeResult();
  };

  const exitPreview = () => {
    lockAdminState();
    router.push('/');
  };

  if (!unlocked) {
    return <IslandLockScreen t={t} onUnlocked={() => setUnlocked(true)} />;
  }

  const resultPool = result ? chapterPool(result.stage.chapterId) : [];

  return (
    <div className="vrpg-shell">
      <button type="button" className="vrpg-admin-badge" onClick={exitPreview}>
        {t('vrpg.admin.previewBadge')} · {t('vrpg.admin.exitPreview')}
      </button>

      {view === 'map' ? (
        <ChapterMapView
          t={t}
          theme={theme}
          save={save}
          gold={progress.coins}
          zone={zone}
          onZoneChange={setZone}
          onSelectStage={startStage}
          onOpenShop={() => setView('shop')}
          onExit={() => router.push('/')}
        />
      ) : null}

      {view === 'shop' ? (
        <TeaShopView
          t={t}
          theme={theme}
          save={save}
          gold={progress.coins}
          appearance={progress.appearance}
          onBuy={(itemId) => {
            const item = findVocabRpgItem(itemId);
            if (!item) return;
            if (!spendCoins(item.price)) return;
            buyItem(itemId);
            playShopEquip();
          }}
          onEquip={(itemId) => {
            equipItem(itemId);
            playShopEquip();
          }}
          onClose={() => setView('map')}
        />
      ) : null}

      {view === 'battle' && session ? (
        <BattleView
          t={t}
          theme={theme}
          stage={session.stage}
          setup={resolveBattleSetup({
            weaponId: save.equippedWeapon,
            talismanId: save.equippedTalisman,
          }, session.stage.enemyHp)}
          questions={session.questions}
          appearance={progress.appearance}
          weaponId={save.equippedWeapon}
          gaugeVariant={WEAPON_GAUGE_VARIANT[save.equippedWeapon] ?? 'magatama'}
          gold={progress.coins}
          daifukuCount={save.consumables.matcha_daifuku ?? 0}
          glossary={glossary}
          showFurigana={showsFuriganaForStage(save, session.stage)}
          onSpendGold={(amount) => spendCoins(amount)}
          onConsumeDaifuku={() => update((current) => {
            const count = current.consumables.matcha_daifuku ?? 0;
            const next = { ...current.consumables };
            if (count <= 1) delete next.matcha_daifuku;
            else next.matcha_daifuku = count - 1;
            return { ...current, consumables: next };
          })}
          onFinish={finishBattle}
        />
      ) : null}

      {result && !drillOpen ? (
        <ResultSheet
          t={t}
          title={result.outcome.kind === 'victory'
            ? `${t('vrpg.result.victoryTitle')}${result.stage.kind === 'boss'
              ? ` · ${t(BOSS_CLEARED_KEY[result.stage.chapterId] ?? 'vrpg.result.bossCleared')}`
              : ''}`
            : t('vrpg.result.retreatDone')}
          description={result.outcome.reward.perfect ? t('vrpg.result.perfect') : undefined}
          stats={[
            { label: t('vrpg.result.gold'), value: `${result.outcome.reward.gold}` },
            { label: t('vrpg.result.exp'), value: `${result.outcome.reward.exp}` },
            { label: t('vrpg.result.stars'), value: t('vrpg.map.stars', { count: result.outcome.reward.stars }) },
          ]}
          wrongWords={result.outcome.wrongWordIds.map((wordId) => {
            const word = resultPool.find((entry) => entry.id === wordId);
            return { word: word?.word ?? wordId, meaning: word ? meaningText(word, lang) : '' };
          })}
          actions={[
            result.drillQuestions.length > 0
              ? { label: t('vrpg.result.quickDrill'), onClick: () => setDrillOpen(true), variant: 'primary' as const }
              : {
                label: t('vrpg.result.nextStage'),
                onClick: () => {
                  const next = nextStageId(save, result.stage.chapterId);
                  closeResult();
                  startStage(next);
                },
                variant: 'primary' as const,
              },
            { label: t('vrpg.result.backToMap'), onClick: closeResult, icon: 'torii' as const },
          ]}
        />
      ) : null}

      {result && drillOpen && result.drillQuestions.length > 0 ? (
        <MistakeDrillSheet
          t={t}
          questions={result.drillQuestions}
          onComplete={completeDrill}
          onSkip={() => { setPendingReward(null); closeResult(); }}
        />
      ) : null}
    </div>
  );
}

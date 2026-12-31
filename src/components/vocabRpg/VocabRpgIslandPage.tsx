'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useProgress } from '../../hooks/useProgress';
import { VOCAB_LOW_CH1 } from '../../data/vocabRpg/vocabLow';
import { VOCAB_MID_N3 } from '../../data/vocabRpg/vocab-mid-n3';
import { VOCAB_HIGH_N1 } from '../../data/vocabRpg/vocab-high-n1';
import { chapterPool, findStageDef, stageWords } from '../../data/vocabRpg/chapters';
import { findVocabRpgItem, WEAPON_GAUGE_VARIANT } from '../../data/vocabRpg/equipment';
import { generateQuestions, meaningText, exampleTranslationText } from '../../utils/vocabRpg/questionGenerator';
import { createRunSeed } from '../../features/vocabRpg/engine/runSeed';
import { resolveBattleSetup, showsFuriganaForStage } from '../../utils/vocabRpg/equipment';
import { nextStageId, wrongWordIdsOf } from '../../utils/vocabRpg/stageFlow';
import { CHAPTER_1_ID, CHAPTER_2_ID, CHAPTER_3_ID } from '../../utils/vocabRpg/constants';
import { settleBattle } from '../../features/vocabRpg/engine/battleSettlement';
import { generateJlptMockExam, gradeJlptMockExam } from '../../features/vocabRpg/engine/jlptMockExamEngine';
import { withWrongWords } from '../../features/vocabRpg/persistence/storage';
import { useBgm } from '../audio/BgmManager';
import { playShopEquip } from '../../utils/soundEffects';
import { useVocabRpgSave } from './hooks/useVocabRpgSave';
import { useVocabRpgText, useVocabRpgTheme } from './useVocabRpgText';
import ChapterMapView from './ChapterMapView';
import TeaShopView from './TeaShopView';
import BattleView, { type BattleOutcome } from './BattleView';
import MistakeDrillSheet from './MistakeDrillSheet';
import { ResultSheet } from './ResultSheet';
import JlptMockExamView from './JlptMockExamView';
import JlptMockResultView from './JlptMockResultView';
import type { VocabRpgZoneId } from './zones';
import type { VocabQuestion, VocabRpgReward, VocabRpgStageDef } from '../../utils/vocabRpg/types';
import type { JlptMockExam, JlptMockGradeResult, JlptMockLevel } from '../../features/vocabRpg/jlptMockTypes';

type View = 'map' | 'shop' | 'battle' | 'mock-exam' | 'mock-result';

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
  const [mockTimed, setMockTimed] = useState(false);
  const [mockExam, setMockExam] = useState<JlptMockExam | null>(null);
  const [mockResult, setMockResult] = useState<JlptMockGradeResult | null>(null);
  const creditedExamIdRef = React.useRef<string | null>(null);

  // 浮空島地圖／行前整備／道具屋茶屋共用同一首海島 BGM；離開本島即淡出恢復群島曲。
  useEffect(() => {
    setScene('vocabIsland');
    return () => setScene('islands');
  }, [setScene]);

  const glossary = useMemo(() => Object.fromEntries(
    [...VOCAB_LOW_CH1, ...VOCAB_MID_N3, ...VOCAB_HIGH_N1].map((word) => [
      word.id,
      {
        reading: word.reading,
        meaning: meaningText(word, lang),
        example: word.example?.ja,
        exampleTranslation: exampleTranslationText(word, lang),
      },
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
    // 每次進關取新的隨機種子：同一關重打時題目順序與選項排列都會不同。
    const questions = generateQuestions({ stage, pool, targetWords: targets, locale: lang, seed: createRunSeed(stage.id) });
    setSession({ stage, questions });
    setResult(null);
    setView('battle');
  }, [lang, save]);

  const finishBattle = (outcome: BattleOutcome) => {
    if (!session) return;
    const settlement = settleBattle({
      save,
      stage: session.stage,
      questions: session.questions,
      outcome,
      locale: lang,
    });
    addCoins(settlement.goldEarned);
    // 結算 reducer 已把錯題、淨化與星數算完，這裡只負責落地。
    update(() => settlement.save);
    if (settlement.pendingReward) setPendingReward(settlement.pendingReward);
    settlement.notebookWrongWordIds.forEach((wordId) => markQuiz(`vocab-rpg:${wordId}`, false, 'vocab-rpg-island'));
    setResult({ outcome, stage: session.stage, drillQuestions: settlement.drillQuestions });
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

  const startMockExam = useCallback((level: JlptMockLevel) => {
    const nextExam = generateJlptMockExam({
      level,
      timed: mockTimed,
      seed: createRunSeed(`mock-${level}`),
    });
    setMockExam(nextExam);
    setMockResult(null);
    setView('mock-exam');
  }, [mockTimed]);

  const submitMockExam = useCallback((answers: Record<string, string>) => {
    if (!mockExam) return;
    if (creditedExamIdRef.current === mockExam.id) return;
    creditedExamIdRef.current = mockExam.id;
    const graded = gradeJlptMockExam(mockExam, answers, true);
    if (graded.goldEarned > 0) addCoins(graded.goldEarned);
    const chapterEntries = Object.entries(graded.chapterWrongMap);
    if (chapterEntries.length > 0) {
      update((current) => chapterEntries.reduce(
        (acc, [chapterId, wordIds]) => withWrongWords(acc, chapterId, wordIds),
        current,
      ));
    }
    graded.wrongWordIds.forEach((wordId) => markQuiz(`vocab-rpg:${wordId}`, false, 'vocab-rpg-island'));
    setMockResult(graded);
    setMockExam(null);
    setView('mock-result');
  }, [addCoins, markQuiz, mockExam, update]);

  const resultPool = result ? chapterPool(result.stage.chapterId) : [];

  return (
    <div className="vrpg-shell">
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
          mockTimed={mockTimed}
          onToggleMockTimed={setMockTimed}
          onStartMockExam={startMockExam}
        />
      ) : null}

      {view === 'mock-exam' && mockExam ? (
        <JlptMockExamView
          t={t}
          exam={mockExam}
          onSubmit={submitMockExam}
          onExit={() => {
            setMockExam(null);
            setZone('mock');
            setView('map');
          }}
        />
      ) : null}

      {view === 'mock-result' && mockResult ? (
        <JlptMockResultView
          t={t}
          lang={lang}
          result={mockResult}
          onRetry={startMockExam}
          onBackLobby={() => {
            setMockResult(null);
            setZone('mock');
            setView('map');
          }}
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

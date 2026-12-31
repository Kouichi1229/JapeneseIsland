'use client';

import { useEffect, useMemo } from 'react';
import { GameIcon } from '../../ui/GameIcons';
import { KEIGO_ACTS, KEIGO_FRIEND_ENDING, getKeigoAct } from '../../../data/keigo';
import type { KeigoOption } from '../../../data/keigo';
import { KEIGO_UI, KEIGO_UI_TEXT, keigoUiText } from '../../../data/keigo/ui';
import {
  composeKeigoBlank,
  currentKeigoQuestion,
  keigoOverallQuestionNumber,
  keigoProgress,
  type KeigoDialogueState,
} from '../../../features/keigo/engine/keigoDialogue';
import { keigoActionCue, keigoCoaching, keigoKnowledgeFormula, resolveKeigoName } from '../../../features/keigo/engine/keigoCoaching';
import { KEIGO_STATION_COUNT, keigoNextStationId, keigoStationRange } from '../../../features/keigo/engine/keigoStationFlow';
import { TEA_STREET_STATIONS } from '../../../features/world/engine/teaStreetLayout';
import { playKeigoVoice, stopKeigoVoice } from '../../../features/keigo/audio/keigoVoicePlayer';
import KeigoActionBadge from './KeigoActionBadge';
import KeigoContextPill from './KeigoContextPill';
import KeigoFormulaCard from './KeigoFormulaCard';
import KeigoNoticeBoard from './KeigoNoticeBoard';

function standardAnnouncement(): string[] {
  const act = getKeigoAct(5);
  return act.questions.map((question) => {
    const correct = question.options.find((option) => option.kind === 'correct');
    return composeKeigoBlank(question.blankJa, correct ?? null);
  });
}

/**
 * 茶街敬語浮層：比照沖繩中央磨砂浮層，整塊面板居中、台詞與選項一律置中，
 * 沒有 NPC 圖片欄；關閉鈕固定在右上角，標題欄留出空間，長標題折行也不會壓到 ✕。
 * 每題依序給「對象與立場標籤 → NPC 台詞 → 選項」，答對後補上句型公式卡；
 * 端菓子、接茶碗、蓋印貼公告等關鍵動作在浮層頂部演一次徽章動畫。
 */
export default function KeigoDialogueOverlay({
  state,
  english,
  playerName,
  onAnswer,
  onAdvance,
  onFinishStation,
  onClaimCertificate,
  onClose,
}: {
  state: KeigoDialogueState;
  english: boolean;
  playerName: string;
  onAnswer: (optionId: string) => void;
  onAdvance: () => void;
  /** 本站見習跑完：收掉浮層、更新見習進度並提示下一站。 */
  onFinishStation: () => void;
  /** 完結公告：領取見習證書並返回主島；沒傳就只關掉浮層。 */
  onClaimCertificate?: () => void;
  onClose: () => void;
}) {
  const act = getKeigoAct(state.actId);
  const question = currentKeigoQuestion(state);
  const progress = keigoProgress(state);
  const overallQuestion = keigoOverallQuestionNumber(state);
  const station = keigoStationRange(act.stationId);
  const nextStation = keigoNextStationId(act.stationId);
  const nextStationSpec = nextStation ? TEA_STREET_STATIONS.find((entry) => entry.id === nextStation) ?? null : null;
  const selected = useMemo(
    () => question.options.find((option) => option.id === state.selectedOptionId) ?? null,
    [question, state.selectedOptionId],
  );
  const isBlank = Boolean(question.blankJa);
  const composed = composeKeigoBlank(question.blankJa, selected);
  const localeText = (zh: string | undefined, en: string | undefined) => (english ? en ?? '' : zh ?? '');
  const announcement = useMemo(standardAnnouncement, []);
  const title = english ? act.titleEn : act.titleZh;
  const coaching = keigoCoaching(question.id);
  const knowledgeFormula = keigoKnowledgeFormula(question.id);
  const actionCue = keigoActionCue(question.id, state.outcome);
  const claimCertificate = onClaimCertificate ?? onClose;

  useEffect(() => {
    if (state.phase === 'asking' && question.npcVoice) playKeigoVoice(question.npcVoice);
    if (state.phase === 'answered' && state.outcome !== 'wrong' && question.answerVoice) playKeigoVoice(question.answerVoice);
    if (state.phase === 'finished') playKeigoVoice(KEIGO_FRIEND_ENDING.voice);
    return () => stopKeigoVoice();
  }, [state.phase, state.actId, state.questionIndex, question.npcVoice, question.answerVoice]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      onClose();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  const replayVoice = () => {
    if (state.phase === 'finished') { playKeigoVoice(KEIGO_FRIEND_ENDING.voice); return; }
    if (state.phase === 'answered' && question.answerVoice) { playKeigoVoice(question.answerVoice); return; }
    playKeigoVoice(question.npcVoice);
  };

  const hasReplay = state.phase === 'finished'
    || (state.phase === 'answered' && Boolean(question.answerVoice))
    || (state.phase === 'asking' && Boolean(question.npcVoice));
  const answeredOption = state.outcome && state.outcome !== 'wrong' ? selected : null;

  const optionButton = (option: KeigoOption, index: number) => {
    const isChosen = state.selectedOptionId === option.id;
    const reveal = state.phase !== 'asking';
    const tone = isChosen && option.kind === 'wrong'
      ? 'is-awkward'
      : isChosen && option.kind === 'knowledge'
        ? 'is-knowledge'
        : state.outcome === 'correct' && option.kind === 'correct'
          ? 'is-correct'
          : '';
    return <button
      key={option.id}
      type="button"
      className={`keigo-frost-option ${isChosen ? 'is-chosen' : ''} ${tone}`}
      disabled={reveal}
      onClick={() => onAnswer(option.id)}
    >
      <span className="keigo-frost-option-index">{index + 1}</span>
      <span className="keigo-frost-option-text">
        <span lang="ja">{resolveKeigoName(option.labelJa, playerName)}</span>
        <small>{resolveKeigoName(localeText(option.labelZh, option.labelEn), playerName)}</small>
      </span>
    </button>;
  };

  return <div className="keigo-frost-layer" role="presentation">
    <section className={`keigo-frost-panel ${state.phase === 'finished' ? 'is-finished' : ''}`} role="dialog" aria-modal="true" aria-labelledby="keigo-dialog-title">
      <button type="button" className="keigo-frost-close" onClick={onClose} aria-label={english ? 'Close dialogue' : KEIGO_UI.closeDialogue}>×</button>
      <header className="keigo-frost-head">
        <p className="keigo-frost-eyebrow"><GameIcon name="torii" size={12} /> {english ? `KANAZAWA KEIGO · STOP ${station.stationIndex} / ${KEIGO_STATION_COUNT}` : KEIGO_UI.stationEyebrow(station.stationIndex, KEIGO_STATION_COUNT)}</p>
        <h3 id="keigo-dialog-title">{title}{act.titleJa !== title && <small lang="ja">{act.titleJa}</small>}</h3>
        <p className="keigo-frost-role">{english ? `Question ${overallQuestion} / ${progress.total}` : KEIGO_UI.questionProgress(overallQuestion, progress.total)}</p>
      </header>

      {actionCue && <KeigoActionBadge key={`${question.id}-${state.outcome}`} cue={actionCue} english={english} />}

      {state.phase === 'finished'
        ? <div className="keigo-frost-body">
          <KeigoNoticeBoard
            lines={announcement}
            english={english}
            onReplayVoice={replayVoice}
            onClaimCertificate={claimCertificate}
          />
        </div>
        : <div className="keigo-frost-body">
          {coaching && <KeigoContextPill context={coaching.context} english={english} />}
          <div className="keigo-frost-line-row">
            {question.npcLineJa && <p className="keigo-frost-line" lang="ja">{resolveKeigoName(question.npcLineJa, playerName)}</p>}
            {hasReplay && <button type="button" className="keigo-frost-replay" onClick={replayVoice}>
              <GameIcon name="sound" size={13} /> {english ? 'Replay voice' : KEIGO_UI.replayVoice}
            </button>}
          </div>
          {(question.npcLineZh || question.npcLineEn) && <p className="keigo-frost-trans">{resolveKeigoName(localeText(question.npcLineZh, question.npcLineEn), playerName)}</p>}

          <p className="keigo-frost-prompt">{english ? question.promptEn : question.promptZh}</p>
          {isBlank && <p className="keigo-frost-blank" lang="ja">{question.blankJa?.replace('{answer}', '＿＿')}</p>}

          <div className="keigo-frost-options" role="group" aria-label={english ? 'Answer options' : KEIGO_UI.npcLabel}>
            {question.options.map(optionButton)}
          </div>

          {state.outcome === 'wrong' && selected && <div className="keigo-frost-feedback is-wrong">
            <p>{resolveKeigoName(localeText(selected.hintZh, selected.hintEn), playerName)}</p>
          </div>}
          {state.outcome === 'knowledge' && selected && <div className="keigo-frost-feedback is-knowledge">
            <p className="keigo-frost-feedback-title">{keigoUiText(KEIGO_UI_TEXT.knowledgeFeedbackTitle, english)}</p>
            <p>{resolveKeigoName(localeText(selected.knowledgeZh, selected.knowledgeEn), playerName)}</p>
            {isBlank && composed && <p className="keigo-frost-composed" lang="ja">{composed}</p>}
            {coaching && <KeigoFormulaCard formula={knowledgeFormula ?? coaching.formula} english={english} playerName={playerName} />}
            <button type="button" className="keigo-frost-primary" onClick={onAdvance}>
              <GameIcon name="arrowRight" size={14} /> {english ? 'Continue' : KEIGO_UI.continueLabel}
            </button>
          </div>}
          {state.outcome === 'correct' && state.phase === 'answered' && answeredOption && <div className="keigo-frost-feedback is-correct">
            <p>{english ? 'Correct. The story moves on.' : KEIGO_UI.correctAdvance}</p>
            {isBlank && composed && <p className="keigo-frost-composed" lang="ja">{composed}</p>}
            {coaching && <KeigoFormulaCard formula={coaching.formula} english={english} playerName={playerName} />}
            <button type="button" className="keigo-frost-primary" onClick={onAdvance}>
              <GameIcon name="arrowRight" size={14} /> {english ? 'Continue' : KEIGO_UI.continueLabel}
            </button>
          </div>}

          {state.phase === 'act-complete' && <div className="keigo-frost-feedback is-complete">
            <p className="keigo-frost-complete-title"><GameIcon name="sparkle" size={14} /> {english ? 'Station complete' : KEIGO_UI.stationComplete}</p>
            <p>{nextStationSpec
              ? (english ? `Step outside and walk on to the ${nextStationSpec.nameEn}.` : KEIGO_UI.nextStationHint(nextStationSpec.nameZh))
              : (english ? 'Your apprenticeship at all five stops is complete. Please look at the riverside board.' : KEIGO_UI.allStationsDone)}</p>
            <button type="button" className="keigo-frost-primary" onClick={onFinishStation}>
              <GameIcon name="arrowRight" size={14} /> {english ? 'Continue' : KEIGO_UI.continueLabel}
            </button>
          </div>}
        </div>}

      <div className="keigo-act-dots" aria-hidden="true">
        {KEIGO_ACTS.map((entry) => <span key={entry.id} className={`keigo-act-dot ${entry.id === state.actId ? 'is-active' : ''} ${state.completedActIds.includes(entry.id) ? 'is-done' : ''}`} />)}
      </div>
    </section>
  </div>;
}

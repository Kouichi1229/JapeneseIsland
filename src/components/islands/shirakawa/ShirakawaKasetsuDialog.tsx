'use client';

import { useEffect } from 'react';
import { GameIcon } from '../../ui/GameIcons';
import type { ShirakawaCopy } from '../../../data/shirakawa/ui';
import type { ShirakawaViewCopy } from '../../../data/shirakawa/uiView';
import { SHIRAKAWA_STATION_TOTAL } from '../../../data/shirakawa/kasetsu';
import type { ShirakawaOption } from '../../../data/shirakawa/kasetsu';
import { shirakawaScramble } from '../../../data/shirakawa/kasetsu/scramble';
import {
  currentKasetsuLesson,
  currentKasetsuOption,
  currentKasetsuQuestion,
  kasetsuOnLastQuestion,
  kasetsuProgress,
  kasetsuShouldPlayReactionVoice,
  type ShirakawaKasetsuState,
} from '../../../features/shirakawa/engine/shirakawaKasetsuFlow';
import { fillShirakawaTemplate, resolveShirakawaName } from '../../../features/shirakawa/engine/shirakawaKasetsuCopy';
import { playShirakawaVoice, stopShirakawaVoice } from '../../../features/shirakawa/audio/shirakawaKasetsuVoice';
import { shirakawaIsChiefLesson } from '../../../features/shirakawa/engine/shirakawaChiefChallenge';
import ShirakawaContextPill from './ShirakawaContextPill';
import ShirakawaFormulaCard from './ShirakawaFormulaCard';
import ShirakawaScrambleBoard from './ShirakawaScrambleBoard';

/**
 * 白川鄉冬夜・假設句型實境對話浮層（暖米色和紙高對比）。
 *
 * 打開浮層自動播放本句 NPC 語音；台詞旁是「🔊 重聽語音」膠囊。
 * 選項文字只寫自然語意，錯因解析留在選錯後的 NPC 反應提示框，
 * 答對後才展開假設句型接續高亮與白話積木公式卡。
 */
export default function ShirakawaKasetsuDialog({
  state,
  copy,
  viewCopy,
  english,
  playerName,
  nextStationTitle,
  onAnswer,
  onAdvance,
  onFinish,
  onScrambleWrong,
  onClose,
}: {
  state: ShirakawaKasetsuState;
  copy: ShirakawaCopy;
  /** 望遠鏡賞景與語塊拖曳的白川鄉專屬文案。 */
  viewCopy: ShirakawaViewCopy;
  english: boolean;
  playerName: string;
  /** 本站完成後要前往的下一站標題；第六站為 null。 */
  nextStationTitle: string | null;
  onAnswer: (optionId: string) => void;
  onAdvance: () => void;
  onFinish: () => void;
  /** 語序拼錯時讓村長歪頭（不改動對話狀態）。 */
  onScrambleWrong: () => void;
  onClose: () => void;
}) {
  const lesson = currentKasetsuLesson(state);
  const question = currentKasetsuQuestion(state);
  const progress = kasetsuProgress(state);
  const selected = currentKasetsuOption(state);
  const chief = shirakawaIsChiefLesson(state.lessonId);
  const scramble = chief ? shirakawaScramble(question.id) : undefined;
  const scrambleMode = Boolean(scramble);
  const opening = state.questionIndex === 0 ? lesson.opening : undefined;
  const stationIndex = lesson.station ?? null;
  const title = english ? lesson.titleEn : lesson.titleZh;

  useEffect(() => {
    if (state.phase !== 'asking') return;
    playShirakawaVoice(opening?.voice ?? question.npcVoice);
    return () => stopShirakawaVoice();
  }, [state.phase, state.lessonId, state.questionIndex, opening?.voice, question.npcVoice]);

  useEffect(() => {
    if (!selected || selected.kind === 'correct') return;
    if (!kasetsuShouldPlayReactionVoice(state, selected)) return;
    playShirakawaVoice(selected.reactionVoice);
  }, [selected?.id]);

  useEffect(() => {
    if (state.phase !== 'answered' || !question.successVoice) return;
    playShirakawaVoice(question.successVoice);
  }, [state.phase, question.id, question.successVoice]);

  const replayVoice = () => {
    if (state.phase === 'answered' && question.successVoice) {
      playShirakawaVoice(question.successVoice);
      return;
    }
    playShirakawaVoice(opening?.voice ?? question.npcVoice);
  };

  const bubbleEmoji = state.outcome === 'correct' || state.phase === 'answered'
    ? question.successEmoji
    : selected && state.outcome
      ? selected.emoji
      : lesson.emoji;

  const localeText = (zh: string, en: string) => (english ? en : zh);

  // 作答正確後只留玩家選中的那一顆選項：三個大按鈕同時展開會把詳解與「完成本站」推出畫面。
  const answered = state.phase === 'answered' && state.selectedOptionId !== null;
  const visibleOptions = answered
    ? question.options.filter((option) => option.id === state.selectedOptionId)
    : question.options;

  const optionButton = (option: ShirakawaOption, index: number) => {
    const isChosen = state.selectedOptionId === option.id;
    const reveal = state.phase !== 'asking';
    const tone = isChosen && option.kind !== 'correct'
      ? 'is-awkward'
      : reveal && option.kind === 'correct'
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
        <span lang="ja">{resolveShirakawaName(option.labelJa, playerName)}</span>
        <small>{resolveShirakawaName(localeText(option.labelZh, option.labelEn), playerName)}</small>
      </span>
    </button>;
  };

  const nextLabel = kasetsuOnLastQuestion(state) ? copy.finishStation : copy.continueLabel;
  const eyebrow = chief
    ? copy.challengeEyebrow
    : fillShirakawaTemplate(copy.stationEyebrow, { current: stationIndex ?? 1, total: SHIRAKAWA_STATION_TOTAL });

  return <div className="keigo-frost-layer" role="presentation">
    <section
      className="keigo-frost-panel shirakawa-kasetsu-panel"
      data-phase={state.phase}
      data-outcome={state.outcome ?? 'none'}
      role="dialog"
      aria-modal="true"
      aria-labelledby="shirakawa-kasetsu-title"
    >
      <button type="button" className="keigo-frost-close" onClick={onClose} aria-label={copy.close}>×</button>
      <header className="keigo-frost-head">
        <p className="keigo-frost-eyebrow"><GameIcon name="snow" size={12} /> {eyebrow}</p>
        <h3 id="shirakawa-kasetsu-title">{title}<small lang="ja">{lesson.titleJa}</small></h3>
        <p className="keigo-frost-role">
          {fillShirakawaTemplate(copy.questionProgress, { current: progress.current, total: progress.total })}
        </p>
      </header>

      <div className="keigo-frost-body">
        {state.phase === 'lesson-complete'
          ? <div className="keigo-frost-feedback is-complete">
            <p className="keigo-frost-complete-title">
              <GameIcon name="sparkle" size={14} />
              {chief ? copy.challengeCompleteTitle : copy.stationCompleteTitle}
            </p>
            <p>{chief
              ? copy.challengeCompleteBody
              : nextStationTitle
                ? fillShirakawaTemplate(copy.nextStationHint, { name: nextStationTitle })
                : copy.allStationsDone}</p>
            <button type="button" className="keigo-frost-primary" onClick={onFinish}>
              <GameIcon name="arrowRight" size={14} /> {copy.continueLabel}
            </button>
          </div>
          : <>
            <ShirakawaContextPill context={question.context} copy={copy} english={english} />

            {opening && <>
              <p className="keigo-frost-line" lang="ja">{resolveShirakawaName(opening.ja, playerName)}</p>
              <p className="keigo-frost-trans">{resolveShirakawaName(localeText(opening.zh, opening.en), playerName)}</p>
            </>}

            <div className="keigo-frost-line-row">
              <span className="shirakawa-kasetsu-emoji" aria-hidden="true">{bubbleEmoji}</span>
              <p className="keigo-frost-line" lang="ja">{resolveShirakawaName(question.npcLineJa, playerName)}</p>
              <button type="button" className="keigo-frost-replay" onClick={replayVoice}>
                <GameIcon name="sound" size={13} /> {copy.replayVoice}
              </button>
            </div>
            <p className="keigo-frost-trans">{resolveShirakawaName(localeText(question.npcLineZh, question.npcLineEn), playerName)}</p>

            <p className="keigo-frost-prompt">{localeText(question.promptZh, question.promptEn)}</p>

            {scrambleMode && scramble
              ? <ShirakawaScrambleBoard
                key={question.id}
                question={question}
                scramble={scramble}
                copy={copy}
                viewCopy={viewCopy}
                english={english}
                playerName={playerName}
                solved={state.phase === 'answered'}
                onSolved={() => {
                  const correct = question.options.find((option) => option.kind === 'correct');
                  if (correct) onAnswer(correct.id);
                }}
                onWrong={onScrambleWrong}
                onNext={kasetsuOnLastQuestion(state) ? onFinish : onAdvance}
                nextLabel={kasetsuOnLastQuestion(state) ? copy.scrambleClaimSeal : copy.continueLabel}
                onReplayVoice={replayVoice}
              />
              : <>
                <div className="keigo-frost-options" role="group">
                  {visibleOptions.map((option) => optionButton(option, question.options.indexOf(option)))}
                </div>

                {state.outcome && state.outcome !== 'correct' && selected && <div className="keigo-frost-feedback is-wrong">
                  <p className="keigo-frost-feedback-title">
                    <span className="shirakawa-kasetsu-feedback-emoji" aria-hidden="true">{selected.emoji}</span>
                    {selected.kind === 'joke' ? copy.jokeTitle : copy.nearMissTitle}
                  </p>
                  <p lang="ja">{resolveShirakawaName(selected.reactionJa ?? '', playerName)}</p>
                  <p>{resolveShirakawaName(localeText(selected.reactionZh ?? '', selected.reactionEn ?? ''), playerName)}</p>
                </div>}

                {state.phase === 'answered' && selected && <div className="keigo-frost-feedback is-correct">
                  <p className="keigo-frost-feedback-title">{copy.correctAdvance}</p>
                  <p lang="ja">{resolveShirakawaName(question.successJa, playerName)}</p>
                  <p>{resolveShirakawaName(localeText(question.successZh, question.successEn), playerName)}</p>
                  <p className="shirakawa-kasetsu-knowledge">
                    <span>{copy.knowledgeLabel}</span>
                    {localeText(question.knowledgeZh, question.knowledgeEn)}
                  </p>
                  <ShirakawaFormulaCard
                    formula={question.formula}
                    copy={copy}
                    english={english}
                    playerName={playerName}
                  />
                  <button type="button" className="keigo-frost-primary" onClick={onAdvance}>
                    <GameIcon name="arrowRight" size={14} /> {nextLabel}
                  </button>
                </div>}
              </>}
          </>}
      </div>
    </section>
  </div>;
}

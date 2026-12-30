'use client';

import { useEffect, useMemo } from 'react';
import { GameIcon } from '../../ui/GameIcons';
import { KEIGO_ACTS, KEIGO_FRIEND_ENDING, getKeigoAct } from '../../../data/keigo';
import type { KeigoOption } from '../../../data/keigo';
import { KEIGO_UI } from '../../../data/keigo/ui';
import {
  composeKeigoBlank,
  currentKeigoQuestion,
  keigoOverallQuestionNumber,
  keigoProgress,
  type KeigoDialogueState,
} from '../../../features/keigo/engine/keigoDialogue';
import { playKeigoVoice, stopKeigoVoice } from '../../../features/keigo/audio/keigoVoicePlayer';

function resolveName(text: string, playerName: string): string {
  return text.replace(/\{name\}/g, playerName);
}

function standardAnnouncement(): string[] {
  const act = getKeigoAct(5);
  return act.questions.map((question) => {
    const correct = question.options.find((option) => option.kind === 'correct');
    return composeKeigoBlank(question.blankJa, correct ?? null);
  });
}

export default function KeigoDialogueOverlay({
  state,
  english,
  playerName,
  onAnswer,
  onAdvance,
  onNextAct,
  onClose,
}: {
  state: KeigoDialogueState;
  english: boolean;
  playerName: string;
  onAnswer: (optionId: string) => void;
  onAdvance: () => void;
  onNextAct: () => void;
  onClose: () => void;
}) {
  const act = getKeigoAct(state.actId);
  const question = currentKeigoQuestion(state);
  const progress = keigoProgress(state);
  const overallQuestion = keigoOverallQuestionNumber(state);
  const selected = useMemo(
    () => question.options.find((option) => option.id === state.selectedOptionId) ?? null,
    [question, state.selectedOptionId],
  );
  const isBlank = Boolean(question.blankJa);
  const composed = composeKeigoBlank(question.blankJa, selected);
  const localeText = (zh: string | undefined, en: string | undefined) => (english ? en ?? '' : zh ?? '');
  const announcement = useMemo(standardAnnouncement, []);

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

  const reactionEmoji = selected?.emoji ?? act.emoji;
  const hasReplay = state.phase === 'finished'
    || (state.phase === 'answered' && Boolean(question.answerVoice))
    || (state.phase === 'asking' && Boolean(question.npcVoice));
  const answeredOption = state.outcome && state.outcome !== 'wrong' ? selected : null;

  const optionButton = (option: KeigoOption, index: number) => {
    const isChosen = state.selectedOptionId === option.id;
    const reveal = state.phase !== 'asking';
    return <button
      key={option.id}
      type="button"
      className={`love-option keigo-option ${isChosen ? 'active' : ''} ${isChosen && option.kind === 'wrong' ? 'is-awkward' : ''} ${reveal && option.kind === 'correct' ? 'is-correct' : ''}`}
      disabled={reveal}
      onClick={() => onAnswer(option.id)}
    >
      <span>{index + 1}</span>
      <span className="love-option-body">
        <span lang="ja">{resolveName(option.labelJa, playerName)}</span>
        <small>{resolveName(localeText(option.labelZh, option.labelEn), playerName)}</small>
      </span>
    </button>;
  };

  return <div className="love-dialog-backdrop keigo-backdrop" role="presentation">
    <section className={`love-dialog keigo-dialog ${state.phase === 'finished' ? 'is-finished' : ''}`} role="dialog" aria-modal="true" aria-labelledby="keigo-dialog-title">
      <button type="button" className="love-dialog-close" onClick={onClose} aria-label={english ? 'Close dialogue' : KEIGO_UI.closeDialogue}>×</button>
      <div className="love-dialog-head">
        <p className="love-dialog-eyebrow"><GameIcon name="torii" size={12} /> KANAZAWA KEIGO · ACT {act.id} / 5</p>
        <h3 id="keigo-dialog-title">{english ? act.titleEn : act.titleZh} {act.titleJa !== act.titleZh && <small lang="ja">{act.titleJa}</small>}</h3>
        <p className="love-dialog-role">{english ? `Question ${overallQuestion} / ${progress.total}` : KEIGO_UI.questionProgress(overallQuestion, progress.total)}</p>
      </div>

      {state.phase === 'finished'
        ? <div className="keigo-finish">
          <div className="keigo-stamp-card">
            <p className="keigo-stamp-eyebrow">{english ? 'NOTICE STAMPED ON THE BOARD' : KEIGO_UI.stampedNotice}</p>
            {announcement.map((line, index) => <p key={`announce-${index}`} lang="ja" className="keigo-announce-line">{line}</p>)}
            <span className="keigo-stamp-seal" aria-hidden="true">{KEIGO_UI.sealGlyph}</span>
          </div>
          <div className="keigo-friend">
            <span className="keigo-friend-emoji" aria-hidden="true">🏃</span>
            <div>
              <p className="keigo-friend-name">{english ? 'Friend' : KEIGO_UI.friendName}</p>
              <p lang="ja" className="love-dialog-line">{KEIGO_FRIEND_ENDING.lineJa}</p>
              <p className="love-intro-translation">{english ? KEIGO_FRIEND_ENDING.lineEn : KEIGO_FRIEND_ENDING.lineZh}</p>
            </div>
          </div>
          <button type="button" className="keigo-primary" onClick={onClose}>
            <GameIcon name="sparkle" size={14} /> {english ? 'Back to the tea street' : KEIGO_UI.backToStreet}
          </button>
        </div>
        : <div className="keigo-body">
          <div className="keigo-npc">
            <div className={`keigo-emoji ${state.outcome === 'wrong' ? 'is-react' : ''}`} aria-hidden="true">{reactionEmoji}</div>
            <p className="keigo-npc-name">{KEIGO_UI.npcLabel} · {english ? act.titleEn : act.titleZh}</p>
            {question.npcLineJa && <p className="love-dialog-line" lang="ja">{resolveName(question.npcLineJa, playerName)}</p>}
            {(question.npcLineZh || question.npcLineEn) && <p className="love-intro-translation">{resolveName(localeText(question.npcLineZh, question.npcLineEn), playerName)}</p>}
            {hasReplay && <button type="button" className="keigo-replay" onClick={replayVoice}>
              <GameIcon name="sound" size={13} /> {english ? 'Replay voice' : KEIGO_UI.replayVoice}
            </button>}
          </div>

          <div className="keigo-main">
            <p className="keigo-prompt">{english ? question.promptEn : question.promptZh}</p>
            {isBlank && <p className="keigo-blank" lang="ja">{question.blankJa?.replace('{answer}', '＿＿')}</p>}

            <div className="love-dialog-options">
              {question.options.map(optionButton)}
            </div>

            {state.outcome === 'wrong' && selected && <div className="keigo-feedback is-wrong">
              <span className="keigo-feedback-emoji" aria-hidden="true">{selected.emoji}</span>
              <p>{resolveName(localeText(selected.hintZh, selected.hintEn), playerName)}</p>
            </div>}
            {state.outcome === 'knowledge' && selected && <div className="keigo-feedback is-knowledge">
              <span className="keigo-feedback-emoji" aria-hidden="true">💡</span>
              <p>{resolveName(localeText(selected.knowledgeZh, selected.knowledgeEn), playerName)}</p>
            </div>}
            {state.phase === 'answered' && answeredOption && <div className="keigo-feedback is-correct">
              <span className="keigo-feedback-emoji" aria-hidden="true">🙂‍↕️</span>
              <p>{english ? 'Correct. The story moves on.' : KEIGO_UI.correctAdvance}</p>
              {isBlank && composed && <p className="keigo-composed" lang="ja">{composed}</p>}
              <button type="button" className="keigo-primary" onClick={onAdvance}>
                <GameIcon name="arrowRight" size={14} /> {english ? 'Continue' : KEIGO_UI.continueLabel}
              </button>
            </div>}

            {state.phase === 'act-complete' && <div className="keigo-act-done">
              <p className="keigo-act-done-title"><GameIcon name="sparkle" size={14} /> {english ? 'Act complete' : KEIGO_UI.actComplete}</p>
              <p>{english ? 'Next stop on the tea street.' : KEIGO_UI.nextStop}</p>
              <button type="button" className="keigo-primary" onClick={onNextAct}>
                <GameIcon name="arrowRight" size={14} /> {english ? `Act ${act.id + 1}` : KEIGO_UI.nextAct(act.id + 1)}
              </button>
            </div>}
          </div>
        </div>}

      <div className="keigo-act-dots" aria-hidden="true">
        {KEIGO_ACTS.map((entry) => <span key={entry.id} className={`keigo-act-dot ${entry.id === state.actId ? 'is-active' : ''} ${state.completedActIds.includes(entry.id) ? 'is-done' : ''}`} />)}
      </div>
    </section>
  </div>;
}

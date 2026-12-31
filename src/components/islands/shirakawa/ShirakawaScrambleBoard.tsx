'use client';

import { useState } from 'react';
import { GameIcon } from '../../ui/GameIcons';
import type { ShirakawaCopy } from '../../../data/shirakawa/ui';
import type { ShirakawaQuestion } from '../../../data/shirakawa/kasetsu';
import type { ShirakawaScramble } from '../../../data/shirakawa/kasetsu/scramble';
import { resolveShirakawaName } from '../../../features/shirakawa/engine/shirakawaKasetsuCopy';
import {
  clearScramble,
  createScrambleState,
  pickScrambleTile,
  returnScrambleTile,
  scrambleAnswerJa,
  scrambleFilled,
  scrambleTileIndex,
  scrambleTileIsKey,
  submitScramble,
} from '../../../features/shirakawa/engine/shirakawaScramble';
import ShirakawaFormulaCard from './ShirakawaFormulaCard';

/**
 * 村長挑戰的「日文語序重組拼圖」：下方待選和風語塊、上方作答拼句區。
 *
 * 點下方積木飛進作答區、點上方積木退回、↺ 清空重排、拼滿後「確認語序」。
 * 拼對後待選區自動收合，展開完整文法詳解卡（公式、語氣情境、村長點頭與重聽語音）。
 * 狀態全部由 `shirakawaScramble` 的純狀態機計算，這裡只負責畫面與點擊。
 */
export default function ShirakawaScrambleBoard({
  question,
  scramble,
  copy,
  english,
  playerName,
  solved,
  onSolved,
  onWrong,
  onNext,
  nextLabel,
  onReplayVoice,
}: {
  question: ShirakawaQuestion;
  scramble: ShirakawaScramble;
  copy: ShirakawaCopy;
  english: boolean;
  playerName: string;
  /** 對話狀態機已進入「已作答」，作答區要鎖住並展開詳解。 */
  solved: boolean;
  onSolved: () => void;
  onWrong: () => void;
  onNext: () => void;
  nextLabel: string;
  onReplayVoice: () => void;
}) {
  const [state, setState] = useState(() => createScrambleState(scramble));
  const done = solved || state.outcome === 'correct';
  const answerOption = question.options.find((option) => option.kind === 'correct');
  const translation = answerOption
    ? resolveShirakawaName(english ? answerOption.labelEn : answerOption.labelZh, playerName)
    : '';
  const usage = english ? scramble.usageEn : scramble.usageZh;
  const hint = english ? scramble.hintEn : scramble.hintZh;
  const successLine = resolveShirakawaName(english ? question.successEn : question.successZh, playerName);

  const tileText = (tileId: string) => scramble.tiles[scrambleTileIndex(scramble, tileId)] ?? '';

  const pick = (tileId: string) => {
    if (done) return;
    setState((current) => pickScrambleTile(current, tileId));
  };

  const putBack = (index: number) => {
    if (done) return;
    setState((current) => returnScrambleTile(current, index));
  };

  const reshuffle = () => {
    if (done) return;
    setState((current) => clearScramble(current, scramble));
  };

  const check = () => {
    if (done) return;
    const next = submitScramble(state, scramble);
    setState(next);
    if (next.outcome === 'correct') onSolved();
    if (next.outcome === 'wrong') onWrong();
  };

  return <div className="shirakawa-scramble" data-outcome={state.outcome}>
    <p className="keigo-frost-prompt">{copy.scramblePrompt}</p>

    <div className={`shirakawa-scramble-answer${done ? ' is-correct' : state.outcome === 'wrong' ? ' is-wrong' : ''}`}>
      <p className="shirakawa-scramble-label">{copy.scrambleAnswerLabel}</p>
      {state.answer.length === 0
        ? <p className="shirakawa-scramble-empty">{copy.scrambleAnswerEmpty}</p>
        : <div className="shirakawa-scramble-tiles">
          {state.answer.map((tileId, index) => <button
            key={tileId}
            type="button"
            lang="ja"
            className={`shirakawa-scramble-tile${done && scrambleTileIsKey(scramble, tileId) ? ' is-key' : ''}${state.wrongIndex === index ? ' is-wrong' : ''}`}
            onClick={() => putBack(index)}
            disabled={done}
          >
            {resolveShirakawaName(tileText(tileId), playerName)}
          </button>)}
        </div>}
    </div>

    {!done && <div className="shirakawa-scramble-pool">
      <p className="shirakawa-scramble-label">{copy.scramblePoolLabel}</p>
      <div className="shirakawa-scramble-tiles">
        {state.pool.map((tileId) => <button
          key={tileId}
          type="button"
          lang="ja"
          className="shirakawa-scramble-tile"
          onClick={() => pick(tileId)}
        >
          {resolveShirakawaName(tileText(tileId), playerName)}
        </button>)}
      </div>
    </div>}

    {!done && <p className="shirakawa-scramble-trans">
      <span>{copy.scrambleTranslationLabel}</span>
      {translation}
    </p>}

    {state.outcome === 'wrong' && !done && <div className="shirakawa-scramble-hint" role="status">
      <p className="shirakawa-scramble-hint-title">{copy.scrambleWrongTitle}</p>
      <p>{hint}</p>
    </div>}

    {!done && <div className="shirakawa-scramble-actions">
      <button type="button" className="shirakawa-scramble-clear" onClick={reshuffle}>
        {copy.scrambleClear}
      </button>
      <button
        type="button"
        className="keigo-frost-primary"
        onClick={check}
        disabled={!scrambleFilled(state)}
      >
        <GameIcon name="check" size={14} /> {copy.scrambleSubmit}
      </button>
    </div>}

    {done && <div className="shirakawa-scramble-detail">
      <p className="shirakawa-scramble-detail-title">
        <GameIcon name="sparkle" size={14} /> {copy.scrambleCorrectTitle}
      </p>
      <p className="shirakawa-scramble-answer-line" lang="ja">
        {resolveShirakawaName(scrambleAnswerJa(state, scramble), playerName)}
      </p>
      <p className="shirakawa-scramble-answer-trans">{translation}</p>

      <ShirakawaFormulaCard
        formula={question.formula}
        copy={copy}
        english={english}
        playerName={playerName}
      />

      <p className="shirakawa-scramble-usage">
        <span>{copy.scrambleUsageTitle}</span>
        {usage}
      </p>
      <p className="shirakawa-kasetsu-knowledge">
        <span>{copy.knowledgeLabel}</span>
        {english ? question.knowledgeEn : question.knowledgeZh}
      </p>

      <div className="shirakawa-scramble-nod">
        <span className="shirakawa-scramble-nod-emoji" aria-hidden="true">{question.successEmoji}</span>
        <div className="shirakawa-scramble-nod-lines">
          <p className="shirakawa-scramble-nod-label">{copy.scrambleChiefNod}</p>
          <p lang="ja">{resolveShirakawaName(question.successJa, playerName)}</p>
          <p>{successLine}</p>
        </div>
        <button type="button" className="keigo-frost-replay" onClick={onReplayVoice}>
          <GameIcon name="sound" size={13} /> {copy.replayVoice}
        </button>
      </div>

      <button type="button" className="keigo-frost-primary" onClick={onNext}>
        <GameIcon name="arrowRight" size={14} /> {nextLabel}
      </button>
    </div>}
  </div>;
}

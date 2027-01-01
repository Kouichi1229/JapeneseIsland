'use client';

import { Fragment, useRef, useState } from 'react';
import { GameIcon } from '../../ui/GameIcons';
import type { ShirakawaCopy } from '../../../data/shirakawa/ui';
import type { ShirakawaViewCopy } from '../../../data/shirakawa/uiView';
import type { ShirakawaQuestion } from '../../../data/shirakawa/kasetsu';
import type { ShirakawaScramble } from '../../../data/shirakawa/kasetsu/scramble';
import { resolveShirakawaName } from '../../../features/shirakawa/engine/shirakawaKasetsuCopy';
import {
  clearScramble,
  createScrambleState,
  insertScrambleTile,
  moveScrambleTile,
  pickScrambleTile,
  returnScrambleTile,
  scrambleAnswerJa,
  scrambleFilled,
  scrambleInsertIndex,
  scrambleTileIndex,
  scrambleTileIsKey,
  submitScramble,
} from '../../../features/shirakawa/engine/shirakawaScramble';
import ShirakawaFormulaCard from './ShirakawaFormulaCard';

/** 拖曳中的積木：記住它原本在待選區還是作答區，放手時才知道要插入還是調換。 */
interface ScrambleDrag {
  tileId: string;
  from: 'pool' | 'answer';
  index: number;
  startX: number;
  startY: number;
}

/** 拖曳判定門檻（像素）：小於這個距離視為點擊，維持原本「點一下就放入／退回」。 */
const DRAG_THRESHOLD = 6;

/**
 * 村長挑戰的「日文語序重組拼圖」：下方待選和風語塊、上方作答拼句區。
 *
 * 三種操作都留在同一塊畫面上：
 * 1. 點下方積木飛進作答區、點上方積木退回、↺ 清空重排、拼滿後「確認語序」。
 * 2. 按住積木拖曳（Pointer 事件＋`touch-action: none`，手機跟手不卡頓、頁面不滑動）：
 *    從待選區拖進作答區任意兩塊之間插入、在作答區左右調換、或拖回下方待選區。
 * 3. 手機單手神操作：先點一個積木（琥珀色選中態），再點作答區兩塊之間的「＋」
 *    插入點，積木立刻精準插進那個中間位置，不必把後面的積木全部點掉重排。
 *
 * 拼對後待選區自動收合，展開完整文法詳解卡（公式、語氣情境、村長點頭與重聽語音）。
 * 狀態全部由 `shirakawaScramble` 的純狀態機計算，這裡只負責畫面與指標事件。
 */
export default function ShirakawaScrambleBoard({
  question,
  scramble,
  copy,
  viewCopy,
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
  /** 白川鄉專屬文案（拖曳提示）。 */
  viewCopy: ShirakawaViewCopy;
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
  const [drag, setDrag] = useState<ScrambleDrag | null>(null);
  const [insertAt, setInsertAt] = useState<number | null>(null);
  const [overPool, setOverPool] = useState(false);
  /** 選中的語塊：手機玩家先點一塊，再點作答區的「＋」就能插進中間。 */
  const [selectedTile, setSelectedTile] = useState<string | null>(null);
  const answerRow = useRef<HTMLDivElement | null>(null);
  const poolRow = useRef<HTMLDivElement | null>(null);
  /** 拖曳結束後的 click 事件要吞掉，否則同一個手勢會被處理兩次。 */
  const clickGuard = useRef(0);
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
    if (done || performance.now() < clickGuard.current) return;
    setSelectedTile(tileId);
    setState((current) => pickScrambleTile(current, tileId));
  };

  const putBack = (index: number) => {
    if (done || performance.now() < clickGuard.current) return;
    setSelectedTile((current) => (current === state.answer[index] ? null : current));
    setState((current) => returnScrambleTile(current, index));
  };

  /** 手機一鍵中間插入：把選中的語塊插進作答區第 `index` 格（0 = 最前面）。 */
  const insertSelected = (index: number) => {
    if (done || !selectedTile) return;
    setState((current) => insertScrambleTile(current, selectedTile, index));
    setSelectedTile(null);
  };

  const reshuffle = () => {
    if (done) return;
    setSelectedTile(null);
    setState((current) => clearScramble(current, scramble));
  };

  const check = () => {
    if (done) return;
    const next = submitScramble(state, scramble);
    setState(next);
    if (next.outcome === 'correct') onSolved();
    if (next.outcome === 'wrong') onWrong();
  };

  /** 量測作答區每塊積木的中心 x，交給 `scrambleInsertIndex` 換算插入格位。 */
  const centersOfAnswer = (): number[] => {
    const row = answerRow.current;
    if (!row) return [];
    return Array.from(row.querySelectorAll<HTMLElement>('[data-scramble-tile]')).map((node) => {
      const rect = node.getBoundingClientRect();
      return rect.left + rect.width / 2;
    });
  };

  const inPoolRow = (clientY: number): boolean => {
    const row = poolRow.current;
    if (!row) return false;
    const rect = row.getBoundingClientRect();
    return clientY >= rect.top - 10 && clientY <= rect.bottom + 10;
  };

  const startDrag = (tileId: string, from: ScrambleDrag['from'], index: number) => (
    event: React.PointerEvent<HTMLButtonElement>,
  ) => {
    if (done) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setSelectedTile(null);
    setDrag({ tileId, from, index, startX: event.clientX, startY: event.clientY });
    setInsertAt(null);
    setOverPool(false);
  };

  const moveDrag = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (!drag) return;
    const travelled = Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY);
    if (travelled < DRAG_THRESHOLD) return;
    const overPoolRow = inPoolRow(event.clientY);
    // 待選區只接收「從作答區拖回來」的積木，其他來源拖到這裡等於放棄。
    setOverPool(overPoolRow && drag.from === 'answer');
    setInsertAt(overPoolRow ? null : scrambleInsertIndex(event.clientX, centersOfAnswer()));
  };

  const endDrag = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (!drag) return;
    event.currentTarget.releasePointerCapture?.(event.pointerId);
    const travelled = Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY);
    const target = insertAt;
    const backToPool = inPoolRow(event.clientY);
    setDrag(null);
    setInsertAt(null);
    setOverPool(false);
    if (travelled < DRAG_THRESHOLD) return;
    clickGuard.current = performance.now() + 320;
    if (backToPool) {
      // 拖回下方待選區：只有作答區的積木需要退回，待選區的積木留在原地。
      if (drag.from === 'answer') setState((current) => returnScrambleTile(current, drag.index));
      return;
    }
    if (target === null) return;
    setState((current) => (drag.from === 'pool'
      ? insertScrambleTile(current, drag.tileId, target)
      : moveScrambleTile(current, drag.index, target)));
  };

  const dragging = Boolean(drag && insertAt !== null);

  /** 作答區的「＋」插入點：夾在兩塊積木之間（含句首與句尾），點一下就精準插入。
      只有玩家先選中一塊積木時才現身，作答區靜止時保持乾淨不佔寬度。 */
  const insertSlot = (index: number) => <button
    key={`slot-${index}`}
    type="button"
    className="shirakawa-scramble-slot"
    data-scramble-slot={index}
    onClick={() => insertSelected(index)}
    aria-label={viewCopy.scrambleInsertSlot}
  >
    <span aria-hidden="true">+</span>
  </button>;

  return <div className="shirakawa-scramble" data-outcome={state.outcome} data-dragging={drag ? 'true' : 'false'}>
    <p className="keigo-frost-prompt">{copy.scramblePrompt}</p>

    <div className={`shirakawa-scramble-answer${done ? ' is-correct' : state.outcome === 'wrong' ? ' is-wrong' : ''}${dragging ? ' is-drop-target' : ''}${overPool ? ' is-returning' : ''}`}>
      <p className="shirakawa-scramble-label">{copy.scrambleAnswerLabel}</p>
      <div className="shirakawa-scramble-tiles" ref={answerRow}>
        {state.answer.length === 0 && !drag && <p className="shirakawa-scramble-empty">{copy.scrambleAnswerEmpty}</p>}
        {drag && insertAt === 0 && <span className="shirakawa-scramble-insert" aria-hidden="true" />}
        {state.answer.map((tileId, index) => <Fragment key={tileId}>
          {selectedTile && index > 0 && insertSlot(index)}
          <button
            type="button"
            lang="ja"
            data-scramble-tile={tileId}
            className={`shirakawa-scramble-tile${done && scrambleTileIsKey(scramble, tileId) ? ' is-key' : ''}${state.wrongIndex === index ? ' is-wrong' : ''}${drag?.tileId === tileId ? ' is-dragging' : ''}${selectedTile === tileId ? ' is-selected' : ''}`}
            onClick={() => putBack(index)}
            onPointerDown={startDrag(tileId, 'answer', index)}
            onPointerMove={moveDrag}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            disabled={done}
          >
            {resolveShirakawaName(tileText(tileId), playerName)}
          </button>
          {drag && insertAt === index + 1 && <span className="shirakawa-scramble-insert" aria-hidden="true" />}
        </Fragment>)}
        {!done && selectedTile && state.answer.length > 0 && insertSlot(state.answer.length)}
      </div>
    </div>

    {!done && <div className={`shirakawa-scramble-pool${overPool ? ' is-drop-target' : ''}`}>
      <p className="shirakawa-scramble-label">{copy.scramblePoolLabel}</p>
      <div className="shirakawa-scramble-tiles" ref={poolRow}>
        {state.pool.map((tileId) => <button
          key={tileId}
          type="button"
          lang="ja"
          data-scramble-tile={tileId}
          className={`shirakawa-scramble-tile${drag?.tileId === tileId ? ' is-dragging' : ''}`}
          onClick={() => pick(tileId)}
          onPointerDown={startDrag(tileId, 'pool', -1)}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          {resolveShirakawaName(tileText(tileId), playerName)}
        </button>)}
      </div>
      <p className="shirakawa-scramble-drag-hint">
        <GameIcon name="sparkle" size={12} /> {viewCopy.scrambleDragHint}
      </p>
      <p className="shirakawa-scramble-drag-hint">
        <GameIcon name="check" size={12} /> {viewCopy.scrambleInsertHint}
      </p>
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

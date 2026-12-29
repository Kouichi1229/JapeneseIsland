'use client';

import { useEffect, useMemo, useState } from 'react';
import type { QuizItem } from '../../types';
import { GameIcon } from '../ui/GameIcons';
import { deterministicShuffle } from '../../utils/shuffle';
import { hasFurigana } from '../../utils/furigana';
import { speakJapanese, stopJapaneseSpeech } from '../../utils/japaneseSpeech';
import {
  extractOptionComparisons,
  parseQuizQuestion,
  splitExplanation,
} from '../../utils/quizQuestion';
import { playKarutaMiss, playStampSound, playUiClick } from '../../utils/soundEffects';
import FillInQuiz from './FillInQuiz';
import FuriganaText from './FuriganaText';
import { localizeQuiz, localizeQuizOption, useI18n } from '../../i18n';

type FlashcardPhase = 'front' | 'correct' | 'wrong';

export interface QuizFlashcardProps {
  quiz: QuizItem;
  /** 0-based index，用於「字卡 03 / 10」與蓋章編號。 */
  index: number;
  total: number;
  mastered?: boolean;
  /** 外部已洗牌的選項（全域試煉用）；未提供時依 quiz.id 決定性洗牌。 */
  options?: string[];
  onAnswer: (ok: boolean, chosen?: string) => void;
  onNext?: () => void;
  /** 測驗模式：回到上一題（未作答也能跳題）。 */
  onPrev?: () => void;
  /** 測驗模式：未作答直接跳到下一題。 */
  onSkip?: () => void;
  nextLabel?: string;
  backNextLabel?: string;
  allowRetry?: boolean;
  showCoinReward?: boolean;
  variant?: 'island' | 'trial';
  sourceLabel?: string;
}

const LEVEL_TONE: Record<string, string> = {
  'pre-jlpt': 'pre',
  N5: 'n5',
  N4: 'n4',
  N3: 'n3',
  N2: 'n2',
  N1: 'n1',
};

function vibrate(ms = 30) {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
  try {
    navigator.vibrate(ms);
  } catch {
    // 部分瀏覽器未取得手勢前會拒絕震動，忽略即可。
  }
}

function hashString(text: string): number {
  let hash = 0;
  for (let index = 0; index < text.length; index += 1) {
    hash = (hash * 31 + text.charCodeAt(index)) >>> 0;
  }
  return hash;
}

export default function QuizFlashcard({
  quiz: sourceQuiz,
  index,
  total,
  mastered = false,
  options,
  onAnswer,
  onNext,
  onPrev,
  onSkip,
  nextLabel,
  backNextLabel,
  allowRetry = true,
  showCoinReward = true,
  variant = 'island',
  sourceLabel,
}: QuizFlashcardProps) {
  const { locale, t } = useI18n();
  const quiz = useMemo(() => localizeQuiz(sourceQuiz, locale), [sourceQuiz, locale]);
  const [phase, setPhase] = useState<FlashcardPhase>('front');
  const [selected, setSelected] = useState<string | null>(null);
  const [fillInKey, setFillInKey] = useState(0);
  const [showFurigana, setShowFurigana] = useState(true);
  const [speaking, setSpeaking] = useState(false);
  const [speechNote, setSpeechNote] = useState<string | null>(null);
  const [rewarded, setRewarded] = useState(false);

  const parts = useMemo(() => parseQuizQuestion(quiz.question), [quiz.question]);
  const explanation = useMemo(() => splitExplanation(quiz.explanation), [quiz.explanation]);
  const comparisons = useMemo(
    () => extractOptionComparisons(explanation.comparison),
    [explanation.comparison],
  );
  const choices = useMemo(
    () => options
      ? options.map((option) => localizeQuizOption(option, locale))
      : deterministicShuffle(quiz.options ?? [], quiz.id),
    [options, quiz.id, quiz.options, locale],
  );
  const furiganaAvailable = useMemo(() => hasFurigana(parts.jaSentence), [parts.jaSentence]);
  const stampLabel = useMemo(() => (hashString(quiz.id) % 2 === 0 ? '正解！' : '合格！'), [quiz.id]);
  const stampText = locale === 'en' ? 'Correct!' : stampLabel;
  const stampCaption = locale === 'en' ? 'PASS' : '合格';
  const speakText = parts.jaSentence || quiz.correctAnswers[0] || '';
  const wrongOptions = choices.filter((choice) => !quiz.correctAnswers.includes(choice));

  useEffect(() => {
    setPhase('front');
    setSelected(null);
    setFillInKey((key) => key + 1);
    setRewarded(false);
    setSpeechNote(null);
    setSpeaking(false);
    stopJapaneseSpeech();
  }, [quiz.id]);

  useEffect(() => () => stopJapaneseSpeech(), []);

  const handleAnswer = (ok: boolean, chosen?: string) => {
    if (phase !== 'front') return;
    setSelected(chosen ?? null);
    if (ok) {
      setPhase('correct');
      setRewarded(!mastered && showCoinReward);
      playStampSound();
      vibrate(30);
    } else {
      setPhase('wrong');
      playKarutaMiss();
      vibrate(30);
    }
    onAnswer(ok, chosen);
  };

  const retry = () => {
    setPhase('front');
    setSelected(null);
    setFillInKey((key) => key + 1);
    setRewarded(false);
    setSpeechNote(null);
    playUiClick();
  };

  const speak = () => {
    if (!speakText) return;
    setSpeechNote(null);
    speakJapanese(speakText, {
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
      onFallback: () => {
        setSpeaking(false);
        setSpeechNote('此瀏覽器沒有日語語音，已用提示音代替。');
      },
    });
  };

  const next = () => {
    playUiClick();
    onNext?.();
  };

  const skip = () => {
    if (!onSkip || phase !== 'front') return;
    playUiClick();
    onSkip();
  };

  const isFillIn = quiz.type === 'fill-in';
  const correctAnswerText = quiz.correctAnswers.join('／');
  const backKeyPoint = explanation.keyPoint || explanation.lead || explanation.raw;

  return <article
    id={`quiz-card-${quiz.id}`}
    className={`flashcard-quiz flashcard-${phase} ${mastered ? 'is-mastered' : ''} ${variant === 'trial' ? 'is-trial' : ''}`}
  >
    <div className="flashcard-deck" aria-hidden="true" />
    <div className="flashcard-viewport">
      <div className={`flashcard-inner ${phase === 'wrong' ? 'is-flipped' : ''}`}>
        <section className="flashcard-face flashcard-front" aria-label={`字卡 ${index + 1} / ${total}`} aria-hidden={phase === 'wrong'}>
          <span className="flashcard-washi" aria-hidden="true" />
          <header className="flashcard-head">
            <div className="flashcard-head-main">
              <p className="flashcard-kicker">FLASHCARD {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}</p>
              <div className="flashcard-badges">
                <span className={`jlpt-badge jlpt-${LEVEL_TONE[quiz.jlptLevel] ?? 'n5'}`}>{quiz.jlptLevel}</span>
                {parts.titleTag && <span className={`flashcard-title-tag ${locale === 'en' ? '' : 'font-jp'}`.trim()} lang={locale === 'en' ? 'en' : 'ja'}>{parts.titleTag.replace(/[【】]/g, '')}</span>}
                {mastered && <span className="quiz-mastered-pill inline-flex items-center gap-1"><GameIcon name="check" size={12} />已掌握</span>}
                {sourceLabel && <span className="flashcard-source">{sourceLabel}</span>}
              </div>
            </div>
            <div className="flashcard-tools">
              {furiganaAvailable && <button
                type="button"
                className={`flashcard-furigana-toggle ${showFurigana ? 'is-on' : ''}`}
                onClick={() => setShowFurigana((value) => !value)}
                aria-pressed={showFurigana}
                disabled={phase === 'wrong'}
                title="切換假名標註"
              ><span lang="ja" className="font-jp">ふりがな</span></button>}
              <button
                type="button"
                className={`flashcard-audio ${speaking ? 'is-speaking' : ''}`}
                onClick={speak}
                disabled={!speakText || phase === 'wrong'}
                aria-label="播放日語發音"
              >
                <SpeakerIcon />
                <span>{speaking ? '播放中…' : '發音'}</span>
              </button>
            </div>
          </header>

          <div className="flashcard-stage">
            <div className="flashcard-prompt">
              <div className="flashcard-meta-pills">
                {parts.contextHint && <span className="quiz-pill context"><GameIcon name="face" size={12} /> {parts.contextHint}</span>}
                {parts.zhHint && <span className="quiz-pill zh"><GameIcon name="face" size={12} /> {parts.zhHint}</span>}
              </div>

              {parts.jaSentence && <div className="flashcard-sentence">
                <p className="flashcard-ja"><FuriganaText text={parts.jaSentence} showFurigana={showFurigana} /></p>
                <span className="flashcard-sentence-hint">日文例句・點「發音」聽一次</span>
              </div>}
              {parts.instruction && <p className="flashcard-instruction">{parts.instruction}</p>}
              {speechNote && <p className="flashcard-speech-note" role="status">{speechNote}</p>}
            </div>

            <div className="flashcard-choice-panel">
              {isFillIn
                ? <FillInQuiz
                  key={fillInKey}
                  quiz={quiz}
                  onAnswer={handleAnswer}
                  showFeedback={false}
                  disabled={phase !== 'front'}
                />
                : <div className="flashcard-options">
                  {choices.map((choice, optionIndex) => {
                    const isAnswer = quiz.correctAnswers.includes(choice);
                    const isChosen = selected === choice;
                    const stateClass = phase === 'front'
                      ? ''
                      : isAnswer
                        ? 'is-correct'
                        : isChosen
                          ? 'is-wrong'
                          : 'is-muted';
                    return <button
                      key={`${choice}-${optionIndex}`}
                      type="button"
                      className={`flashcard-option ${stateClass}`}
                      disabled={phase !== 'front'}
                      onClick={() => handleAnswer(isAnswer, choice)}
                    >
                      <span className="flashcard-option-letter">{String.fromCharCode(65 + optionIndex)}</span>
                      <span className="flashcard-option-text font-jp" lang="ja">{choice}</span>
                      {phase !== 'front' && isAnswer && <span className="flashcard-option-mark" aria-hidden="true"><GameIcon name="check" size={14} /></span>}
                      {phase !== 'front' && isChosen && !isAnswer && <span className="flashcard-option-mark" aria-hidden="true">×</span>}
                    </button>;
                  })}
                </div>}

              {(onPrev || onSkip) && <div className="flashcard-nav-row">
                <button type="button" className="flashcard-nav-prev" onClick={onPrev} disabled={!onPrev}><GameIcon name="arrowLeft" size={13} /> 上一題</button>
                <button type="button" className="flashcard-nav-skip" onClick={skip} disabled={!onSkip || phase !== 'front'}>下一題（跳過）<GameIcon name="arrowRight" size={13} /></button>
              </div>}
            </div>
          </div>

          {phase === 'correct' && <div className="flashcard-stamp-wrap" aria-hidden="true">
            <div className="flashcard-stamp">
              <span className={`flashcard-stamp-inner ${locale === 'en' ? 'is-latin' : ''}`}>
                <b>{stampText}</b>
                <small>{stampCaption}</small>
              </span>
            </div>
            <span className="flashcard-stamp-ring" />
          </div>}
          <span className="sr-only" role="status">{phase === 'correct' ? t('答對了，{label}', { label: stampText }) : ''}</span>

          {phase === 'correct' && <div className="flashcard-verdict flashcard-verdict-correct">
            <div className="flashcard-verdict-head">
              <span className="flashcard-verdict-icon" aria-hidden="true"><GameIcon name="check" size={16} /></span>
              <div>
                <strong>正解！漂亮的一擊</strong>
                <span>{rewarded ? '＋15 金幣已存入錢包，字卡也收入掌握清單。' : '這張字卡已收入你的掌握清單。'}</span>
              </div>
            </div>
            <div className="flashcard-keypoint">
              <h4>重點句型解析</h4>
              {explanation.lead && <p className="flashcard-lead">{explanation.lead}</p>}
              <p>{explanation.keyPoint || explanation.raw}</p>
            </div>
            <button type="button" className="flashcard-primary" onClick={next}>
              {nextLabel ?? '下一張字卡'}
              <ArrowIcon />
            </button>
          </div>}
        </section>

        <section className="flashcard-face flashcard-back" aria-label={`字卡 ${index + 1} 複習面`} aria-hidden={phase !== 'wrong'}>
          <span className="flashcard-washi flashcard-washi-back" aria-hidden="true" />
          <header className="flashcard-back-head">
            <div>
              <p className="flashcard-kicker">REVIEW · 複習面</p>
              <h3>把這題記牢，下次就是你的。</h3>
            </div>
            <span className="flashcard-back-badge">答錯也是養分</span>
          </header>

          <div className="flashcard-back-answer">
            <span>正確答案</span>
            <strong className="font-jp" lang="ja">{correctAnswerText}</strong>
            {selected && !quiz.correctAnswers.includes(selected) && <small>你的選擇：{selected}</small>}
          </div>

          {parts.jaSentence && <div className="flashcard-back-sentence">
            <FuriganaText text={parts.jaSentence} showFurigana={showFurigana} />
          </div>}

          <div className={`flashcard-back-grid ${isFillIn ? 'is-single' : ''}`}>
            <section className="flashcard-back-block">
              <h4>關鍵文法／單字拆解</h4>
              <p>{backKeyPoint}</p>
            </section>
            {!isFillIn && <section className="flashcard-back-block">
              <h4>錯誤選項為何不適合</h4>
              {comparisons.length > 0
                ? <ul className="flashcard-compare-list">
                  {comparisons.map((entry, compareIndex) => <li key={`${entry.option}-${compareIndex}`}>
                    {entry.option && <span className="flashcard-compare-chip font-jp" lang="ja">{entry.option}</span>}
                    <span>{entry.reason}</span>
                  </li>)}
                </ul>
                : <p>{explanation.comparison || explanation.raw}</p>}
              {comparisons.length === 0 && wrongOptions.length > 0 && <p className="flashcard-wrong-summary">
                {t('其他選項：{options}，都不符合本題的接續與語境。', { options: wrongOptions.join('／') })}
              </p>}
            </section>}
          </div>

          {speechNote && <p className="flashcard-speech-note" role="status">{speechNote}</p>}

          <div className="flashcard-back-actions">
            <button type="button" className="flashcard-ghost" onClick={speak} disabled={!speakText || phase !== 'wrong'}>
              <SpeakerIcon /> 再聽一次發音
            </button>
            {allowRetry && <button type="button" className="flashcard-ghost" onClick={retry} disabled={phase !== 'wrong'}>
              <RefreshIcon /> 重新挑戰此題
            </button>}
            <button type="button" className="flashcard-primary" onClick={next} disabled={phase !== 'wrong'}>
              {backNextLabel ?? '記住了，下一張'}
              <ArrowIcon />
            </button>
          </div>
        </section>
      </div>
    </div>
  </article>;
}

function SpeakerIcon() {
  return <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" focusable="false">
    <path d="M4 9.5h3.2L12 5.6v12.8L7.2 14.5H4z" fill="currentColor" />
    <path d="M15.4 8.2a5.2 5.2 0 0 1 0 7.6M17.9 5.8a8.6 8.6 0 0 1 0 12.4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
  </svg>;
}

function RefreshIcon() {
  return <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
    <path d="M20 12a8 8 0 1 1-2.34-5.66M20 4v5h-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}

function ArrowIcon() {
  return <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
    <path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}

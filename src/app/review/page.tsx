'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useProgress } from '../../hooks/useProgress';
import { islands } from '../../data/islands';
import { deterministicShuffle } from '../../utils/shuffle';
import { GameIcon } from '../../components/ui/GameIcons';
import type { JLPTLevel, QuizItem } from '../../types';
import { quizzes as kanaQuizzes } from '../../data/quizzes/kana-island';
import { quizzes as particleQuizzes } from '../../data/quizzes/particle-island';
import { quizzes as verbQuizzes } from '../../data/quizzes/verb-island';
import { quizzes as adjectiveQuizzes } from '../../data/quizzes/adjective-island';
import { quizzes as reasonQuizzes } from '../../data/quizzes/reason-island';
import { quizzes as contrastQuizzes } from '../../data/quizzes/contrast-island';
import { quizzes as timeQuizzes } from '../../data/quizzes/time-island';
import { quizzes as conditionQuizzes } from '../../data/quizzes/condition-island';
import { quizzes as conjectureQuizzes } from '../../data/quizzes/conjecture-island';
import { quizzes as extentQuizzes } from '../../data/quizzes/extent-island';
import { quizzes as voiceQuizzes } from '../../data/quizzes/voice-island';
import { quizzes as onomatopoeiaQuizzes } from '../../data/quizzes/onomatopoeia-island';
import { quizzes as keigoQuizzes } from '../../data/quizzes/keigo-island';
import { quizzes as n1Quizzes } from '../../data/quizzes/n1-challenge-island';

const QUESTIONS: QuizItem[] = [
  ...kanaQuizzes,
  ...particleQuizzes,
  ...verbQuizzes,
  ...adjectiveQuizzes,
  ...reasonQuizzes,
  ...contrastQuizzes,
  ...timeQuizzes,
  ...conditionQuizzes,
  ...conjectureQuizzes,
  ...extentQuizzes,
  ...voiceQuizzes,
  ...onomatopoeiaQuizzes,
  ...keigoQuizzes,
  ...n1Quizzes,
];

const ISLAND_NAMES = new Map(islands.map((island) => [island.id, island.name]));
const OPTION_KEYS = ['A', 'B', 'C', 'D', 'E', 'F'];

const LEVEL_GROUPS = [
  { value: 'all', label: '全部程度' },
  { value: 'base', label: 'N5–N4 基礎' },
  { value: 'mid', label: 'N3–N2 進階' },
  { value: 'n1', label: 'N1 挑戰' },
] as const;
type LevelFilter = (typeof LEVEL_GROUPS)[number]['value'];

interface ParsedQuestion {
  header: string;
  chinese: string;
  sentence: string;
  situation: string;
  contextNote: string;
  instruction: string;
}

interface Attempt {
  solved: boolean;
  wrong: string[];
  revealed: boolean;
}

const EMPTY_PARSED: ParsedQuestion = {
  header: '',
  chinese: '',
  sentence: '',
  situation: '',
  contextNote: '',
  instruction: '',
};

const EMPTY_ATTEMPT: Attempt = { solved: false, wrong: [], revealed: false };

function matchesLevel(level: JLPTLevel, filter: LevelFilter): boolean {
  if (filter === 'all') return true;
  if (filter === 'base') return level === 'N5' || level === 'N4' || level === 'pre-jlpt';
  if (filter === 'mid') return level === 'N3' || level === 'N2';
  return level === 'N1';
}

function jlptLabel(level: JLPTLevel): string {
  return level === 'pre-jlpt' ? 'PRE' : level;
}

function parseQuestion(question: string): ParsedQuestion {
  const lines = question
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const parsed: ParsedQuestion = { ...EMPTY_PARSED };
  const instruction: string[] = [];
  let awaitingSentence = false;

  for (const line of lines) {
    const headerMatch = line.match(/^【(.+)】$/);
    if (headerMatch) {
      parsed.header = headerMatch[1].trim();
      awaitingSentence = false;
      continue;
    }

    if (awaitingSentence && !/^(中文|日文|情境|請)/.test(line)) {
      parsed.sentence = line;
      awaitingSentence = false;
      continue;
    }

    const labeled = line.match(/^(中文句意|中文提示|日文克漏句|日文語境|情境)[：:]\s*(.*)$/);
    if (labeled) {
      const [, label, value] = labeled;
      if (label === '中文句意' || label === '中文提示') {
        parsed.chinese = value.trim();
      } else if (label === '日文克漏句') {
        if (value.trim()) parsed.sentence = value.trim();
        else awaitingSentence = true;
      } else if (label === '日文語境') {
        parsed.contextNote = value.trim();
      } else if (label === '情境') {
        parsed.situation = value.trim();
      }
      continue;
    }

    instruction.push(line);
  }

  parsed.instruction = instruction.join(' ');
  if (!parsed.chinese && parsed.instruction) {
    parsed.chinese = parsed.instruction;
    parsed.instruction = '';
  }
  return parsed;
}

function normalizeAnswer(value: string): string {
  return value
    .normalize('NFKC')
    .trim()
    .replace(/[\u30A1-\u30F6]/g, (char) => String.fromCharCode(char.charCodeAt(0) - 0x60));
}

function matchesFillAnswer(quiz: QuizItem, value: string): boolean {
  const target = normalizeAnswer(value);
  return target.length > 0 && quiz.correctAnswers.some((answer) => normalizeAnswer(answer) === target);
}

function isOptionCorrect(quiz: QuizItem, option: string): boolean {
  return quiz.correctAnswers.some((answer) => answer.trim() === option.trim());
}

function buildScallopPath(cx: number, cy: number, inner: number, outer: number, petals: number): string {
  const step = (Math.PI * 2) / petals;
  let path = '';
  for (let index = 0; index < petals; index += 1) {
    const start = index * step;
    const end = start + step;
    const middle = start + step / 2;
    const x1 = cx + Math.cos(start) * inner;
    const y1 = cy + Math.sin(start) * inner;
    const xc = cx + Math.cos(middle) * outer;
    const yc = cy + Math.sin(middle) * outer;
    const x2 = cx + Math.cos(end) * inner;
    const y2 = cy + Math.sin(end) * inner;
    if (index === 0) path += `M ${x1.toFixed(2)} ${y1.toFixed(2)}`;
    path += ` Q ${xc.toFixed(2)} ${yc.toFixed(2)} ${x2.toFixed(2)} ${y2.toFixed(2)}`;
  }
  return `${path} Z`;
}

const HANAMARU_PETALS = buildScallopPath(60, 60, 45, 57, 16);

function HanamaruStamp() {
  return (
    <div className="hanamaru-stamp" role="img" aria-label="花丸印章：よくできました">
      <svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">
        <path className="stamp-petals" d={HANAMARU_PETALS} />
        <circle className="stamp-ring-outer" cx="60" cy="60" r="38" />
        <circle className="stamp-ring-inner" cx="60" cy="60" r="31.5" />
        <text className="stamp-text" x="60" y="54" textAnchor="middle">よく</text>
        <text className="stamp-text" x="60" y="68" textAnchor="middle">できました</text>
        <text className="stamp-sub" x="60" y="82" textAnchor="middle">花丸</text>
      </svg>
    </div>
  );
}

function JapaneseSentence({ text }: { text: string }) {
  const parts = text.split(/(（[\s　]*）)/g);
  return (
    <p className="review-japanese font-jp" lang="ja">
      {parts.map((part, index) => (
        /^（[\s　]*）$/.test(part)
          ? <span className="review-cloze" key={index}>{part}</span>
          : <span key={index}>{part}</span>
      ))}
    </p>
  );
}

function ExplanationBody({ text }: { text: string }) {
  const lines = text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <div className="review-explanation">
      {lines.map((line, index) => {
        if (line.startsWith('正解')) {
          return <p className="exp-answer" key={index}>{line}</p>;
        }
        if (/^[①②③④]/.test(line)) {
          return <p className="exp-step" key={index}>{line}</p>;
        }
        if (/^[・•]/.test(line)) {
          return <p className="exp-bullet" key={index}>{line}</p>;
        }
        return <p className="exp-line" key={index}>{line}</p>;
      })}
    </div>
  );
}

export default function ReviewPage() {
  const { progress, markQuiz } = useProgress();
  const [islandFilter, setIslandFilter] = useState('all');
  const [levelFilter, setLevelFilter] = useState<LevelFilter>('all');
  const [page, setPage] = useState(0);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  const [animSeed, setAnimSeed] = useState(0);
  const [attempts, setAttempts] = useState<Record<string, Attempt>>({});
  const [fillValue, setFillValue] = useState('');
  const audioRef = useRef<AudioContext | null>(null);

  const filtered = useMemo(
    () => QUESTIONS.filter((quiz) => (
      progress.incorrectQuizIds.includes(quiz.id)
      && (islandFilter === 'all' || quiz.islandId === islandFilter)
      && matchesLevel(quiz.jlptLevel, levelFilter)
    )),
    [progress.incorrectQuizIds, islandFilter, levelFilter],
  );

  const total = filtered.length;
  const safePage = total === 0 ? 0 : Math.min(page, total - 1);
  const current: QuizItem | undefined = filtered[safePage];
  const attempt = current ? attempts[current.id] ?? EMPTY_ATTEMPT : EMPTY_ATTEMPT;
  const parsed = useMemo(() => (current ? parseQuestion(current.question) : EMPTY_PARSED), [current]);
  const shuffledOptions = useMemo(
    () => (current?.options ? deterministicShuffle(current.options, current.id) : []),
    [current],
  );

  useEffect(() => {
    setPage((value) => (total === 0 ? 0 : Math.min(value, total - 1)));
  }, [total]);

  useEffect(() => {
    setPage(0);
    setDirection('next');
    setAnimSeed((seed) => seed + 1);
  }, [islandFilter, levelFilter]);

  useEffect(() => {
    setFillValue('');
  }, [current?.id]);

  useEffect(() => () => {
    audioRef.current?.close().catch(() => undefined);
  }, []);

  const turnPage = useCallback((target: number, nextDirection: 'next' | 'prev') => {
    if (total === 0) return;
    setDirection(nextDirection);
    setPage(Math.max(0, Math.min(target, total - 1)));
    setAnimSeed((seed) => seed + 1);
  }, [total]);

  const goPrev = useCallback(() => {
    if (safePage > 0) turnPage(safePage - 1, 'prev');
  }, [safePage, turnPage]);

  const goNext = useCallback(() => {
    if (safePage < total - 1) turnPage(safePage + 1, 'next');
  }, [safePage, total, turnPage]);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (
        target.isContentEditable
        || target.tagName === 'INPUT'
        || target.tagName === 'TEXTAREA'
        || target.tagName === 'SELECT'
      )) {
        return;
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goPrev();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        goNext();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [goPrev, goNext]);

  const playStampSound = useCallback(() => {
    try {
      const AudioCtor = window.AudioContext
        ?? (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return;
      const ctx = audioRef.current ?? new AudioCtor();
      audioRef.current = ctx;
      if (ctx.state === 'suspended') void ctx.resume();
      const now = ctx.currentTime;

      const thump = ctx.createOscillator();
      const thumpGain = ctx.createGain();
      thump.type = 'sine';
      thump.frequency.setValueAtTime(190, now);
      thump.frequency.exponentialRampToValueAtTime(68, now + 0.13);
      thumpGain.gain.setValueAtTime(0.0001, now);
      thumpGain.gain.exponentialRampToValueAtTime(0.5, now + 0.008);
      thumpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
      thump.connect(thumpGain).connect(ctx.destination);
      thump.start(now);
      thump.stop(now + 0.26);

      const noiseLength = Math.floor(ctx.sampleRate * 0.06);
      const noiseBuffer = ctx.createBuffer(1, noiseLength, ctx.sampleRate);
      const channel = noiseBuffer.getChannelData(0);
      for (let index = 0; index < noiseLength; index += 1) {
        channel[index] = (Math.random() * 2 - 1) * (1 - index / noiseLength) ** 3;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      const noiseGain = ctx.createGain();
      noiseGain.gain.value = 0.16;
      const highpass = ctx.createBiquadFilter();
      highpass.type = 'highpass';
      highpass.frequency.value = 900;
      noise.connect(highpass).connect(noiseGain).connect(ctx.destination);
      noise.start(now);
    } catch {
      /* audio is a progressive enhancement */
    }
  }, []);

  const registerCorrect = useCallback((quiz: QuizItem) => {
    setAttempts((prev) => {
      const existing = prev[quiz.id] ?? EMPTY_ATTEMPT;
      if (existing.solved) return prev;
      return { ...prev, [quiz.id]: { solved: true, wrong: existing.wrong, revealed: true } };
    });
    playStampSound();
  }, [playStampSound]);

  const recordWrong = useCallback((quiz: QuizItem, value: string) => {
    setAttempts((prev) => {
      const existing = prev[quiz.id] ?? EMPTY_ATTEMPT;
      if (existing.solved || existing.wrong.includes(value)) return prev;
      return { ...prev, [quiz.id]: { ...existing, wrong: [...existing.wrong, value] } };
    });
  }, []);

  const chooseOption = (option: string) => {
    if (!current || attempt.solved) return;
    if (isOptionCorrect(current, option)) registerCorrect(current);
    else recordWrong(current, option);
  };

  const submitFill = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!current || attempt.solved || !fillValue.trim()) return;
    if (matchesFillAnswer(current, fillValue)) registerCorrect(current);
    else recordWrong(current, fillValue);
  };

  const toggleReveal = () => {
    if (!current) return;
    setAttempts((prev) => {
      const existing = prev[current.id] ?? EMPTY_ATTEMPT;
      if (existing.solved) return prev;
      return { ...prev, [current.id]: { ...existing, revealed: !existing.revealed } };
    });
  };

  const removeCurrent = () => {
    if (!current) return;
    const { id, islandId } = current;
    const remaining = total - 1;
    setDirection('next');
    setAnimSeed((seed) => seed + 1);
    setPage(Math.min(safePage, Math.max(0, remaining - 1)));
    setAttempts((prev) => {
      if (!(id in prev)) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
    markQuiz(id, true, islandId);
  };

  const open = attempt.revealed || attempt.solved;
  const islandName = current ? ISLAND_NAMES.get(current.islandId) ?? current.islandId : '';
  const levelKey = current
    ? (current.jlptLevel === 'pre-jlpt' ? 'pre' : current.jlptLevel.toLowerCase())
    : 'n5';

  return (
    <main className="review-shell">
      <nav className="review-topbar" aria-label="錯題複習本導覽">
        <Link href="/" className="review-back-link">
          <GameIcon name="arrowLeft" size={14} /> 返回群島地圖
        </Link>
        <Link href="/progress" className="review-back-link">
          <GameIcon name="book" size={14} /> 進度護照
        </Link>
      </nav>

      <header className="review-hero">
        <p className="review-eyebrow">REVIEW NOTEBOOK · なおしノート</p>
        <h1>錯題複習本</h1>
        <p className="review-hero-copy">
          翻開一頁，只看一題。先自己作答，再翻開老師的紅筆解析，把還不熟的文法一題一題收進口袋。
        </p>
        <div className="review-hero-stats">
          <span className="review-stat"><b>{progress.incorrectQuizIds.length}</b> 題待複習</span>
          <span className="review-stat"><b>{filtered.length}</b> 題符合篩選</span>
        </div>
      </header>

      <div className="review-filter-bar">
        <label className="review-filter">
          <span className="inline-flex items-center gap-1"><GameIcon name="pin" size={13} />島嶼</span>
          <select
            value={islandFilter}
            onChange={(event) => setIslandFilter(event.target.value)}
            aria-label="依島嶼篩選"
          >
            <option value="all">全部島嶼</option>
            {islands.map((island) => (
              <option key={island.id} value={island.id}>{island.name}</option>
            ))}
          </select>
        </label>
        <label className="review-filter">
          <span className="inline-flex items-center gap-1"><GameIcon name="flag" size={13} />JLPT</span>
          <select
            value={levelFilter}
            onChange={(event) => setLevelFilter(event.target.value as LevelFilter)}
            aria-label="依 JLPT 級別篩選"
          >
            {LEVEL_GROUPS.map((group) => (
              <option key={group.value} value={group.value}>{group.label}</option>
            ))}
          </select>
        </label>
        <span className="review-keyboard-hint inline-flex items-center gap-1"><GameIcon name="arrowLeft" size={12} /><GameIcon name="arrowRight" size={12} /> 鍵盤也能翻頁</span>
      </div>

      {current ? (
        <section className="notebook" aria-label={`第 ${safePage + 1} 題，共 ${total} 題`}>
          <div className="notebook-spine" aria-hidden="true">
            {Array.from({ length: 7 }).map((_, index) => (
              <span className="notebook-ring" key={index} />
            ))}
          </div>

          <div className="notebook-page">
            <div className="notebook-top">
              <div className="notebook-tapes">
                <span className="washi-tape washi-island"><GameIcon name="pin" size={12} /> {islandName}</span>
                <span className={`washi-tape washi-level level-${levelKey}`}><GameIcon name="flag" size={12} /> {jlptLabel(current.jlptLevel)}</span>
              </div>
            </div>

            {attempt.solved && <HanamaruStamp />}

            <div
              key={`${current.id}-${animSeed}`}
              className={`notebook-sheet ${direction === 'next' ? 'sheet-next' : 'sheet-prev'}`}
            >
              <div className="review-ls-question">
              <div className="review-question-meta">
                <span className="review-question-badge">Q{safePage + 1}</span>
                <span className="review-type-chip">{current.type === 'fill-in' ? '填空題' : '四選一'}</span>
                {parsed.header && <span className="review-header-chip">{parsed.header}</span>}
              </div>

              {parsed.situation && (
                <div className="review-cue-row">
                  <span className="review-situation-chip"><GameIcon name="pin" size={13} /> {parsed.situation}</span>
                </div>
              )}

              <div className="review-prompt">
                <span className="review-prompt-label">中文句意</span>
                <p className="review-chinese">{parsed.chinese || parsed.instruction}</p>
              </div>

              {parsed.sentence && <JapaneseSentence text={parsed.sentence} />}
              {parsed.contextNote && <p className="review-context-note">日文語境：{parsed.contextNote}</p>}
              {parsed.instruction && parsed.chinese && <p className="review-instruction">{parsed.instruction}</p>}

              </div>
              <div className="review-ls-answer">
              {current.type === 'multiple-choice' ? (
                <div className="review-options">
                  {shuffledOptions.map((option, index) => {
                    const wrong = attempt.wrong.includes(option);
                    const correct = attempt.solved && isOptionCorrect(current, option);
                    return (
                      <button
                        type="button"
                        key={option}
                        className={`review-option${wrong ? ' is-wrong' : ''}${correct ? ' is-correct' : ''}`}
                        onClick={() => chooseOption(option)}
                        disabled={attempt.solved}
                      >
                        <span className="review-option-key">{OPTION_KEYS[index] ?? index + 1}</span>
                        <span className="review-option-text font-jp" lang="ja">{option}</span>
                        {correct && <span className="review-option-mark"><GameIcon name="check" size={16} /></span>}
                        {wrong && <span className="review-option-mark"><GameIcon name="close" size={15} /></span>}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <form className="review-fill-form" onSubmit={submitFill}>
                  <input
                    className="review-fill-input"
                    value={fillValue}
                    onChange={(event) => setFillValue(event.target.value)}
                    placeholder="請輸入日文（平／片假名皆可）…"
                    aria-label="填空答案"
                    disabled={attempt.solved}
                  />
                  <button
                    type="submit"
                    className="review-fill-submit"
                    disabled={attempt.solved || !fillValue.trim()}
                  >
                    送出答案
                  </button>
                </form>
              )}

              <div className="review-feedback" aria-live="polite">
                {attempt.solved ? (
                  <p className="review-feedback-correct inline-flex items-center gap-1.5"><GameIcon name="flower" size={15} />花丸！這次答對了，觀念越來越穩了。</p>
                ) : attempt.wrong.length > 0 ? (
                  <p className="review-feedback-wrong inline-flex items-center gap-1.5"><GameIcon name="close" size={14} />還差一點點，再選一次；想不起來就翻開紅筆筆記吧。</p>
                ) : (
                  <p className="review-feedback-idle">先作答，答案與解析都不會提前劇透。</p>
                )}
              </div>

              {!attempt.solved && (
                <button
                  type="button"
                  className={`review-peek-btn${attempt.revealed ? ' is-open' : ''}`}
                  onClick={toggleReveal}
                  aria-expanded={attempt.revealed}
                >
                  <span className="review-peek-icon"><GameIcon name="bulb" size={16} /></span>
                  {attempt.revealed ? '收起紅筆解析筆記' : '翻開紅筆解析筆記'}
                </button>
              )}

              <div className={`review-red-note${open ? ' is-open' : ''}`} aria-hidden={!open}>
                <div className="review-red-note-inner">
                  <div className="review-red-note-paper">
                    <h3 className="review-red-note-title inline-flex items-center gap-1.5"><GameIcon name="pencil" size={15} />老師的紅筆解析</h3>
                    <ExplanationBody text={current.explanation} />
                    <p className="review-red-note-answer">正解：<span className="font-jp" lang="ja">{current.correctAnswers.join(' ／ ')}</span></p>
                  </div>
                </div>
              </div>

              {attempt.solved && (
                <div className="review-mastery">
                  <p>觀念確認完了嗎？把這一頁從錯題本撕下來吧。</p>
                  <button type="button" className="review-mastery-btn" onClick={removeCurrent}>
                    <GameIcon name="sparkle" size={15} /> 已完全掌握，從錯題本移除
                  </button>
                </div>
              )}
              </div>
            </div>

            <div className="notebook-nav">
              <button type="button" className="page-turn-btn" onClick={goPrev} disabled={safePage <= 0}>
                <GameIcon name="arrowLeft" size={14} /> 上一題
              </button>
              <div className="page-indicator">
                <span>第</span> <b>{safePage + 1}</b> <span>/ {total} 題</span>
              </div>
              <button type="button" className="page-turn-btn" onClick={goNext} disabled={safePage >= total - 1}>
                下一題 <GameIcon name="arrowRight" size={14} />
              </button>
            </div>
          </div>
        </section>
      ) : (
        <section className="review-empty">
          <div className="review-empty-mark"><GameIcon name="flower" size={40} /></div>
          <h2>{progress.incorrectQuizIds.length === 0 ? '錯題本目前空空如也' : '這個篩選條件下沒有錯題'}</h2>
          <p>
            {progress.incorrectQuizIds.length === 0
              ? '去群島上挑戰文法與測驗吧，答錯的題目會自動收進這本筆記本，等你重新複習。'
              : '換一個島嶼或 JLPT 程度看看，其他頁面還有等待複習的題目。'}
          </p>
          <div className="review-empty-actions">
            {progress.incorrectQuizIds.length > 0 && (
              <button
                type="button"
                className="review-ghost-btn"
                onClick={() => {
                  setIslandFilter('all');
                  setLevelFilter('all');
                }}
              >
                清除篩選
              </button>
            )}
            <Link className="review-primary-link" href="/">回到群島地圖</Link>
          </div>
        </section>
      )}
    </main>
  );
}

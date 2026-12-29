'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { GameIcon } from '../ui/GameIcons';
import type { GrammarItem, Island } from '../../types';
import { useProgress } from '../../hooks/useProgress';
import { deterministicShuffle } from '../../utils/shuffle';
import { playKarutaMiss, playStampSound } from '../../utils/soundEffects';
import { speakJapanese, stopJapaneseSpeech } from '../../utils/japaneseSpeech';
import InteractiveWidget from './InteractiveWidget';
import { useI18n } from '../../i18n';

const levelTone: Record<string, string> = { 'pre-jlpt': 'pre', N5: 'n5', N4: 'n4', N3: 'n3', N2: 'n2', N1: 'n1' };

const PARTICLE_TOKENS = new Set(['は', 'が', 'に', 'で', 'を', 'も', 'と', 'へ', 'や', 'の']);

interface QuizView {
  question: string;
  options: [string, string];
  correctIndex: 0 | 1;
  hint?: string;
}

function hashString(text: string): number {
  let hash = 0;
  for (let index = 0; index < text.length; index += 1) {
    hash = (hash * 31 + text.charCodeAt(index)) >>> 0;
  }
  return hash;
}

function stripTildes(pattern: string): string {
  return pattern.replace(/[〜~～]/g, '').trim();
}

/** 從句型（如「〜だけ／〜ほど」）取出可出現在例句中的關鍵字，長字優先。 */
function patternKeywords(pattern: string): string[] {
  const tokens = pattern
    .replace(/[（(][^）)]*[）)]/g, ' ')
    .split(/[／/・、，,\s：:＋+]+/u)
    .map((part) => stripTildes(part))
    .filter(Boolean);
  return [...new Set(tokens)].sort((a, b) => b.length - a.length);
}

function findKeyword(sentence: string, pattern: string): string | null {
  const tokens = patternKeywords(pattern);
  const particleOnly = tokens.length > 0 && tokens.every((token) => PARTICLE_TOKENS.has(token));
  for (const token of tokens) {
    const usable = token.length >= 2
      || (particleOnly && PARTICLE_TOKENS.has(token))
      || stripTildes(pattern) === token;
    if (usable && sentence.includes(token)) return token;
  }
  return null;
}

function blankSentence(sentence: string, keyword: string): string {
  return sentence.replace(keyword, '＿＿');
}

const QUIZ_NOTE_MAX = 42;

function truncateQuizNote(text: string, max = QUIZ_NOTE_MAX): string {
  const trimmed = text.trim();
  return trimmed.length > max ? `${trimmed.slice(0, max)}...` : trimmed;
}

function buildQuiz(grammar: GrammarItem, siblings: GrammarItem[], locale: 'zh-TW' | 'en' = 'zh-TW'): QuizView {
  if (grammar.quickCheck) return grammar.quickCheck;

  const example = grammar.examples[0];
  const keyword = example ? findKeyword(example.japanese, grammar.pattern) : null;
  const correctIndex = (hashString(grammar.id) % 2) as 0 | 1;

  if (example && keyword) {
    const pool = siblings.filter((item) => item.id !== grammar.id && item.pattern !== grammar.pattern);
    const sameLevel = pool.filter((item) => item.jlptLevel === grammar.jlptLevel);
    const candidates = sameLevel.length > 0 ? sameLevel : pool;
    const distractor = candidates.length > 0 ? deterministicShuffle(candidates, grammar.id)[0].pattern : '其他句型';
    const options: [string, string] = correctIndex === 0
      ? [grammar.pattern, distractor]
      : [distractor, grammar.pattern];

    return {
      question: locale === 'en'
        ? `Example cloze: “${blankSentence(example.japanese, keyword)}” — which pattern fills the blank?`
        : `例句填空：「${blankSentence(example.japanese, keyword)}」空格中應填入哪個句型？`,
      options,
      correctIndex,
      hint: example.chinese
        ? (locale === 'en' ? `Translation: ${example.chinese}` : `中譯：${example.chinese}`)
        : grammar.comparisonNote,
    };
  }

  // 概念卡（如「五段動詞」）無法從例句挖空，改考核心用法與差異重點。
  const correct = truncateQuizNote(grammar.comparisonNote || grammar.explanationZh || grammar.connection);
  const pool = siblings.filter((item) =>
    item.id !== grammar.id
    && item.comparisonNote.trim().length > 0
    && truncateQuizNote(item.comparisonNote) !== correct,
  );
  const sameLevel = pool.filter((item) => item.jlptLevel === grammar.jlptLevel);
  const candidates = sameLevel.length > 0 ? sameLevel : pool;
  const distractor = candidates.length > 0
    ? truncateQuizNote(deterministicShuffle(candidates, grammar.id)[0].comparisonNote)
    : '其他句型的用法與差異重點';
  const options: [string, string] = correctIndex === 0
    ? [correct, distractor]
    : [distractor, correct];

  return {
    question: locale === 'en'
      ? `What is the core usage or key difference of “${grammar.pattern}”?`
      : `「${grammar.pattern}」的核心用法或差異重點是？`,
    options,
    correctIndex,
    hint: example?.chinese
      ? (locale === 'en' ? `Example translation: ${example.chinese}` : `例句中譯：${example.chinese}`)
      : (locale === 'en' ? `Formation: ${grammar.connection}` : `接續方式：${grammar.connection}`),
  };
}

export default function GrammarCard({ grammar, islands, allGrammar }: { grammar: GrammarItem; islands: Island[]; allGrammar: GrammarItem[] }) {
  const { t, locale } = useI18n();
  const related = grammar.relatedIds.map((id) => allGrammar.find((item) => item.id === id)).filter((item): item is GrammarItem => !!item);
  const { progress, markGrammar } = useProgress();
  const learned = progress.completedGrammarIds.includes(grammar.id);
  const [flipped, setFlipped] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [wrong, setWrong] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [revealedExamples, setRevealedExamples] = useState<Record<number, boolean>>({});

  const siblings = useMemo(
    () => allGrammar.filter((item) => item.islandId === grammar.islandId),
    [allGrammar, grammar.islandId],
  );
  const quiz = useMemo(() => buildQuiz(grammar, siblings, locale), [grammar, siblings, locale]);

  const openChallenge = () => {
    setSelectedIndex(null);
    setWrong(false);
    setShowHint(false);
    setFlipped(true);
  };

  const closeChallenge = () => {
    setFlipped(false);
    setSelectedIndex(null);
    setWrong(false);
    setShowHint(false);
  };

  const stamp = () => {
    setFlipped(false);
    markGrammar(grammar.id);
    playStampSound();
  };

  const choose = (index: 0 | 1) => {
    if (!flipped) return;
    setSelectedIndex(index);
    if (index === quiz.correctIndex) {
      setWrong(false);
      stamp();
    } else {
      setWrong(true);
      setShowHint(true);
      playKarutaMiss();
    }
  };

  const handleChallenge = () => {
    if (grammar.disableQuiz) {
      stamp();
      return;
    }
    openChallenge();
  };

  const toggleExample = (index: number) => {
    setRevealedExamples((current) => ({ ...current, [index]: !current[index] }));
  };

  return <article className={`grammar-card panel ${learned ? 'is-learned' : ''}`} id={grammar.id}>
    <div className="grammar-flip-viewport">
      <div className={`grammar-flip-inner ${flipped ? 'is-flipped' : ''}`}>
        <section className="grammar-flip-face grammar-flip-front" aria-hidden={flipped}>
          {learned && <span className="grammar-mastery-stamp" role="status" aria-label="已習得">
            <span>習得</span>
            <small>MASTERED</small>
          </span>}
          <header className="grammar-card-heading"><h3 lang="ja" className="font-jp">{grammar.pattern}</h3><span className={`jlpt-badge jlpt-${levelTone[grammar.jlptLevel]}`}>{grammar.jlptLevel}</span></header>
          <div className="grammar-tags">{grammar.nuanceTags.map((tag) => <span className="nuance-chip" key={tag}>{tag}</span>)}</div>
          <div className="connection-block"><b>接續方式</b><p>{grammar.connection}</p></div>
          <p className="grammar-explanation">{grammar.explanationZh}</p>
          {grammar.examples.map((example, index) => {
            const keyword = findKeyword(example.japanese, grammar.pattern);
            const revealed = !keyword || !!revealedExamples[index];
            const keywordStart = keyword ? example.japanese.indexOf(keyword) : -1;
            return <div className="example-row" key={`${example.japanese}-${index}`}>
              {keyword && keywordStart >= 0
                ? <button
                  type="button"
                  className={`example-japanese example-reveal font-jp ${revealed ? 'is-revealed' : ''}`}
                  lang="ja"
                  onClick={() => toggleExample(index)}
                  aria-pressed={revealed}
                  aria-label={revealed ? t('點擊遮住例句關鍵字') : t('點擊揭曉例句關鍵字')}
                >
                  {revealed
                    ? example.japanese
                    : <>
                      {example.japanese.slice(0, keywordStart)}
                      <span className="example-blank" aria-hidden="true">{keyword}</span>
                      {example.japanese.slice(keywordStart + keyword.length)}
                    </>}
                  <span className="example-reveal-tag" aria-hidden="true">{revealed ? t('遮回') : t('點擊揭曉')}</span>
                </button>
                : <p className="example-japanese font-jp" lang="ja">{example.japanese}</p>}
              <p className="example-chinese">{example.chinese}</p>
              {example.context && <p className="example-context">{example.context}</p>}
            </div>;
          })}
          <InteractiveWidget grammar={grammar} />
          {related.length > 0 && <footer className="related-knowledge"><b>關聯知識</b><div>{related.map((item) => <Link className="related-link" key={item.id} href={`/island/${item.islandId}#${item.id}`}>{item.islandId === grammar.islandId ? '同島近義：' : '前置基礎：'}{islands.find((island) => island.id === item.islandId)?.name} · <span lang="ja" className="font-jp">{item.pattern}</span></Link>)}</div></footer>}
          <div className="grammar-challenge-row">
            <button
              type="button"
              className={`learned-toggle challenge-stamp-button ${learned ? 'is-learned' : ''}`}
              onClick={handleChallenge}
              tabIndex={flipped ? -1 : 0}
            >
              <StampIcon />
              {grammar.disableQuiz
                ? (learned ? <><GameIcon name="check" size={12} /> 已習得 · 再蓋章</> : '直接蓋章習得')
                : (learned ? <><GameIcon name="check" size={12} /> 已習得 · 再挑戰</> : '挑戰蓋章')}
            </button>
            <span className="grammar-challenge-note">
              {grammar.disableQuiz ? '概念卡免測驗，點擊直接蓋章存檔' : '二選一情境題，答對就蓋上習得印章'}
            </span>
          </div>
        </section>

        <section className="grammar-flip-face grammar-flip-back" aria-hidden={!flipped}>
          <div className="grammar-quiz">
            <header className="grammar-quiz-head">
              <p className="grammar-quiz-kicker">QUICK CHECK · 二選一</p>
              <button type="button" className="grammar-quiz-close" onClick={closeChallenge} tabIndex={flipped ? 0 : -1} aria-label="關閉挑戰">×</button>
            </header>
            <div className="grammar-quiz-stage">
              <div className="grammar-quiz-prompt">
                <h4 className="grammar-quiz-question">{renderJapaneseSegments(quiz.question)}</h4>
                {wrong && <p className="grammar-quiz-feedback" role="status">還差一點！再選一次，或看看提示。</p>}
                {showHint && quiz.hint && <p className="grammar-quiz-hint"><GameIcon name="bulb" size={13} /> {quiz.hint}</p>}
              </div>
              <div className="grammar-quiz-choices">
                <div className="grammar-quiz-options">
                  {quiz.options.map((option, index) => {
                    const state = selectedIndex === null
                      ? ''
                      : index === quiz.correctIndex
                        ? 'is-correct'
                        : index === selectedIndex
                          ? 'is-wrong'
                          : 'is-muted';
                    return <button
                      key={`${option}-${index}`}
                      type="button"
                      className={`grammar-quiz-option ${state}`}
                      onClick={() => choose(index as 0 | 1)}
                      disabled={!flipped}
                      tabIndex={flipped ? 0 : -1}
                    >
                      <span className="grammar-quiz-letter">{index === 0 ? 'A' : 'B'}</span>
                      <span className="grammar-quiz-option-text font-jp" lang="ja">{option}</span>
                    </button>;
                  })}
                </div>
                <footer className="grammar-quiz-actions">
                  <button type="button" className="grammar-quiz-hint-btn" onClick={() => setShowHint((value) => !value)} tabIndex={flipped ? 0 : -1}>
                    {showHint ? '收起提示' : '需要提示？'}
                  </button>
                  <button type="button" className="grammar-quiz-back-btn" onClick={closeChallenge} tabIndex={flipped ? 0 : -1}>先回正面</button>
                </footer>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
    <span className="sr-only" role="status">{learned ? `${grammar.pattern} 已習得` : ''}</span>
  </article>;
}

export interface GrammarLandscapeCardProps {
  grammar: GrammarItem;
  allGrammar: GrammarItem[];
  islands: Island[];
  index: number;
  total: number;
}

/**
 * 手機橫向單屏句型卡：左欄解說、右欄例句與發音，快速挑戰以覆蓋層呈現，
 * 讓整張卡固定在 100dvh 內不需垂直捲動頁面。
 */
export function GrammarLandscapeCard({ grammar, allGrammar, islands, index, total }: GrammarLandscapeCardProps) {
  const { t, locale } = useI18n();
  const { progress, markGrammar } = useProgress();
  const learned = progress.completedGrammarIds.includes(grammar.id);
  const [challengeOpen, setChallengeOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [wrong, setWrong] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [speakingIndex, setSpeakingIndex] = useState<number | null>(null);
  const [speechNote, setSpeechNote] = useState('');
  const [revealedExamples, setRevealedExamples] = useState<Record<number, boolean>>({});

  const related = grammar.relatedIds
    .map((id) => allGrammar.find((item) => item.id === id))
    .filter((item): item is GrammarItem => !!item);

  const siblings = useMemo(
    () => allGrammar.filter((item) => item.islandId === grammar.islandId),
    [allGrammar, grammar.islandId],
  );
  const quiz = useMemo(() => buildQuiz(grammar, siblings, locale), [grammar, siblings, locale]);

  useEffect(() => () => stopJapaneseSpeech(), []);
  useEffect(() => {
    setChallengeOpen(false);
    setSelectedIndex(null);
    setWrong(false);
    setShowHint(false);
    setSpeechNote('');
    setRevealedExamples({});
  }, [grammar.id]);

  const toggleExample = (exampleIndex: number) => {
    setRevealedExamples((current) => ({ ...current, [exampleIndex]: !current[exampleIndex] }));
  };

  const speak = (text: string, exampleIndex: number) => {
    setSpeechNote('');
    speakJapanese(text, {
      onStart: () => setSpeakingIndex(exampleIndex),
      onEnd: () => setSpeakingIndex(null),
      onFallback: () => {
        setSpeakingIndex(null);
        setSpeechNote('此瀏覽器沒有日語語音，已用提示音代替。');
      },
    });
  };

  const startChallenge = () => {
    setSelectedIndex(null);
    setWrong(false);
    setShowHint(false);
    if (grammar.disableQuiz) {
      markGrammar(grammar.id);
      playStampSound();
      return;
    }
    setChallengeOpen(true);
  };

  const choose = (optionIndex: 0 | 1) => {
    if (selectedIndex !== null && !wrong) return;
    setSelectedIndex(optionIndex);
    if (optionIndex === quiz.correctIndex) {
      setWrong(false);
      markGrammar(grammar.id);
      playStampSound();
    } else {
      setWrong(true);
      setShowHint(true);
      playKarutaMiss();
    }
  };

  return <article id={grammar.id} className={`landscape-grammar-card ${learned ? 'is-learned' : ''}`} aria-label={`句型字卡 ${index + 1} / ${total}`}>
    {learned && <span className="grammar-mastery-stamp lgc-mastery-stamp" role="status" aria-label="已習得">
      <span>習得</span>
      <small>MASTERED</small>
    </span>}
    <section className="lgc-panel lgc-left">
      <header className="lgc-head">
        <span className="lgc-index">句型 {index + 1} / {total}</span>
        <span className={`jlpt-badge jlpt-${levelTone[grammar.jlptLevel]}`}>{grammar.jlptLevel}</span>
      </header>
      <h3 lang="ja" className="font-jp lgc-pattern">{grammar.pattern}</h3>
      <div className="grammar-tags">{grammar.nuanceTags.map((tag) => <span className="nuance-chip" key={tag}>{tag}</span>)}</div>
      <div className="connection-block"><b>接續方式</b><p>{grammar.connection}</p></div>
      <p className="lgc-explanation">{grammar.explanationZh}</p>
      {grammar.comparisonNote && <p className="lgc-note"><GameIcon name="eye" size={12} /> {grammar.comparisonNote}</p>}
      {related.length > 0 && <footer className="lgc-related">
        <b>關聯知識</b>
        <div>
          {related.map((item) => <Link className="related-link" key={item.id} href={`/island/${item.islandId}#${item.id}`}>
            {item.islandId === grammar.islandId ? '同島近義：' : '前置基礎：'}{islands.find((island) => island.id === item.islandId)?.name} · <span lang="ja" className="font-jp">{item.pattern}</span>
          </Link>)}
        </div>
      </footer>}
      <button type="button" className={`lgc-challenge-button ${learned ? 'is-learned' : ''}`} onClick={startChallenge}>
        {grammar.disableQuiz
          ? (learned ? <><GameIcon name="check" size={12} /> 已習得 · 再蓋章</> : <><GameIcon name="medal" size={12} /> 直接蓋章習得</>)
          : (learned ? <><GameIcon name="check" size={12} /> 已習得 · 再挑戰</> : <><GameIcon name="medal" size={12} /> 挑戰蓋章</>)}
      </button>
    </section>

    <section className="lgc-panel lgc-right">
      <header className="lgc-examples-head">
        <b>日文例句</b>
        <span className="inline-flex items-center gap-1">點擊關鍵詞揭曉 · <GameIcon name="sound" size={12} /> 聽發音</span>
      </header>
      <div className="lgc-examples">
        {grammar.examples.map((example, exampleIndex) => {
          const keyword = findKeyword(example.japanese, grammar.pattern);
          const revealed = !keyword || !!revealedExamples[exampleIndex];
          const keywordStart = keyword ? example.japanese.indexOf(keyword) : -1;
          return <div className="lgc-example" key={`${example.japanese}-${exampleIndex}`}>
            <div className="lgc-example-row">
              {keyword && keywordStart >= 0
                ? <button
                  type="button"
                  className={`lgc-example-jp example-reveal font-jp ${revealed ? 'is-revealed' : ''}`}
                  lang="ja"
                  onClick={() => toggleExample(exampleIndex)}
                  aria-pressed={revealed}
                  aria-label={revealed ? t('點擊遮住例句關鍵字') : t('點擊揭曉例句關鍵字')}
                >
                  {revealed
                    ? example.japanese
                    : <>
                      {example.japanese.slice(0, keywordStart)}
                      <span className="example-blank" aria-hidden="true">{keyword}</span>
                      {example.japanese.slice(keywordStart + keyword.length)}
                    </>}
                  <span className="example-reveal-tag" aria-hidden="true">{revealed ? t('遮回') : t('點擊揭曉')}</span>
                </button>
                : <p lang="ja" className="font-jp lgc-example-jp">{example.japanese}</p>}
              <button
                type="button"
                className={`lgc-speak ${speakingIndex === exampleIndex ? 'is-speaking' : ''}`}
                onClick={() => speak(example.japanese, exampleIndex)}
                aria-label={`播放例句 ${exampleIndex + 1} 的日語發音`}
              ><GameIcon name={speakingIndex === exampleIndex ? 'sound' : 'sound'} size={12} /> {speakingIndex === exampleIndex ? '播放中' : '發音'}</button>
            </div>
            <p className="lgc-example-zh">{example.chinese}</p>
            {example.context && <p className="lgc-example-context">{example.context}</p>}
          </div>;
        })}
        <InteractiveWidget grammar={grammar} />
      </div>
      {speechNote && <p className="lgc-speech-note" role="status">{speechNote}</p>}
    </section>

    {challengeOpen && <div className="lgc-challenge" role="dialog" aria-modal="true" aria-label="句型快速挑戰">
      <div className="lgc-challenge-inner">
        <header className="lgc-challenge-head">
          <p>QUICK CHECK · 二選一</p>
          <button type="button" onClick={() => setChallengeOpen(false)} aria-label="關閉挑戰">×</button>
        </header>
        <div className="lgc-challenge-grid">
          <div className="lgc-challenge-question">
            <h4>{renderJapaneseSegments(quiz.question)}</h4>
            {wrong && <p className="lgc-challenge-feedback">還差一點！再選一次，或看看提示。</p>}
            {showHint && quiz.hint && <p className="lgc-challenge-hint"><GameIcon name="bulb" size={12} /> {quiz.hint}</p>}
          </div>
          <div className="lgc-challenge-options">
            {quiz.options.map((option, optionIndex) => {
              const state = selectedIndex === null
                ? ''
                : optionIndex === quiz.correctIndex
                  ? 'is-correct'
                  : optionIndex === selectedIndex
                    ? 'is-wrong'
                    : 'is-muted';
              return <button
                key={`${option}-${optionIndex}`}
                type="button"
                className={`lgc-challenge-option ${state}`}
                onClick={() => choose(optionIndex as 0 | 1)}
              >
                <span className="lgc-challenge-letter">{optionIndex === 0 ? 'A' : 'B'}</span>
                <span lang="ja" className="font-jp">{option}</span>
              </button>;
            })}
            {selectedIndex === quiz.correctIndex && <p className="lgc-learned-note inline-flex items-center gap-1" role="status"><GameIcon name="check" size={12} />已蓋章習得！</p>}
            <div className="lgc-challenge-actions">
              <button type="button" onClick={() => setShowHint((value) => !value)}>{showHint ? '收起提示' : '需要提示？'}</button>
              <button type="button" onClick={() => setChallengeOpen(false)}>{selectedIndex === quiz.correctIndex ? '繼續學習' : '關閉'}</button>
            </div>
          </div>
        </div>
      </div>
    </div>}
  </article>;
}

function renderJapaneseSegments(text: string) {
  return text.split(/(「[^」]*」)/g).map((part, index) => part.startsWith('「')
    ? <span key={index} lang="ja" className="font-jp">{part}</span>
    : part);
}

function StampIcon() {
  return <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
    <path d="M9 3.5h6l-1 5.2h2.4a2.1 2.1 0 0 1 2.1 2.1v1.4H5.5v-1.4a2.1 2.1 0 0 1 2.1-2.1H10z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M5 14.6h14v2.2a1.7 1.7 0 0 1-1.7 1.7H6.7A1.7 1.7 0 0 1 5 16.8z" fill="currentColor" />
  </svg>;
}

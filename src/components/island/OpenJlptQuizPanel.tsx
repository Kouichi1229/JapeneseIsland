'use client';

import { useMemo, useState, type ReactNode } from 'react';
import { GameIcon } from '../ui/GameIcons';
import { useI18n } from '../../i18n';
import { playKarutaMiss, playStampSound } from '../../utils/soundEffects';
import {
  OPENJLPT_LEVEL_FILTERS,
  buildOpenJlptQuizDeck,
  matchesOpenJlptAnswer,
  type OpenJlptLevelFilter,
  type OpenJlptQuizCard,
} from '../../features/grammar/engine/openJlptQuiz';

const LEVEL_TONE: Record<string, string> = { N5: 'n5', N4: 'n4', N3: 'n3', N2: 'n2', N1: 'n1' };

const TYPE_LABEL_ZH: Record<string, string> = { 'multiple-choice': '選擇題', 'fill-in': '例句填空' };
const TYPE_LABEL_EN: Record<string, string> = { 'multiple-choice': 'Multiple choice', 'fill-in': 'Fill in the blank' };

/** 把 OpenJLPT 的 {漢字|よみ} 假名標註轉成 ruby。 */
function FuriganaText({ markup }: { markup: string }) {
  const nodes: ReactNode[] = [];
  const pattern = /\{([^|{}]+)\|([^}]+)\}/g;
  let cursor = 0;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(markup)) !== null) {
    if (match.index > cursor) nodes.push(markup.slice(cursor, match.index));
    nodes.push(<ruby key={`${match.index}-${match[1]}`}>{match[1]}<rt>{match[2]}</rt></ruby>);
    cursor = match.index + match[0].length;
  }
  if (cursor < markup.length) nodes.push(markup.slice(cursor));
  return <span lang="ja" className="font-jp openjlpt-example-text">{nodes}</span>;
}

function QuestionLines({ question }: { question: string }) {
  return <>
    {question.split('\n').map((line, index) => {
      if (index === 0) return <p key={index} lang="ja" className="font-jp openjlpt-tag">{line.replace(/[【】]/g, '')}</p>;
      if (line.startsWith('日文例句：') || line.startsWith('Japanese example:')) return <p key={index} lang="ja" className="font-jp openjlpt-sentence">{line.replace(/^(日文例句：|Japanese example:\s*)/, '')}</p>;
      if (line.startsWith('中文釋義：') || line.startsWith('接續提示：') || line.startsWith('Meaning:') || line.startsWith('Formation:')) return <p key={index} className="openjlpt-hint">{line}</p>;
      return <p key={index} className="openjlpt-instruction">{line}</p>;
    })}
  </>;
}

export default function OpenJlptQuizPanel({ landscape = false }: { landscape?: boolean }) {
  const { t, locale } = useI18n();
  const [level, setLevel] = useState<OpenJlptLevelFilter>('all');
  const [round, setRound] = useState(0);
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<'front' | 'correct' | 'wrong'>('front');
  const [selected, setSelected] = useState('');
  const [input, setInput] = useState('');
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const deck = useMemo(
    () => buildOpenJlptQuizDeck({ level, seed: `openjlpt-${level}-${round}`, locale }),
    [level, locale, round],
  );
  const current = deck[index];
  const total = deck.length;

  const restart = (nextLevel: OpenJlptLevelFilter, nextRound: number) => {
    setLevel(nextLevel);
    setRound(nextRound);
    setIndex(0);
    setPhase('front');
    setSelected('');
    setInput('');
    setScore(0);
    setFinished(false);
  };

  const finish = (ok: boolean, choice: string) => {
    if (phase !== 'front') return;
    setSelected(choice);
    setPhase(ok ? 'correct' : 'wrong');
    if (ok) {
      setScore((value) => value + 1);
      playStampSound();
    } else {
      playKarutaMiss();
    }
  };

  const submitFillIn = () => {
    if (!current || !input.trim()) return;
    finish(matchesOpenJlptAnswer(current, input), input.trim());
  };

  const next = () => {
    if (index + 1 >= total) {
      setFinished(true);
      return;
    }
    setIndex((value) => value + 1);
    setPhase('front');
    setSelected('');
    setInput('');
  };

  const renderExample = (card: OpenJlptQuizCard) => {
    if (!card.example) return null;
    return <div className="openjlpt-example">
      <p className="openjlpt-example-label">{t('示範例句')}</p>
      {card.example.furigana && card.example.furigana !== card.example.japanese
        ? <FuriganaText markup={card.example.furigana} />
        : <span lang="ja" className="font-jp openjlpt-example-text">{card.example.japanese}</span>}
      {card.example.chinese && <p className="openjlpt-example-en">{card.example.chinese}</p>}
      {card.grammar.nuanceTags.length > 0 && <p className="openjlpt-example-tags">{card.grammar.nuanceTags.join(' · ')}</p>}
    </div>;
  };

  return <section className={`openjlpt-panel ${landscape ? 'is-landscape' : ''}`} aria-label={t('OpenJLPT 文法題庫')}>
    <header className="openjlpt-head">
      <div>
        <h2 className="inline-flex items-center gap-2"><GameIcon name="book" size={16} /> {t('OpenJLPT 文法題庫')} <span className="count-pill">{level === 'all' ? '526' : level} {t('點')}</span></h2>
        <p className="openjlpt-sub">{t('依級別抽題，混合選擇題與例句填空；本局只計分，不影響島嶼測驗進度。')}</p>
      </div>
      <button type="button" className="openjlpt-shuffle" onClick={() => restart(level, round + 1)}>
        <GameIcon name="rotate" size={13} /> {t('換一批題目')}
      </button>
    </header>

    <div className="openjlpt-levels" role="group" aria-label={t('文法級別篩選')}>
      {OPENJLPT_LEVEL_FILTERS.map((option) => <button
        key={option.value}
        type="button"
        className={`openjlpt-level ${level === option.value ? 'active' : ''}`}
        aria-pressed={level === option.value}
        onClick={() => restart(option.value, 0)}
      >{option.value === 'all' ? t('全部級別') : option.value}</button>)}
    </div>

    {finished
      ? <div className="openjlpt-summary">
        <p className="openjlpt-summary-title">{t('本局完成！')}</p>
        <p className="openjlpt-summary-score"><b>{score}</b> / {total} {t('題')}</p>
        <p className="openjlpt-summary-note">{score === total ? t('全對，句型與接續都抓得很準。') : t('錯的題目會顯示完整例句與中文釋義，再練一局就會更熟。')}</p>
        <button type="button" className="openjlpt-primary" onClick={() => restart(level, round + 1)}>{t('再來一局')} <GameIcon name="arrowRight" size={13} /></button>
      </div>
      : current && <>
        <div className="openjlpt-meta">
          <span>{t('第 {current} / {total} 題', { current: index + 1, total })}</span>
          <span className={`jlpt-badge jlpt-${LEVEL_TONE[current.quiz.jlptLevel] ?? 'n5'}`}>{current.quiz.jlptLevel}</span>
          <span className="openjlpt-type">{(locale === 'en' ? TYPE_LABEL_EN : TYPE_LABEL_ZH)[current.quiz.type]}</span>
          <span className="openjlpt-score">{t('得分 {score}', { score })}</span>
        </div>

        <article className={`openjlpt-card is-${phase}`}>
          <QuestionLines question={current.quiz.question} />

          {current.quiz.type === 'fill-in'
            ? <form className="openjlpt-fill" onSubmit={(event) => { event.preventDefault(); submitFillIn(); }}>
              <label htmlFor={`openjlpt-input-${current.quiz.id}`}>{t('你的答案')}</label>
              <div>
                <input
                  id={`openjlpt-input-${current.quiz.id}`}
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  disabled={phase !== 'front'}
                  autoComplete="off"
                  lang="ja"
                  className="font-jp"
                />
                <button type="submit" className="openjlpt-primary" disabled={phase !== 'front' || !input.trim()}>{t('送出答案')}</button>
              </div>
            </form>
            : <div className="openjlpt-options">
              {(current.quiz.options ?? []).map((option, optionIndex) => {
                const isAnswer = current.quiz.correctAnswers.includes(option);
                const state = phase === 'front'
                  ? ''
                  : isAnswer
                    ? 'is-correct'
                    : option === selected
                      ? 'is-wrong'
                      : 'is-muted';
                return <button
                  key={`${option}-${optionIndex}`}
                  type="button"
                  className={`openjlpt-option ${state}`}
                  disabled={phase !== 'front'}
                  onClick={() => finish(isAnswer, option)}
                >
                  <span className="openjlpt-option-letter">{String.fromCharCode(65 + optionIndex)}</span>
                  <span lang="ja" className="font-jp">{option}</span>
                </button>;
              })}
            </div>}

          {phase !== 'front' && <div className={`openjlpt-feedback ${phase === 'correct' ? 'is-correct' : 'is-wrong'}`} role="status">
            <strong className="inline-flex items-center gap-1">
              {phase === 'correct' ? <><GameIcon name="check" size={13} /> {t('正解！')}</> : t('再記一次，下次就會了。')}
            </strong>
            {current.quiz.type === 'fill-in' && phase === 'wrong' && <p>{t('正確答案：')}<b lang="ja" className="font-jp">{current.quiz.correctAnswers.join('／')}</b></p>}
            <p className="openjlpt-explanation">{current.quiz.explanation}</p>
            {renderExample(current)}
            <button type="button" className="openjlpt-primary" onClick={next}>
              {index + 1 >= total ? t('查看本局成績') : t('下一題')} <GameIcon name="arrowRight" size={13} />
            </button>
          </div>}
        </article>
      </>}

    <footer className="openjlpt-credit">
      {locale === 'en' ? t('openjlpt.credit') : <>{t('openjlpt.creditZh')}</>}
    </footer>
  </section>;
}

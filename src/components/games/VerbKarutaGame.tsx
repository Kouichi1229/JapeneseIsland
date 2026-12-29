'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { GameIcon } from '../ui/GameIcons';
import { useBgm } from '../audio/BgmManager';
import { useI18n, verbMeaningText, verbScenarioText, verbTargetText } from '../../i18n';
import {
  KARUTA_SPEEDS,
  buildKarutaRounds,
  buildRevengeRounds,
  formatExampleJa,
  formatMistakeTip,
  type KarutaDifficulty,
  type KarutaRound,
} from '../../data/verbKarutaQuestions';
import {
  playKarutaFinish,
  playKarutaHit,
  playKarutaMiss,
  playKarutaStart,
  playKarutaTick,
  playKarutaVictory,
  setSoundEnabled,
} from '../../utils/soundEffects';
import { speakJapanese } from '../../utils/japaneseSpeech';
import OrientationHint from '../ui/OrientationHint';
import { useMobileViewport } from '../../hooks/useMobileViewport';
import { usePortraitViewport } from '../../hooks/usePortraitViewport';

type Phase = 'ready' | 'playing' | 'reflect';
type Outcome = 'correct' | 'wrong' | 'timeout';
type OpponentMood = 'idle' | 'surprised' | 'gloat';

interface Feedback {
  outcome: Outcome;
  title: string;
  detail: string;
  formula: string;
}

interface Mistake {
  round: KarutaRound;
  chosen?: string;
}

interface Opponent {
  name: string;
  title: string;
  image: string;
  speed: number;
  tagline: string;
}

const OPPONENTS: Record<KarutaDifficulty, Opponent> = {
  beginner: {
    name: '見習小狸貓',
    title: '入門鍛造',
    image: '/images/karuta/tanuki.png',
    speed: KARUTA_SPEEDS.beginner,
    tagline: '一起從五段音便開始練拍！',
  },
  advanced: {
    name: '鍛造狐狸巫女',
    title: '進階鍛造',
    image: '/images/karuta/kitsune.png',
    speed: KARUTA_SPEEDS.advanced,
    tagline: '高階活用連拍，慢一秒就搶不到囉。',
  },
  practice: {
    name: '道場師傅',
    title: '無限時修行',
    image: '/images/karuta/master.png',
    speed: KARUTA_SPEEDS.practice,
    tagline: '沒有倒數計時，先看懂規則再慢慢搶牌。',
  },
};

const DIFFICULTY_INFO: Record<KarutaDifficulty, { label: string; formsHint: string; speedLabel: string }> = {
  beginner: { label: '入門鍛造', formsHint: 'ます／て／ない／た／可能形', speedLabel: '每題 10 秒' },
  advanced: { label: '進階鍛造', formsHint: '意向／命令／使役／被動／使役被動／ざるを得ない／まい', speedLabel: '每題 7 秒' },
  practice: { label: '無限時修行', formsHint: 'ます／て／ない／た／可能形', speedLabel: '無時間限制' },
};

const LISTENERS = ['友だち', '店員さん', '先生', '家族'];

const CARD_ACCENTS = ['#b83b3b', '#6b4a7a', '#2f6b55', '#b8862f', '#2f5f86', '#a64b6d'];
const CARD_MOTIFS = ['松', '竹', '梅', '櫻', '月', '楓'];

/** iOS Safari 需要先 cancel 殘留語音，再留一點間隔才 speak；連續換句時也保持最小間距。 */
const CHANT_CANCEL_DELAY_MS = 120;
const CHANT_MIN_GAP_MS = 420;

function KarutaCard({
  label,
  index,
  state,
  disabled,
  onPick,
}: {
  label: string;
  index: number;
  state: string;
  disabled: boolean;
  onPick: () => void;
}) {
  const accent = CARD_ACCENTS[index % CARD_ACCENTS.length];
  const motif = CARD_MOTIFS[index % CARD_MOTIFS.length];
  return <button
    type="button"
    className={`karuta-card ${state}`.trim()}
    style={{ '--kc-band': accent } as CSSProperties}
    onClick={onPick}
    disabled={disabled}
    aria-label={`花札：${label}`}
  >
    <svg className="karuta-card-art" viewBox="0 0 180 240" preserveAspectRatio="none" aria-hidden="true">
      <rect className="kc-face" x="4" y="4" width="172" height="232" rx="11" />
      <rect className="kc-inner" x="13" y="13" width="154" height="214" rx="7" />
      <rect className="kc-band" x="23" y="21" width="32" height="96" rx="4" />
      <rect className="kc-band-line" x="29" y="28" width="20" height="82" rx="2" />
      <circle className="kc-moon" cx="133" cy="48" r="20" />
      <path className="kc-branch" d="M120 196 C132 168 138 142 128 112 C144 126 156 148 158 174" />
      <path className="kc-branch" d="M131 158 C116 150 106 136 104 120" />
      <g className="kc-leaves">
        <ellipse cx="105" cy="118" rx="9" ry="5" transform="rotate(-28 105 118)" />
        <ellipse cx="120" cy="136" rx="10" ry="5" transform="rotate(-18 120 136)" />
        <ellipse cx="140" cy="150" rx="10" ry="5" transform="rotate(-12 140 150)" />
        <ellipse cx="152" cy="176" rx="9" ry="5" transform="rotate(18 152 176)" />
        <ellipse cx="121" cy="175" rx="9" ry="5" transform="rotate(-46 121 175)" />
      </g>
      <g className="kc-petals">
        <circle cx="48" cy="154" r="5" />
        <circle cx="59" cy="164" r="4" />
        <circle cx="40" cy="168" r="4" />
        <circle cx="53" cy="178" r="3.4" />
      </g>
      <text className="kc-motif" x="39" y="69" textAnchor="middle">{motif}</text>
      <text className="kc-seal" x="150" y="218" textAnchor="middle">花</text>
    </svg>
    <span className="karuta-card-label font-jp" lang="ja">{label}</span>
  </button>;
}

export default function VerbKarutaGame({ onEarnCoins }: { onEarnCoins: (amount: number) => void }) {
  const { t, locale } = useI18n();
  const mobile = useMobileViewport();
  const portrait = usePortraitViewport();
  const compact = mobile && portrait;
  const [phase, setPhase] = useState<Phase>('ready');
  const [difficulty, setDifficulty] = useState<KarutaDifficulty>('beginner');
  const [rounds, setRounds] = useState<KarutaRound[]>([]);
  const [roundIndex, setRoundIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(KARUTA_SPEEDS.beginner);
  const [locked, setLocked] = useState(false);
  const [stunned, setStunned] = useState(false);
  const [paused, setPaused] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [score, setScore] = useState(0);
  const [mistakes, setMistakes] = useState<Mistake[]>([]);
  const [earned, setEarned] = useState(0);
  const { bgmOn, sfxOn, toggleBgm, toggleSfx, setScene } = useBgm();
  const [opponentMood, setOpponentMood] = useState<OpponentMood>('idle');
  const [cardEffect, setCardEffect] = useState<{ index: number; type: 'hit' | 'miss' | 'reveal' } | null>(null);

  const dojoRef = useRef<HTMLElement | null>(null);
  const advanceTimer = useRef<number | null>(null);
  const stunTimer = useRef<number | null>(null);
  const speechTimer = useRef<number | null>(null);
  const lastSpeechAt = useRef(0);
  const lastTickSecond = useRef<number | null>(null);
  const finishedRef = useRef(false);
  const correctRef = useRef(0);
  const mistakesRef = useRef<Mistake[]>([]);

  const round = rounds[roundIndex] ?? null;
  const opponent = OPPONENTS[difficulty];
  const speed = KARUTA_SPEEDS[difficulty];
  const chantText = round ? formatExampleJa(round, LISTENERS[roundIndex % LISTENERS.length]) : '';

  const clearTimers = useCallback(() => {
    if (advanceTimer.current !== null) window.clearTimeout(advanceTimer.current);
    if (stunTimer.current !== null) window.clearTimeout(stunTimer.current);
    advanceTimer.current = null;
    stunTimer.current = null;
  }, []);

  /** 先清空殘留語音佇列；與 speak 之間由 speakChant 的 debounce 隔開。 */
  const cancelChant = useCallback(() => {
    if (speechTimer.current !== null) {
      window.clearTimeout(speechTimer.current);
      speechTimer.current = null;
    }
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // 部分 iOS 版本在語音尚未啟動時 cancel 會丟錯，忽略即可。
    }
  }, []);

  const speakChant = useCallback((text: string) => {
    if (!sfxOn || !text.trim()) return;
    cancelChant();
    const wait = Math.max(CHANT_CANCEL_DELAY_MS, CHANT_MIN_GAP_MS - (performance.now() - lastSpeechAt.current));
    speechTimer.current = window.setTimeout(() => {
      speechTimer.current = null;
      lastSpeechAt.current = performance.now();
      speakJapanese(text);
    }, wait);
  }, [cancelChant, sfxOn]);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent('jli-karuta-session', { detail: true }));
    return () => {
      window.dispatchEvent(new CustomEvent('jli-karuta-session', { detail: false }));
    };
  }, []);

  useEffect(() => () => {
    clearTimers();
    cancelChant();
    setScene('islands');
  }, [cancelChant, clearTimers, setScene]);

  useEffect(() => {
    // 站長定版：歌牌道場不自動唸題，避免機器人聲打斷 BGM；手動點喇叭才唸。
  }, [chantText, paused, phase, speakChant]);

  useEffect(() => {
    if (paused || !sfxOn) cancelChant();
  }, [cancelChant, paused, sfxOn]);

  useEffect(() => {
    setSoundEnabled(sfxOn);
  }, [sfxOn]);

  useEffect(() => {
    if (phase === 'playing') setTimeLeft(KARUTA_SPEEDS[difficulty]);
  }, [difficulty, phase, roundIndex]);

  const finishGame = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    const total = rounds.length;
    const correct = correctRef.current;
    const perfect = total > 0 && correct === total;
    const reward = correct * 10 + (perfect ? 50 : 0);
    setEarned(reward);
    if (reward > 0) onEarnCoins(reward);
    setPhase('reflect');
    setPaused(false);
    if (perfect) playKarutaVictory();
    else playKarutaFinish();
    setScene('islands');
  }, [onEarnCoins, rounds.length, setScene]);

  const resolveRound = useCallback((outcome: Outcome, chosen?: string) => {
    if (locked || !round || phase !== 'playing') return;
    cancelChant();
    setLocked(true);
    setSelected(chosen ?? null);
    const answerIndex = round.cards.indexOf(round.answer);

    if (outcome === 'correct') {
      const nextCombo = combo + 1;
      correctRef.current += 1;
      setCorrectCount(correctRef.current);
      setCombo(nextCombo);
      setMaxCombo((value) => Math.max(value, nextCombo));
      setScore((value) => value + 10 + nextCombo * 2);
      setCardEffect({ index: answerIndex, type: 'hit' });
      setOpponentMood('surprised');
      setFeedback({
        outcome,
        title: nextCombo > 1 ? `搶到了！ ${nextCombo} COMBO` : '搶到了！',
        detail: '漂亮的一拍，這張花札歸你。',
        formula: `鍛造秘訣：${formatMistakeTip(round)}`,
      });
      playKarutaHit(nextCombo);
    } else {
      const mistake = { round, chosen };
      mistakesRef.current = [...mistakesRef.current.filter((entry) => entry.round.id !== round.id), mistake];
      setMistakes(mistakesRef.current);
      setCombo(0);
      setOpponentMood(outcome === 'timeout' ? 'gloat' : 'surprised');
      setCardEffect({
        index: chosen ? round.cards.indexOf(chosen) : answerIndex,
        type: outcome === 'timeout' ? 'reveal' : 'miss',
      });
      setFeedback({
        outcome,
        title: outcome === 'timeout' ? `被${opponent.name}搶走了！` : '拍錯了，手有點麻…',
        detail: `正解：${round.answer}`,
        formula: `鍛造秘訣：${formatMistakeTip(round)}`,
      });
      playKarutaMiss();
      setStunned(true);
      stunTimer.current = window.setTimeout(() => setStunned(false), 800);
    }

    const delay = outcome === 'correct' ? 1000 : 1500;
    advanceTimer.current = window.setTimeout(() => {
      setLocked(false);
      setFeedback(null);
      setCardEffect(null);
      setOpponentMood('idle');
      if (roundIndex + 1 >= rounds.length) finishGame();
      else setRoundIndex((value) => value + 1);
    }, delay);
  }, [combo, finishGame, locked, opponent.name, phase, round, roundIndex, rounds.length, cancelChant]);

  useEffect(() => {
    if (phase !== 'playing' || paused || locked || !round || speed <= 0) return;
    if (timeLeft <= 0) {
      resolveRound('timeout');
      return;
    }
    const timer = window.setTimeout(() => {
      setTimeLeft((value) => Math.max(0, Math.round((value - 0.1) * 10) / 10));
    }, 100);
    return () => window.clearTimeout(timer);
  }, [locked, paused, phase, resolveRound, round, speed, timeLeft]);

  const tickSecond = Math.ceil(timeLeft);
  useEffect(() => {
    if (phase !== 'playing' || paused || locked || speed <= 0) return;
    if (tickSecond <= 0 || tickSecond > 3 || lastTickSecond.current === tickSecond) return;
    lastTickSecond.current = tickSecond;
    playKarutaTick(tickSecond <= 1);
  }, [locked, paused, phase, speed, tickSecond]);

  const startGame = useCallback((mode: KarutaDifficulty, override?: KarutaRound[]) => {
    clearTimers();
    cancelChant();
    lastTickSecond.current = null;
    const list = override ?? buildKarutaRounds(mode);
    finishedRef.current = false;
    correctRef.current = 0;
    mistakesRef.current = [];
    setDifficulty(mode);
    setRounds(list);
    setRoundIndex(0);
    setTimeLeft(KARUTA_SPEEDS[mode]);
    setLocked(false);
    setStunned(false);
    setPaused(false);
    setSelected(null);
    setFeedback(null);
    setCombo(0);
    setMaxCombo(0);
    setCorrectCount(0);
    setScore(0);
    setMistakes([]);
    setEarned(0);
    setOpponentMood('idle');
    setCardEffect(null);
    setPhase('playing');
    playKarutaStart();
    setScene('dojo');
    window.requestAnimationFrame(() => dojoRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }));
  }, [cancelChant, clearTimers, setScene]);

  const resetToReady = useCallback(() => {
    clearTimers();
    cancelChant();
    lastTickSecond.current = null;
    finishedRef.current = false;
    correctRef.current = 0;
    mistakesRef.current = [];
    setPhase('ready');
    setPaused(false);
    setLocked(false);
    setStunned(false);
    setRounds([]);
    setRoundIndex(0);
    setSelected(null);
    setFeedback(null);
    setMistakes([]);
    setCorrectCount(0);
    setEarned(0);
    setOpponentMood('idle');
    setCardEffect(null);
    setScene('islands');
  }, [cancelChant, clearTimers, setScene]);

  const pickCard = (card: string) => {
    if (locked || paused || !round) return;
    if (card === round.answer) resolveRound('correct', card);
    else resolveRound('wrong', card);
  };

  const cardState = (card: string, index: number) => {
    const states: string[] = [];
    if (feedback && card === round?.answer) states.push('is-answer');
    if (feedback && selected === card && card !== round?.answer) states.push('is-wrong');
    if (cardEffect?.index === index) states.push(`is-${cardEffect.type}`);
    return states.join(' ');
  };

  const accuracy = rounds.length ? Math.round((correctCount / rounds.length) * 100) : 0;
  const rating = accuracy === 100 ? '完勝！歌牌之神' : accuracy >= 80 ? '優秀的鍛造師' : accuracy >= 60 ? '合格的道場弟子' : '再回道場練一拍';
  const timerPercent = speed > 0 ? Math.max(0, Math.min(100, (timeLeft / speed) * 100)) : 0;

  // 手機直向：規則收合為「玩法說明」，把可視高度留給難度選擇與開始按鈕。
  const rulesList = <ul className="karuta-rules">
    <li><b><GameIcon name="face" size={13} /> 情境出題</b>：每局隨機抽 10 組日本生活情境；先看大字中文目標，再讀日文填空。</li>
    <li><b><GameIcon name="ticket" size={13} /> 六張花札</b>：牌桌只有 1 張正解，其餘 5 張是五段音便、動詞分類等容易混淆的錯誤變形。</li>
    <li><b><GameIcon name="clock" size={13} /> 對手搶牌</b>：小狸貓 10 秒、狐狸巫女 7 秒；修行模式沒有倒數，可以慢慢看。</li>
    <li><b><GameIcon name="flame" size={13} /> 連擊回饋</b>：連續搶對會升調拍卡音，戰後自動覆盤失誤動詞。</li>
    <li><b><GameIcon name="coin" size={13} /> 金幣獎勵</b>：每搶對 1 張 +10 金幣；10 題全對再 +50 金幣，直接存入存檔。</li>
  </ul>;

  return <section ref={dojoRef} id="karuta-dojo" className={`karuta-dojo phase-${phase} ${compact ? 'is-compact' : ''}`.trim()} aria-label="和風歌牌道場">
    <div className="karuta-bg" aria-hidden="true" />
    <header className="karuta-topbar">
      <div className={`karuta-opponent mood-${opponentMood}`}>
        <img className="pixel-art" src={opponent.image} alt={opponent.name} />
        <div>
          <strong>{opponent.name}</strong>
          <span>{opponent.title} · {opponent.speed > 0 ? `${opponent.speed}s 搶牌` : '無時間限制'}</span>
        </div>
      </div>
      {phase === 'playing' && speed > 0 && <div className="karuta-timer" aria-label={`剩餘 ${timeLeft.toFixed(1)} 秒`}>
        <div className="karuta-timer-track"><i style={{ width: `${timerPercent}%` }} /></div>
        <span>{timeLeft.toFixed(1)}s</span>
      </div>}
      {phase === 'playing' && speed <= 0 && <div className="karuta-timer-practice"><GameIcon name="leaf" size={13} /> 無時間限制 · 慢慢看</div>}
      <div className="karuta-controls">
        <button type="button" className={bgmOn ? 'is-on' : ''} onClick={toggleBgm} aria-pressed={bgmOn}>
          <><GameIcon name="music" size={12} /> BGM {bgmOn ? '開' : '關'}</>
        </button>
        <button type="button" className={sfxOn ? 'is-on' : ''} onClick={toggleSfx} aria-pressed={sfxOn}>
          <><GameIcon name={sfxOn ? 'sound' : 'mute'} size={12} /> 音效 {sfxOn ? '開' : '關'}</>
        </button>
        {phase === 'playing' && <button type="button" className="karuta-pause-button" onClick={() => setPaused((value) => !value)}>
          {paused ? '▶ 繼續' : '⏸ 暫停'}
        </button>}
      </div>
    </header>

    {phase === 'ready' && <div className="karuta-ready">
      <div className="karuta-scroll">
        <span className="karuta-scroll-roller top" aria-hidden="true" />
        <span className="karuta-scroll-roller bottom" aria-hidden="true" />
        <p className="karuta-eyebrow">VERB FORGING DOJO · 動詞鍛造島 第三道場</p>
        <h2 className="inline-flex items-center gap-2"><GameIcon name="ticket" size={20} />和風歌牌道場</h2>
        <p className="karuta-lead">看大字中文目標與日文填空 → 在對手搶走前拍下正確花札 → 連擊賺金幣！</p>
        {compact
          ? <details className="karuta-rules-accordion">
            <summary className="inline-flex items-center gap-1"><GameIcon name="question" size={13} />玩法說明</summary>
            {rulesList}
          </details>
          : rulesList}
        <div className="karuta-difficulty-grid" role="radiogroup" aria-label="選擇對戰難度">
          {(Object.keys(OPPONENTS) as KarutaDifficulty[]).map((mode) => {
            const option = OPPONENTS[mode];
            return <button
              type="button"
              role="radio"
              aria-checked={difficulty === mode}
              key={mode}
              className={`karuta-difficulty ${difficulty === mode ? 'is-selected' : ''}`}
              onClick={() => setDifficulty(mode)}
            >
              <img className="pixel-art" src={option.image} alt="" aria-hidden="true" />
              <span className="karuta-difficulty-copy">
                <strong>{DIFFICULTY_INFO[mode].label} · {option.name}</strong>
                <small>{option.tagline}</small>
                <em>{DIFFICULTY_INFO[mode].speedLabel} · {DIFFICULTY_INFO[mode].formsHint}</em>
              </span>
            </button>;
          })}
        </div>
        <button type="button" className="karuta-start" onClick={() => startGame(difficulty)}><GameIcon name="ticket" size={14} /> 開始對決</button>
        <p className="karuta-ready-foot">BGM 於按下開始後循環播放；右上角可獨立開關 BGM 與合成音效。</p>
      </div>
    </div>}

    {phase === 'playing' && round && <div className={`karuta-play ${stunned ? 'is-stunned' : ''}`}>
      <div className="karuta-theater">
        <img className="karuta-master pixel-art" src="/images/karuta/master.png" alt="道場師傅小管家" />
        <div className="karuta-theater-copy">
          <p className="karuta-scenario"><GameIcon name="face" size={13} /> {verbScenarioText(locale, round.entry.dictionary, round.entry.scenarioZh)}</p>
          <p className="karuta-target">{verbTargetText(locale, round, verbMeaningText(locale, round.entry.dictionary, round.entry.meaningZh))}</p>
          <div style={{ display: "flex", alignItems: "center", gap: 6, minWidth: 0 }}>
            <p className="karuta-sentence font-jp" lang="ja" style={{ flex: "1 1 auto", minWidth: 0 }}>{chantText}</p>
            <button
              type="button"
              onClick={() => speakChant(chantText)}
              aria-label="重新朗讀日文詠唱詞"
              title="重新朗讀日文詠唱詞"
              style={{
                flex: "none",
                width: 32,
                height: 32,
                display: "grid",
                placeItems: "center",
                borderRadius: "50%",
                border: "1px solid #c9b18a",
                background: "rgba(255,255,255,.72)",
                color: "#5c3a2a",
                fontSize: ".9rem",
                lineHeight: 1,
              }}
            ><GameIcon name="sound" size={15} /></button>
          </div>
          <p className="karuta-origin">{t('原形：')}<span className="font-jp" lang="ja">{round.entry.dictionary}（{round.entry.reading}）</span>・{verbMeaningText(locale, round.entry.dictionary, round.entry.meaningZh)}</p>
        </div>
        <div className="karuta-dictionary">
          <span>動詞原形</span>
          <strong lang="ja" className="font-jp">{round.entry.dictionary}</strong>
          <small lang="ja" className="font-jp">{round.entry.reading}</small>
          <em>{round.entry.groupLabel}</em>
        </div>
      </div>

      <div className={`karuta-table ${stunned ? 'is-stunned' : ''}`}>
        <div className="karuta-table-head">
          <span>第 {roundIndex + 1} / {rounds.length} 回合 · {round.form.label}</span>
          <span className={`karuta-combo ${combo > 1 ? 'is-hot' : ''}`}><GameIcon name="flame" size={12} /> COMBO {combo}</span>
        </div>
        <div className="karuta-card-grid">
          {round.cards.map((card, index) => <KarutaCard
            key={`${round.id}-${card}`}
            label={card}
            index={index}
            state={cardState(card, index)}
            disabled={locked || paused}
            onPick={() => pickCard(card)}
          />)}
        </div>
        {paused && <div className="karuta-pause-overlay" role="status">
          <div>
            <h3>⏸ 暫停中</h3>
            <p>深呼吸，準備好再繼續搶牌。</p>
            <button type="button" onClick={() => setPaused(false)}>▶ 繼續對決</button>
          </div>
        </div>}
      </div>

      <div className={`karuta-feedback ${feedback?.outcome ?? 'is-idle'}`} aria-live="polite">
        {feedback ? <>
          <strong>{feedback.title}</strong>
          <p>{feedback.detail}</p>
          <small>{feedback.formula}</small>
        </> : <p><GameIcon name="target" size={13} /> 讀情境、看原形，在對手搶走前拍下正確花札！</p>}
      </div>
      <p className="karuta-scoreline">得分 {score} · 搶對 {correctCount} / {rounds.length} · 最大連擊 {maxCombo}</p>
    </div>}

    {phase === 'reflect' && <div className="karuta-reflect">
      <div className="karuta-result-card">
        <p className="karuta-eyebrow">RESULT · {opponent.title}</p>
        <h2>{rating}</h2>
        <p className="karuta-result-lead">{accuracy}% 搶牌成功率 · 對手：{opponent.name}</p>
        <div className="karuta-result-stats">
          <div><strong>{score}</strong><span>得分</span></div>
          <div><strong>{correctCount}/{rounds.length}</strong><span>搶對牌數</span></div>
          <div><strong>{maxCombo}</strong><span>最大連擊</span></div>
          <div><strong>+{earned}</strong><span>獲得金幣</span></div>
        </div>

        {mistakes.length > 0 ? <section className="karuta-mistakes">
          <h3 className="inline-flex items-center gap-1.5"><GameIcon name="scroll" size={15} />本局失誤動詞覆盤清單</h3>
          <p className="karuta-mistakes-hint">這些牌被對手搶走或拍錯了，記住變化公式，下一局復仇！</p>
          {mistakes.map((mistake) => <article key={mistake.round.id} className="karuta-mistake-card">
            <header>
              <strong lang="ja" className="font-jp">{mistake.round.entry.dictionary}</strong>
              <span lang="ja" className="font-jp">{mistake.round.entry.reading}</span>
              <em>{mistake.round.form.short}</em>
            </header>
            <p className="karuta-mistake-answer">正解：<b lang="ja" className="font-jp">{mistake.round.answer}</b>{mistake.chosen && mistake.chosen !== mistake.round.answer && <span>你的牌：<span lang="ja" className="font-jp">{mistake.chosen}</span></span>}</p>
            <p className="karuta-mistake-formula"><GameIcon name="bulb" size={12} /> {formatMistakeTip(mistake.round)}</p>
          </article>)}
        </section> : <div className="karuta-perfect">
          <strong className="inline-flex items-center gap-1"><GameIcon name="sparkle" size={14} />零失誤完勝！</strong>
          <p>每一張花札都精準命中，連狐狸巫女都佩服你的拍牌速度。</p>
        </div>}

        <div className="karuta-result-actions">
          {mistakes.length > 0 && <button type="button" className="karuta-revenge" onClick={() => startGame(difficulty, buildRevengeRounds(mistakes.map((mistake) => mistake.round)))}>
            <GameIcon name="sword" size={14} /> 針對這 {mistakes.length} 個失誤動詞再戰一局
          </button>}
          <button type="button" onClick={() => startGame(difficulty)}><GameIcon name="rotate" size={14} /> 再挑戰一局</button>
          <button type="button" onClick={resetToReady}><GameIcon name="scroll" size={14} /> 回道場規則</button>
        </div>
      </div>
    </div>}

    <OrientationHint className="karuta-orientation-hint" />
  </section>;
}

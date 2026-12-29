'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useMobileViewport } from '../../../hooks/useMobileViewport';
import { usePortraitViewport } from '../../../hooks/usePortraitViewport';
import {
  DOJO_MODE_LABELS,
  buildDojoQuestion,
  type DojoMode,
  type DojoQuestion,
} from './dojoQuestions';
import VerbDojoScene, { type DojoShot } from './VerbDojoScene';
import { useI18n, verbFormLabel, verbMeaningText } from '../../../i18n';
import { vocabMeaning } from '../../../i18n/sourceMeanings';

interface Feedback {
  kind: 'correct' | 'miss';
  text: string;
}

const HIT_IMPACT_MS = 600;
const SHOT_SETTLE_MS = 1450;
const MISS_TIP_MS = 1000;
const MISS_SETTLE_MS = 1600;


/** English version of the dojo tip; keeps the Japanese form name in place. */
function englishDojoTip(question: DojoQuestion): string {
  const { entry, formKey, answer } = question;
  if (entry.group === 'suru') return `💡 Irregular (suru): ${entry.dictionary} → ${answer}`;
  if (entry.group === 'kuru') return `💡 Irregular (kuru): ${entry.dictionary} → ${answer}`;
  if (entry.group === 'ichidan') {
    const suffix: Record<typeof formKey, string> = {
      te: 'drop る + て', ta: 'drop る + た', nai: 'drop る + ない',
      polite: 'drop る + ます', potential: 'drop る + られる', volitional: 'drop る + よう',
    };
    return `💡 Ichidan: ${suffix[formKey]}`;
  }
  const last = entry.dictionary.slice(-1);
  if (formKey === 'te') {
    if (['う', 'つ', 'る'].includes(last)) return '💡 Godan: う・つ・る → って (geminate)';
    if (['む', 'ぶ', 'ぬ'].includes(last)) return '💡 Godan: む・ぶ・ぬ → んで (nasal)';
    if (last === 'く') return '💡 Godan: く → いて (iku is the exception: 行って)';
    if (last === 'ぐ') return '💡 Godan: ぐ → いで';
    if (last === 'す') return '💡 Godan: す → して';
  }
  if (formKey === 'ta') {
    if (['う', 'つ', 'る'].includes(last)) return '💡 Godan: う・つ・る → った (geminate)';
    if (['む', 'ぶ', 'ぬ'].includes(last)) return '💡 Godan: む・ぶ・ぬ → んだ (nasal)';
    if (last === 'く') return '💡 Godan: く → いた (iku is the exception: 行った)';
    if (last === 'ぐ') return '💡 Godan: ぐ → いだ';
    if (last === 'す') return '💡 Godan: す → した';
  }
  if (formKey === 'nai') return last === 'う' ? '💡 Godan: う → わ + ない' : '💡 Godan: う-row → あ-row + ない';
  if (formKey === 'polite') return '💡 Godan: う-row → い-row + ます';
  if (formKey === 'potential') return '💡 Godan: う-row → え-row + る';
  return '💡 Godan: う-row → お-row + う';
}

export default function VerbDojoTargetGame({
  onEarnCoins,
  onGoKaruta,
}: {
  onEarnCoins: (amount: number) => void;
  onGoKaruta: () => void;
}) {
  const { locale, t } = useI18n();
  const mobile = useMobileViewport();
  const portrait = usePortraitViewport();
  const compact = mobile && portrait;
  const [mode, setMode] = useState<DojoMode>('sound');
  const [question, setQuestion] = useState<DojoQuestion>(() => buildDojoQuestion('sound'));
  const [hp, setHp] = useState(100);
  const [combo, setCombo] = useState(0);
  const [fireMode, setFireMode] = useState(false);
  const [cleared, setCleared] = useState(false);
  const [locked, setLocked] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [shot, setShot] = useState<DojoShot | null>(null);
  const [impactKey, setImpactKey] = useState(0);

  const timers = useRef<number[]>([]);
  const lockedRef = useRef(false);
  const clearedRef = useRef(false);
  const rewardedRef = useRef(false);
  const shotIdRef = useRef(1);

  const clearTimers = useCallback(() => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current = [];
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const schedule = useCallback((callback: () => void, delay: number) => {
    const timer = window.setTimeout(() => {
      timers.current = timers.current.filter((entry) => entry !== timer);
      callback();
    }, delay);
    timers.current.push(timer);
  }, []);

  const resetRun = useCallback((nextMode: DojoMode) => {
    clearTimers();
    lockedRef.current = false;
    clearedRef.current = false;
    rewardedRef.current = false;
    setMode(nextMode);
    setQuestion(buildDojoQuestion(nextMode));
    setHp(100);
    setCombo(0);
    setFireMode(false);
    setCleared(false);
    setLocked(false);
    setSelected(null);
    setFeedback(null);
    setShot(null);
  }, [clearTimers]);

  const answer = useCallback((option: string) => {
    if (lockedRef.current || clearedRef.current) return;
    lockedRef.current = true;
    setLocked(true);
    setSelected(option);

    const correct = option === question.correctSuffix;
    const shotId = shotIdRef.current++;

    if (correct) {
      const damage = fireMode ? 25 : 15;
      const nextHp = Math.max(0, hp - damage);
      const nextCombo = combo + 1;
      const entersFire = nextCombo >= 3;
      setFeedback({
        kind: 'correct',
        text: entersFire
          ? t('💥 命中！連續 {combo} 題，紙飛機進入火焰狀態！ -{damage} HP', { combo: nextCombo, damage })
          : t('💥 命中！ -{damage} HP', { damage }),
      });
      setShot({ id: shotId, kind: 'hit', fire: fireMode, start: performance.now() });

      schedule(() => {
        setHp(nextHp);
        setImpactKey((key) => key + 1);
        setCombo(nextCombo);
        setFireMode(entersFire);
      }, HIT_IMPACT_MS);

      schedule(() => {
        if (nextHp <= 0) {
          clearedRef.current = true;
          setCleared(true);
          setShot(null);
          if (!rewardedRef.current) {
            rewardedRef.current = true;
            onEarnCoins(15);
          }
          return;
        }
        setQuestion(buildDojoQuestion(mode, question.entry.dictionary));
        setShot(null);
        setSelected(null);
        setFeedback(null);
        lockedRef.current = false;
        setLocked(false);
      }, SHOT_SETTLE_MS);
      return;
    }

    setCombo(0);
    setFireMode(false);
    setFeedback(null);
    setShot({ id: shotId, kind: 'miss', fire: false, start: performance.now() });

    schedule(() => {
      setFeedback({
        kind: 'miss',
        text: locale === 'en'
          ? `${englishDojoTip(question)}　Correct: ${question.answer}`
          : `${question.tip}　正確：${question.answer}`,
      });
    }, MISS_TIP_MS);

    schedule(() => {
      setShot(null);
      setSelected(null);
      lockedRef.current = false;
      setLocked(false);
    }, MISS_SETTLE_MS);
  }, [combo, fireMode, hp, mode, onEarnCoins, question, schedule]);

  const hudQuestion = {
    dictionary: question.entry.dictionary,
    reading: question.entry.reading,
    meaning: verbMeaningText(locale, question.entry.dictionary, vocabMeaning(locale, question.entry.dictionary, question.entry.meaningZh).split(/[、，;]/)[0]),
    formLabel: verbFormLabel(locale, question.formLabel),
  };
  const hpPercent = Math.max(0, Math.min(100, hp));

  return <section className={`verb-dojo-section ${compact ? 'is-compact' : ''}`.trim()} aria-label={t("3D 和風紙飛機動詞靶場")}>
    <header className="verb-dojo-head">
      <div>
        <p className="verb-dojo-eyebrow">WARM WASHI DOJO · 3D TARGET RANGE</p>
        <h2>{t("3D 和風紙飛機動詞靶場")}</h2>
        {compact
          ? <details className="verb-dojo-rules-accordion">
            <summary>{t("❓ 玩法說明")}</summary>
            <p className="verb-dojo-lead">{t("選出正確的變化字尾，讓摺紙飛機命中道場木偶。連續答對 3 題會點燃火焰紙飛機，傷害提升至 -25 HP。")}</p>
          </details>
          : <p className="verb-dojo-lead">{t("選出正確的變化字尾，讓摺紙飛機命中道場木偶。連續答對 3 題會點燃火焰紙飛機，傷害提升至 -25 HP。")}</p>}
      </div>
      <div className="verb-dojo-stats" aria-label={t("目前戰況")}>
        <span className="verb-dojo-hp-chip">HP {hp} / 100</span>
        <span className={`verb-dojo-combo ${fireMode ? 'is-fire' : ''}`}>🔥 COMBO {combo}</span>
      </div>
    </header>

    <div className="verb-dojo-mode-row" role="tablist" aria-label={t("練習模式")}>
      {(Object.keys(DOJO_MODE_LABELS) as DojoMode[]).map((key) => <button
        key={key}
        type="button"
        role="tab"
        aria-selected={mode === key}
        className={`verb-dojo-mode ${mode === key ? 'active' : ''}`}
        onClick={() => resetRun(key)}
      >
        {t(DOJO_MODE_LABELS[key])}
      </button>)}
      <button type="button" className="verb-dojo-reset" onClick={() => resetRun(mode)}>↻ {t("重新開始")}</button>
    </div>

    <div className="verb-dojo-stage">
      <VerbDojoScene
        mobile={mobile}
        shot={shot}
        impactKey={impactKey}
        hp={hp}
        fireMode={fireMode}
        question={hudQuestion}
      />
      <div className="dojo-2d-hud" aria-hidden="true">
        <div className="dojo-2d-hp-block">
          <p className="dojo-2d-hp-head"><span>HP</span><strong>{hp} / 100</strong></p>
          <div className="dojo-2d-hp-track"><i style={{ width: `${hpPercent}%` }} /></div>
        </div>
        <span className={`dojo-2d-combo ${fireMode ? 'is-fire' : ''}`}>🔥 COMBO {combo}</span>
        <span className="dojo-2d-question">【<span lang="ja">{hudQuestion.dictionary} → </span>{hudQuestion.formLabel}】<span lang="ja">{hudQuestion.reading}</span>・{hudQuestion.meaning}</span>
      </div>
      {cleared && <div className="verb-dojo-clear" role="dialog" aria-modal="true" aria-label={t("道場通關獎勵")}>
        <div className="verb-dojo-clear-card"><button type="button" className="verb-dojo-clear-close" aria-label={t("關閉")} onClick={() => setCleared(false)}>✕</button>
          <p className="verb-dojo-clear-kicker">{t("道場突破")}</p>
          <h3>{t("木偶靶 HP 歸零！")}</h3>
          <p>{t("通關獎勵")} <b>{t("+15 金幣")}</b> {t("已存入現有存檔。")}</p>
          <div className="verb-dojo-clear-actions">
            <button type="button" className="verb-dojo-karuta-link" onClick={onGoKaruta}>{t("前往【和風歌牌道場】實戰 →")}</button>
            <button type="button" className="verb-dojo-clear-retry" onClick={() => resetRun(mode)}>{t("再練一次")}</button>
          </div>
        </div>
      </div>}
    </div>

    <div className="verb-dojo-options" role="group" aria-label={t("變化字尾選項")}>
      {question.options.map((option) => {
        const state = selected === option
          ? option === question.correctSuffix ? 'is-correct' : 'is-wrong'
          : '';
        return <button
          key={option}
          type="button"
          className={`verb-dojo-option ${state}`}
          lang="ja"
          disabled={locked || cleared}
          onClick={() => answer(option)}
        >
          {option}
        </button>;
      })}
    </div>

    <div className={`verb-dojo-feedback ${feedback?.kind ?? 'idle'}`} role="status" aria-live="polite">
      {feedback?.text ?? (locked ? t('紙飛機出發中…') : t('選擇正確字尾，讓紙飛機命中木偶靶！'))}
    </div>
  </section>;
}

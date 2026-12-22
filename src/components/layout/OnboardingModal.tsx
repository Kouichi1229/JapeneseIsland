'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import brandIcon from '../../app/icon.png';
import { islands } from '../../data/islands';
import { recommendPath } from '../../features/onboarding/recommendPath';
import type {
  OnboardingAnswers,
  OnboardingDailyMinutes,
  OnboardingGoal,
  OnboardingLevel,
} from '../../features/onboarding/types';
import { GameIcon, type GameIconName } from '../ui/GameIcons';
import { useI18n } from '../../i18n';
import { localizeIsland } from '../../i18n/localize';

type OnboardingMode = 'plan' | 'tour';

type OnboardingChip = { icon: GameIconName; label: string };

type OnboardingStep = {
  icon: GameIconName;
  kicker: string;
  title: string;
  body: string;
  chips: OnboardingChip[];
  stamp: string;
};

type Choice<T extends string | number> = {
  value: T;
  icon: GameIconName;
  label: string;
  hint: string;
};

const TOUR_STEPS: OnboardingStep[] = [
  {
    icon: 'island',
    kicker: 'STEP 1 · 語意群島',
    title: '打破等級的語意群島',
    body: '點擊任一座島進入學習，從 N5 到 N1 同島比較。答題與每日漂流瓶都能賺取金幣，金幣就是你在群島旅行的盤纏。',
    chips: [{ icon: 'target', label: '點島即進入' }, { icon: 'list', label: 'N5→N1 縱向貫通' }, { icon: 'coin', label: '答題 / 漂流瓶賺金幣' }],
    stamp: '出發',
  },
  {
    icon: 'hiker',
    kicker: 'STEP 2 · 登島觀光',
    title: '登島觀光與自由操作',
    body: '點擊「登島觀光漫遊」進入單島箱庭世界：點擊地面自動行走，也能用 WASD／方向鍵或手機搖桿移動（手機橫放視野更寬闊）。靠近景點光圈即可拍照打卡。',
    chips: [{ icon: 'target', label: '點擊地面自動走' }, { icon: 'list', label: 'WASD／方向鍵' }, { icon: 'phone', label: '手機橫放更寬闊' }],
    stamp: '漫遊',
  },
  {
    icon: 'shop',
    kicker: 'STEP 3 · 縣市特產',
    title: '縣市特產店與換裝',
    body: '走進各島「特產店」，用金幣購買當地限定服裝（即時穿在 3D 小人身上）與日本名產圖鑑，收集屬於你的旅行紀念。',
    chips: [{ icon: 'yukata', label: '限定服裝' }, { icon: 'book', label: '名產圖鑑' }, { icon: 'sparkle', label: '購買即換裝' }],
    stamp: '血拼',
  },
  {
    icon: 'flower',
    kicker: 'STEP 4 · 隱藏秘境',
    title: '開啟隱藏秘境航道',
    body: '只要答對 5 題、打卡 3 個景點或購買 1 件特產，即可透過「港口傳送門」解鎖前往四季彩・網美運河島，在春夏秋冬同一條河川上散步、放煙火與拍照！',
    chips: [{ icon: 'check', label: '5 題 / 3 打卡 / 1 特產' }, { icon: 'bolt', label: '港口傳送門' }, { icon: 'firework', label: '四季彩運河島' }],
    stamp: '秘境',
  },
];

const GOAL_OPTIONS: Choice<OnboardingGoal>[] = [
  { value: 'jlpt', icon: 'graduation', label: '準備 JLPT', hint: '依檢定等級安排文法與測驗' },
  { value: 'travel', icon: 'map', label: '去日本旅行', hint: '先學會把單字串成實用句子' },
  { value: 'media', icon: 'music', label: '動漫・日劇・J-POP', hint: '從歌詞與對白培養語感' },
  { value: 'casual', icon: 'sprout', label: '輕鬆學', hint: '沒有明確目標，先維持每天接觸' },
  { value: 'review', icon: 'rotate', label: '複習與補強', hint: '把容易混淆的語感重新整理' },
];

const LEVEL_OPTIONS: Choice<OnboardingLevel>[] = [
  { value: 'kana-weak', icon: 'pencil', label: '五十音還不熟', hint: '先從假名與發音打底' },
  { value: 'kana-ok', icon: 'check', label: '五十音 OK', hint: '想開始學會組句與助詞' },
  { value: 'n4', icon: 'book', label: '已有 N5～N4 基礎', hint: '想練動詞活用與句型' },
  { value: 'n3plus', icon: 'medal', label: '已到 N3 以上', hint: '想補強語感與 N1 表達' },
];

const MINUTES_OPTIONS: Choice<OnboardingDailyMinutes>[] = [
  { value: 5, icon: 'clock', label: '每天 5 分鐘', hint: '一天一課，先養成習慣' },
  { value: 10, icon: 'clock', label: '每天 10 分鐘', hint: '一天一課，穩定累積' },
  { value: 20, icon: 'bolt', label: '每天 20 分鐘', hint: '一島一課，推進速度更快' },
];

const PLAN_STEPS = [
  { kicker: 'STEP 1 · 來意', title: '你為什麼想學日語？', body: '選一個最接近現在的你，我們會依目標挑選起步島。' },
  { kicker: 'STEP 2 · 程度', title: '目前的日語程度到哪裡？', body: '不用精準，選一個大概的程度就好。' },
  { kicker: 'STEP 3 · 每日時間', title: '每天願意花多少時間？', body: '只影響建議節奏，不會改變推薦路線。' },
];



type Props = {
  open: boolean;
  mode?: OnboardingMode;
  onClose: () => void;
  onComplete?: (answers: OnboardingAnswers) => void;
};

export default function OnboardingModal({ open, mode = 'plan', onClose, onComplete }: Props) {
  const { t, locale } = useI18n();
  const [tourStep, setTourStep] = useState(0);
  const [planStep, setPlanStep] = useState(0);
  const [phase, setPhase] = useState<'questions' | 'result'>('questions');
  const [answers, setAnswers] = useState<Partial<OnboardingAnswers>>({});

  useEffect(() => {
    if (!open) return;
    setTourStep(0);
    setPlanStep(0);
    setPhase('questions');
    setAnswers({});
  }, [open, mode]);

  const goTourNext = useCallback(() => setTourStep((value) => Math.min(TOUR_STEPS.length - 1, value + 1)), []);
  const goTourPrev = useCallback(() => setTourStep((value) => Math.max(0, value - 1)), []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      else if (mode === 'tour' && event.key === 'ArrowRight') goTourNext();
      else if (mode === 'tour' && event.key === 'ArrowLeft') goTourPrev();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goTourNext, goTourPrev, mode, onClose, open]);

  const completeAnswers = useMemo<OnboardingAnswers | null>(() => {
    if (answers.goal === undefined || answers.level === undefined || answers.dailyMinutes === undefined) return null;
    return { goal: answers.goal, level: answers.level, dailyMinutes: answers.dailyMinutes };
  }, [answers]);

  const result = useMemo(
    () => (phase === 'result' && completeAnswers ? recommendPath(completeAnswers, locale) : null),
    [completeAnswers, locale, phase],
  );

  if (!open) return null;

  const isTour = mode === 'tour';
  const totalSteps = isTour ? TOUR_STEPS.length : PLAN_STEPS.length;
  const currentTour = TOUR_STEPS[tourStep];
  const currentPlan = PLAN_STEPS[planStep];
  const canAdvance = planStep === 0
    ? answers.goal !== undefined
    : planStep === 1
      ? answers.level !== undefined
      : answers.dailyMinutes !== undefined;

  const goPlanNext = () => {
    if (!canAdvance) return;
    if (planStep === PLAN_STEPS.length - 1) setPhase('result');
    else setPlanStep((value) => value + 1);
  };

  const goPlanPrev = () => {
    if (phase === 'result') {
      setPhase('questions');
      setPlanStep(PLAN_STEPS.length - 1);
      return;
    }
    setPlanStep((value) => Math.max(0, value - 1));
  };

  const startJourney = () => {
    if (!completeAnswers) return;
    onComplete?.(completeAnswers);
  };

  return <div className="onboarding-backdrop" role="presentation" onClick={onClose}>
    <section
      className="onboarding-card"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
      onClick={(event) => event.stopPropagation()}
    >
      <span className="onboarding-tape" aria-hidden="true" />
      <button className="onboarding-skip inline-flex items-center gap-1" type="button" onClick={onClose}>{t('跳過')} <GameIcon name="close" size={12} /></button>

      <header className="onboarding-head">
        <span className="onboarding-brand">
          <Image src={brandIcon} alt="太陽島ポカポカ品牌徽章" className="onboarding-brand-logo" />
          <span className="onboarding-brand-copy">
            <strong>太陽島ポカポカ</strong>
            <small lang="ja">ポカポカ太陽島</small>
            <small>{t('site.brandTagline')}</small>
          </span>
        </span>
        <span className="onboarding-step-count whitespace-nowrap shrink-0">
          {isTour ? t('第 {current} / {total} 步', { current: tourStep + 1, total: totalSteps }) : phase === 'result' ? t('推薦結果') : t('第 {current} / {total} 步', { current: planStep + 1, total: totalSteps })}
        </span>
      </header>

      {isTour
        ? <TourBody step={currentTour} stepIndex={tourStep} total={totalSteps} onJump={setTourStep} />
        : phase === 'result' && result
          ? <ResultBody result={result} />
          : <PlanBody
            step={planStep}
            current={currentPlan}
            total={totalSteps}
            answers={answers}
            onGoal={(goal) => setAnswers((value) => ({ ...value, goal }))}
            onLevel={(level) => setAnswers((value) => ({ ...value, level }))}
            onMinutes={(dailyMinutes) => setAnswers((value) => ({ ...value, dailyMinutes }))}
            onJump={setPlanStep}
          />}

      {isTour ? <div className="onboarding-actions">
        <button type="button" className="onboarding-ghost inline-flex items-center gap-1" onClick={goTourPrev} disabled={tourStep === 0}><GameIcon name="arrowLeft" size={13} />{t('上一步')}</button>
        <button type="button" className="onboarding-primary" onClick={tourStep === TOUR_STEPS.length - 1 ? onClose : goTourNext}>
          {tourStep === TOUR_STEPS.length - 1 ? <><GameIcon name="sparkle" size={14} /> {t('開始探索群島')}</> : <>{t('下一步')} <GameIcon name="arrowRight" size={13} /></>}
        </button>
      </div> : <div className="onboarding-actions">
        <button type="button" className="onboarding-ghost inline-flex items-center gap-1" onClick={goPlanPrev} disabled={planStep === 0 && phase === 'questions'}><GameIcon name="arrowLeft" size={13} />{t('上一步')}</button>
        {phase === 'result'
          ? <button type="button" className="onboarding-primary" onClick={startJourney} disabled={!completeAnswers}><GameIcon name="island" size={14} /> {t('出發')}</button>
          : <button type="button" className="onboarding-primary" onClick={goPlanNext} disabled={!canAdvance}>{planStep === PLAN_STEPS.length - 1 ? <><GameIcon name="sparkle" size={14} /> {t('看我的推薦')}</> : <>{t('下一步')} <GameIcon name="arrowRight" size={13} /></>}</button>}
      </div>}
    </section>
  </div>;
}

function TourBody({ step, stepIndex, total, onJump }: { step: OnboardingStep; stepIndex: number; total: number; onJump: (index: number) => void }) {
  const { t } = useI18n();
  return <>
    <div className="onboarding-illustration" aria-hidden="true">
      <span className="onboarding-illustration-icon"><GameIcon name={step.icon} size={54} /></span>
      <span className="onboarding-stamp">{t(step.stamp)}</span>
    </div>
    <p className="onboarding-kicker">{t(step.kicker)}</p>
    <h2 id="onboarding-title">{t(step.title)}</h2>
    <p className="onboarding-body">{t(step.body)}</p>
    <ul className="onboarding-chips">
      {step.chips.map((chip) => <li key={chip.label} className="inline-flex items-center gap-1"><GameIcon name={chip.icon} size={12} />{t(chip.label)}</li>)}
    </ul>
    <div className="onboarding-dots" role="tablist" aria-label={t('導覽步驟')}>
      {TOUR_STEPS.map((item, index) => <button
        key={item.kicker}
        type="button"
        role="tab"
        aria-selected={index === stepIndex}
        aria-label={t(item.title)}
        className={`onboarding-dot ${index === stepIndex ? 'active' : ''}`}
        onClick={() => onJump(index)}
      />)}
    </div>
    <span className="sr-only">{t('共 {count} 步', { count: total })}</span>
  </>;
}

function PlanBody({
  step,
  current,
  total,
  answers,
  onGoal,
  onLevel,
  onMinutes,
  onJump,
}: {
  step: number;
  current: (typeof PLAN_STEPS)[number];
  total: number;
  answers: Partial<OnboardingAnswers>;
  onGoal: (goal: OnboardingGoal) => void;
  onLevel: (level: OnboardingLevel) => void;
  onMinutes: (minutes: OnboardingDailyMinutes) => void;
  onJump: (index: number) => void;
}) {
  const { t } = useI18n();
  const choices = step === 0 ? GOAL_OPTIONS : step === 1 ? LEVEL_OPTIONS : MINUTES_OPTIONS;
  const selected = step === 0 ? answers.goal : step === 1 ? answers.level : answers.dailyMinutes;

  const choose = (value: string | number) => {
    if (step === 0) onGoal(value as OnboardingGoal);
    else if (step === 1) onLevel(value as OnboardingLevel);
    else onMinutes(value as OnboardingDailyMinutes);
  };

  return <>
    <div className="onboarding-plan-head">
      <span className="onboarding-plan-icon" aria-hidden="true"><GameIcon name={step === 0 ? 'compass' : step === 1 ? 'chart' : 'clock'} size={30} /></span>
      <div>
        <p className="onboarding-kicker">{t(current.kicker)}</p>
        <h2 id="onboarding-title">{t(current.title)}</h2>
      </div>
    </div>
    <p className="onboarding-body">{t(current.body)}</p>
    <div className="onboarding-choice-grid" role="group" aria-label={t(current.title)}>
      {choices.map((choice) => <button
        key={choice.value}
        type="button"
        className={`onboarding-choice ${selected === choice.value ? 'is-selected' : ''}`}
        aria-pressed={selected === choice.value}
        onClick={() => choose(choice.value)}
      >
        <span className="onboarding-choice-icon" aria-hidden="true"><GameIcon name={choice.icon} size={20} /></span>
        <span className="onboarding-choice-copy"><strong>{t(choice.label)}</strong><small>{t(choice.hint)}</small></span>
        {selected === choice.value && <span className="onboarding-choice-check" aria-hidden="true"><GameIcon name="check" size={14} /></span>}
      </button>)}
    </div>
    <div className="onboarding-dots" role="tablist" aria-label={t('規劃步驟')}>
      {PLAN_STEPS.map((item, index) => <button
        key={item.kicker}
        type="button"
        role="tab"
        aria-selected={index === step}
        aria-label={t(item.title)}
        className={`onboarding-dot ${index === step ? 'active' : ''}`}
        disabled={index > step}
        onClick={() => onJump(index)}
      />)}
    </div>
    <span className="sr-only">{t('共 {count} 步', { count: total })}</span>
  </>;
}

function ResultBody({ result }: { result: ReturnType<typeof recommendPath> }) {
  const { t, locale } = useI18n();
  const localized = new Map(islands.map((island) => [island.id, localizeIsland(island, locale)]));
  const start = localized.get(result.startIslandId);
  const karaokeReveal = result.startIslandId === 'karaoke-island';

  return <>
    <div className="onboarding-result-head">
      <span className="onboarding-result-badge">{t('推薦路線')}</span>
      <h2 id="onboarding-title">{t('從這裡開始，最剛好')}</h2>
    </div>

    <div className="onboarding-start-card">
      <span className="onboarding-start-kicker"><GameIcon name="flag" size={13} /> {t('起步島')}</span>
      <strong>{start?.name ?? result.startIslandId}</strong>
      <small>{start?.subtitle}</small>
      {karaokeReveal && <p className="onboarding-secret-reveal"><GameIcon name="sparkle" size={13} /> {t('秘境航道已為你揭曉：歌姬・歌王島預設開放，可以直接出發。')}</p>}
    </div>

    <p className="onboarding-route-title"><GameIcon name="map" size={13} /> {t('三島路線（由易到難）')}</p>
    <ol className="onboarding-route-list">
      {result.routeIslandIds.map((islandId, index) => {
        const island = localized.get(islandId);
        return <li key={islandId}>
          <span className="onboarding-route-index">{index + 1}</span>
          <span className="onboarding-route-copy"><strong>{island?.name ?? islandId}</strong><small>{island?.subtitle}</small></span>
        </li>;
      })}
    </ol>

    <p className="onboarding-reason"><GameIcon name="bulb" size={14} /> {result.reasonText}</p>
  </>;
}

'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import brandIcon from '../../app/icon.png';
import { GameIcon, type GameIconName } from '../ui/GameIcons';

type OnboardingChip = { icon: GameIconName; label: string };

type OnboardingStep = {
  icon: GameIconName;
  kicker: string;
  title: string;
  body: string;
  chips: OnboardingChip[];
  stamp: string;
};

const STEPS: OnboardingStep[] = [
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

export default function OnboardingModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (open) setStep(0);
  }, [open]);

  const goNext = useCallback(() => setStep((value) => Math.min(STEPS.length - 1, value + 1)), []);
  const goPrev = useCallback(() => setStep((value) => Math.max(0, value - 1)), []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      else if (event.key === 'ArrowRight') goNext();
      else if (event.key === 'ArrowLeft') goPrev();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev, onClose, open]);

  if (!open) return null;

  const current = STEPS[step];
  const last = step === STEPS.length - 1;

  return <div className="onboarding-backdrop" role="presentation" onClick={onClose}>
    <section
      className="onboarding-card"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
      onClick={(event) => event.stopPropagation()}
    >
      <span className="onboarding-tape" aria-hidden="true" />
      <button className="onboarding-skip inline-flex items-center gap-1" type="button" onClick={onClose}>跳過導覽 <GameIcon name="close" size={12} /></button>

      <header className="onboarding-head">
        <span className="onboarding-brand">
          <Image src={brandIcon} alt="太陽島ポカポカ品牌徽章" className="onboarding-brand-logo" />
          <span className="onboarding-brand-copy">
            <strong>太陽島ポカポカ</strong>
            <small lang="ja">ポカポカ太陽島</small>
            <small>陪你日語旅行成長</small>
          </span>
        </span>
        <span className="onboarding-step-count whitespace-nowrap shrink-0">第 {step + 1} / {STEPS.length} 步</span>
      </header>

      <div className="onboarding-illustration" aria-hidden="true">
        <span className="onboarding-illustration-icon"><GameIcon name={current.icon} size={54} /></span>
        <span className="onboarding-stamp">{current.stamp}</span>
      </div>

      <p className="onboarding-kicker">{current.kicker}</p>
      <h2 id="onboarding-title">{current.title}</h2>
      <p className="onboarding-body">{current.body}</p>

      <ul className="onboarding-chips">
        {current.chips.map((chip) => <li key={chip.label} className="inline-flex items-center gap-1"><GameIcon name={chip.icon} size={12} />{chip.label}</li>)}
      </ul>

      <div className="onboarding-dots" role="tablist" aria-label="導覽步驟">
        {STEPS.map((item, index) => (
          <button
            key={item.kicker}
            type="button"
            role="tab"
            aria-selected={index === step}
            aria-label={item.title}
            className={`onboarding-dot ${index === step ? 'active' : ''}`}
            onClick={() => setStep(index)}
          />
        ))}
      </div>

      <div className="onboarding-actions">
        <button type="button" className="onboarding-ghost inline-flex items-center gap-1" onClick={goPrev} disabled={step === 0}><GameIcon name="arrowLeft" size={13} />上一步</button>
        <button type="button" className="onboarding-primary" onClick={last ? onClose : goNext}>
          {last ? <><GameIcon name="sparkle" size={14} /> 開始探索群島</> : <>下一步 <GameIcon name="arrowRight" size={13} /></>}
        </button>
      </div>
    </section>
  </div>;
}

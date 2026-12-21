'use client';

import { islands } from '../../data/islands';
import type { StoredOnboardingRecommendation } from '../../features/onboarding/types';
import { GameIcon } from '../ui/GameIcons';

type Props = {
  recommendation: StoredOnboardingRecommendation | null;
  targetIslandId: string | null;
  showPlanEntry: boolean;
  onStart: () => void;
  onPlan: () => void;
};

export default function RouteCtaBar({ recommendation, targetIslandId, showPlanEntry, onStart, onPlan }: Props) {
  if (!recommendation && !showPlanEntry) return null;

  const target = targetIslandId ? islands.find((island) => island.id === targetIslandId) : null;

  if (!recommendation) {
    return <section className="route-cta-bar route-cta-plan" aria-label="規劃我的學習路線">
      <span className="route-cta-icon" aria-hidden="true"><GameIcon name="compass" size={22} /></span>
      <div className="route-cta-copy">
        <p className="route-cta-eyebrow">LEARNING ROUTE</p>
        <strong className="route-cta-title">規劃我的學習路線</strong>
        <small className="route-cta-detail">回答三個問題，取得你的起步島與三島路線。</small>
      </div>
      <button type="button" className="route-cta-button" onClick={onPlan}>
        <GameIcon name="sparkle" size={14} /> 規劃路線
      </button>
    </section>;
  }

  return <section className="route-cta-bar" aria-label="開始今天的練習">
    <span className="route-cta-icon" aria-hidden="true"><GameIcon name="footprints" size={22} /></span>
    <div className="route-cta-copy">
      <p className="route-cta-eyebrow">TODAY&apos;S PRACTICE</p>
      <strong className="route-cta-title">
        開始今天的練習
        {target && <span className="route-cta-inline-target"> · {target.name}</span>}
      </strong>
      <small className="route-cta-detail">{target ? `下一站：${target.name} · ${target.subtitle}` : '沿著你的三島路線繼續前進。'}</small>
    </div>
    <button type="button" className="route-cta-button" onClick={onStart} disabled={!targetIslandId}>
      <GameIcon name="bolt" size={14} /> 出發
    </button>
  </section>;
}

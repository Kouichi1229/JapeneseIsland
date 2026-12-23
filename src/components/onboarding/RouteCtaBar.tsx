'use client';

import { islands } from '../../data/islands';
import type { StoredOnboardingRecommendation } from '../../features/onboarding/types';
import { GameIcon } from '../ui/GameIcons';
import { useI18n } from '../../i18n';

type Props = {
  recommendation: StoredOnboardingRecommendation | null;
  targetIslandId: string | null;
  showPlanEntry: boolean;
  onStart: () => void;
  onPlan: () => void;
  /** flow：桌機版面內的橫條；overlay：手機浮在地圖上的小窗，不佔版面流。 */
  variant?: 'flow' | 'overlay';
  onDismiss?: () => void;
};

export default function RouteCtaBar({
  recommendation,
  targetIslandId,
  showPlanEntry,
  onStart,
  onPlan,
  variant = 'flow',
  onDismiss,
}: Props) {
  const { t } = useI18n();
  if (!recommendation && !showPlanEntry) return null;

  const overlay = variant === 'overlay';
  const target = targetIslandId ? islands.find((island) => island.id === targetIslandId) : null;
  const className = `route-cta-bar ${overlay ? 'route-cta-overlay' : 'route-cta-flow'}${recommendation ? '' : ' route-cta-plan'}`;
  const dismissButton = overlay && onDismiss ? <button
    type="button"
    className="route-cta-dismiss"
    aria-label={t('今天不再提醒')}
    title={t('今天不再提醒')}
    onClick={onDismiss}
  >×</button> : null;

  if (!recommendation) {
    return <section className={className} aria-label={t('規劃我的學習路線')}>
      {dismissButton}
      {!overlay && <span className="route-cta-icon" aria-hidden="true"><GameIcon name="compass" size={22} /></span>}
      <div className="route-cta-copy">
        {!overlay && <p className="route-cta-eyebrow">LEARNING ROUTE</p>}
        <strong className="route-cta-title">{t('規劃我的學習路線')}</strong>
        {!overlay && <small className="route-cta-detail">{t('回答三個問題，取得你的起步島與三島路線。')}</small>}
      </div>
      <button type="button" className="route-cta-button" onClick={onPlan}>
        <GameIcon name="sparkle" size={14} /> {t('規劃路線')}
      </button>
    </section>;
  }

  return <section className={className} aria-label={t('開始今天的練習')}>
    {dismissButton}
    {!overlay && <span className="route-cta-icon" aria-hidden="true"><GameIcon name="footprints" size={22} /></span>}
    <div className="route-cta-copy">
      {!overlay && <p className="route-cta-eyebrow">TODAY&apos;S PRACTICE</p>}
      <strong className="route-cta-title">
        {overlay ? <>{t('下一站：{name}', { name: target ? t(target.name) : t('群島路線') })}</> : <>
          {t('開始今天的練習')}
          {target && <span className="route-cta-inline-target"> · {t(target.name)}</span>}
        </>}
      </strong>
      {!overlay && <small className="route-cta-detail">{target ? t('下一站：{name} · {subtitle}', { name: t(target.name), subtitle: t(target.subtitle) }) : t('沿著你的三島路線繼續前進。')}</small>}
    </div>
    <button type="button" className="route-cta-button" onClick={onStart} disabled={!targetIslandId}>
      <GameIcon name="bolt" size={14} /> {t('出發')}
    </button>
  </section>;
}

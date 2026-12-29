'use client';

import { islands } from '../../data/islands';
import type { StoredOnboardingRecommendation } from '../../features/onboarding/types';
import type { IslandGrammarCount } from '../../features/grammar/selectors/grammarProgress';
import { GameIcon } from '../ui/GameIcons';
import { useI18n } from '../../i18n';
import { buildReasonText } from '../../features/onboarding/recommendPath';

type Props = {
  recommendation: StoredOnboardingRecommendation | null;
  grammarCounts: Record<string, IslandGrammarCount>;
  isVisited: (islandId: string) => boolean;
  onReplan: () => void;
};

const islandById = new Map(islands.map((island) => [island.id, island]));

export default function RoutePlanSection({ recommendation, grammarCounts, isVisited, onReplan }: Props) {
  const { t, locale } = useI18n();
  const startCount = recommendation
    ? grammarCounts[recommendation.startIslandId] ?? { lit: 0, total: 0 }
    : undefined;
  return <section className="route-plan-section" aria-label={t('我的學習路線')}>
    <div className="route-plan-head">
      <div>
        <p className="progress-eyebrow">MY ROUTE · {t('我的路線')}</p>
        <h2>{t('三島學習路線')}</h2>
        <p className="progress-section-copy">{t('依你的目標與程度安排，由易到難推進；完成一座島就往下一個目標前進。')}</p>
      </div>
      <button type="button" className="route-plan-replan" onClick={onReplan}>
        <GameIcon name="rotate" size={14} /> {recommendation ? t('重新規劃路線') : t('規劃我的學習路線')}
      </button>
    </div>

    {!recommendation
      ? <p className="route-plan-empty">{t('還沒有推薦路線。回答來意、程度與每日時間三個問題，就能取得起步島與三島路線。')}</p>
      : <>
        <div className="route-plan-start">
          <span><GameIcon name="flag" size={14} /> {t('起步島')}</span>
          <strong>{islandById.get(recommendation.startIslandId)?.name ?? recommendation.startIslandId}</strong>
          {startCount && <small className="route-plan-grammar">{t('文法點亮 {lit} / {total}', { lit: startCount.lit, total: startCount.total })}</small>}
          <small>{buildReasonText(recommendation.startIslandId, recommendation.goal, recommendation.dailyMinutes, locale)}</small>
        </div>
        <ol className="route-plan-list">
          {recommendation.routeIslandIds.map((islandId, index) => {
            const island = islandById.get(islandId);
            const visited = isVisited(islandId);
            const count = grammarCounts[islandId] ?? { lit: 0, total: 0 };
            return <li key={islandId} className={visited ? 'is-visited' : ''}>
              <span className="route-plan-index">{index + 1}</span>
              <span className="route-plan-copy">
                <strong>{island?.name ?? islandId}</strong>
                <small>{island?.subtitle}</small>
                <small className="route-plan-grammar">{t('文法點亮 {lit} / {total}', { lit: count.lit, total: count.total })}</small>
              </span>
              <span className={`route-plan-state ${visited ? 'is-visited' : ''}`}>
                {visited ? <><GameIcon name="check" size={13} /> {t('已造訪')}</> : <><GameIcon name="pin" size={13} /> {t('未造訪')}</>}
              </span>
            </li>;
          })}
        </ol>
      </>}
  </section>;
}

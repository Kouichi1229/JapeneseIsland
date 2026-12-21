'use client';

import { islands } from '../../data/islands';
import type { StoredOnboardingRecommendation } from '../../features/onboarding/types';
import { GameIcon } from '../ui/GameIcons';

type Props = {
  recommendation: StoredOnboardingRecommendation | null;
  isVisited: (islandId: string) => boolean;
  onReplan: () => void;
};

const islandById = new Map(islands.map((island) => [island.id, island]));

export default function RoutePlanSection({ recommendation, isVisited, onReplan }: Props) {
  return <section className="route-plan-section" aria-label="我的學習路線">
    <div className="route-plan-head">
      <div>
        <p className="progress-eyebrow">MY ROUTE · 我的路線</p>
        <h2>三島學習路線</h2>
        <p className="progress-section-copy">依你的目標與程度安排，由易到難推進；完成一座島就往下一個目標前進。</p>
      </div>
      <button type="button" className="route-plan-replan" onClick={onReplan}>
        <GameIcon name="rotate" size={14} /> {recommendation ? '重新規劃路線' : '規劃我的學習路線'}
      </button>
    </div>

    {!recommendation
      ? <p className="route-plan-empty">還沒有推薦路線。回答來意、程度與每日時間三個問題，就能取得起步島與三島路線。</p>
      : <>
        <div className="route-plan-start">
          <span><GameIcon name="flag" size={14} /> 起步島</span>
          <strong>{islandById.get(recommendation.startIslandId)?.name ?? recommendation.startIslandId}</strong>
          <small>{recommendation.reasonText}</small>
        </div>
        <ol className="route-plan-list">
          {recommendation.routeIslandIds.map((islandId, index) => {
            const island = islandById.get(islandId);
            const visited = isVisited(islandId);
            return <li key={islandId} className={visited ? 'is-visited' : ''}>
              <span className="route-plan-index">{index + 1}</span>
              <span className="route-plan-copy">
                <strong>{island?.name ?? islandId}</strong>
                <small>{island?.subtitle}</small>
              </span>
              <span className={`route-plan-state ${visited ? 'is-visited' : ''}`}>
                {visited ? <><GameIcon name="check" size={13} /> 已造訪</> : <><GameIcon name="pin" size={13} /> 未造訪</>}
              </span>
            </li>;
          })}
        </ol>
      </>}
  </section>;
}

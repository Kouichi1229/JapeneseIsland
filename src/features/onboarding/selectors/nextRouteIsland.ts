import type { OnboardingRecommendation } from '../types';

/** 練習路線＝起步島＋三島路線；回傳第一座尚未造訪的島，全數造訪則回到起步島。 */
export function selectNextRouteIsland(
  recommendation: OnboardingRecommendation,
  isVisited: (islandId: string) => boolean,
): string {
  const practiceRoute = [recommendation.startIslandId, ...recommendation.routeIslandIds];
  return practiceRoute.find((islandId) => !isVisited(islandId)) ?? recommendation.startIslandId;
}

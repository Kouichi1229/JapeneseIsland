import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { recommendPath } from '@/features/onboarding/recommendPath';
import { selectNextRouteIsland } from '@/features/onboarding/selectors/nextRouteIsland';
import type { OnboardingRecommendation } from '@/features/onboarding/types';

const recommendation: OnboardingRecommendation = recommendPath({
  goal: 'jlpt',
  level: 'kana-ok',
  dailyMinutes: 10,
});

describe('selectNextRouteIsland', () => {
  it('沒有造訪紀錄時回到起步島', () => {
    assert.equal(selectNextRouteIsland(recommendation, () => false), 'particle-island');
  });

  it('起步島造訪後前往路線第一座島', () => {
    const visited = new Set(['particle-island']);
    assert.equal(
      selectNextRouteIsland(recommendation, (islandId) => visited.has(islandId)),
      'verb-island',
    );
  });

  it('跳過已造訪的島，回傳第一座未造訪的島', () => {
    const visited = new Set(['particle-island', 'verb-island']);
    assert.equal(
      selectNextRouteIsland(recommendation, (islandId) => visited.has(islandId)),
      'adjective-island',
    );
  });

  it('全數造訪後回到起步島', () => {
    assert.equal(selectNextRouteIsland(recommendation, () => true), 'particle-island');
  });
});

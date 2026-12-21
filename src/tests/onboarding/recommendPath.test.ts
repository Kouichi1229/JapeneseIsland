import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { islands } from '@/data/islands';
import {
  ISLAND_DIFFICULTY_ORDER,
  islandDifficultyRank,
  recommendPath,
} from '@/features/onboarding/recommendPath';
import type {
  OnboardingAnswers,
  OnboardingGoal,
  OnboardingLevel,
} from '@/features/onboarding/types';

const ISLAND_IDS = new Set(islands.map((island) => island.id));
const GOALS: OnboardingGoal[] = ['jlpt', 'travel', 'media', 'casual', 'review'];
const LEVELS: OnboardingLevel[] = ['kana-weak', 'kana-ok', 'n4', 'n3plus'];

function answers(
  goal: OnboardingGoal,
  level: OnboardingLevel,
  dailyMinutes: OnboardingAnswers['dailyMinutes'] = 10,
): OnboardingAnswers {
  return { goal, level, dailyMinutes };
}

describe('recommendPath 起步島規則', () => {
  it('level 為 kana-weak 時，不分 goal 一律從 kana-island 起步', () => {
    for (const goal of GOALS) {
      const result = recommendPath(answers(goal, 'kana-weak'));
      assert.equal(result.startIslandId, 'kana-island', `goal=${goal} 應覆寫為 kana-island`);
    }
  });

  it('travel 從 particle-island 起步，且路線包含 japan-geography', () => {
    for (const level of LEVELS.filter((value) => value !== 'kana-weak')) {
      const result = recommendPath(answers('travel', level));
      assert.equal(result.startIslandId, 'particle-island');
      assert.ok(
        result.routeIslandIds.includes('japan-geography'),
        `travel/${level} 路線應包含 japan-geography`,
      );
    }
  });

  it('media 從 karaoke-island 起步，且路線包含 onomatopoeia-island', () => {
    for (const level of LEVELS.filter((value) => value !== 'kana-weak')) {
      const result = recommendPath(answers('media', level));
      assert.equal(result.startIslandId, 'karaoke-island');
      assert.ok(
        result.routeIslandIds.includes('onomatopoeia-island'),
        `media/${level} 路線應包含 onomatopoeia-island`,
      );
    }
  });

  it('jlpt 依程度對應起步島：kana-ok→particle、n4→verb、n3plus→reason', () => {
    assert.equal(recommendPath(answers('jlpt', 'kana-ok')).startIslandId, 'particle-island');
    assert.equal(recommendPath(answers('jlpt', 'n4')).startIslandId, 'verb-island');
    assert.equal(recommendPath(answers('jlpt', 'n3plus')).startIslandId, 'reason-island');
  });

  it('casual 在 kana-ok 時從 particle-island 起步', () => {
    assert.equal(recommendPath(answers('casual', 'kana-ok')).startIslandId, 'particle-island');
  });

  it('review 從 reason-island 起步', () => {
    for (const level of LEVELS.filter((value) => value !== 'kana-weak')) {
      assert.equal(recommendPath(answers('review', level)).startIslandId, 'reason-island');
    }
  });
});

describe('recommendPath 路線合法性', () => {
  it('所有 goal × level 組合都產生三座合法、不重複的島嶼', () => {
    for (const goal of GOALS) {
      for (const level of LEVELS) {
        const result = recommendPath(answers(goal, level));
        assert.equal(result.routeIslandIds.length, 3, `${goal}/${level} 應為三島路線`);
        assert.equal(
          new Set(result.routeIslandIds).size,
          3,
          `${goal}/${level} 路線不得重複`,
        );

        for (const islandId of [result.startIslandId, ...result.routeIslandIds]) {
          assert.ok(ISLAND_IDS.has(islandId), `${goal}/${level} 產生不存在的島嶼 ${islandId}`);
        }
      }
    }
  });

  it('路線依由易到難排序', () => {
    for (const goal of GOALS) {
      for (const level of LEVELS) {
        const route = recommendPath(answers(goal, level)).routeIslandIds;
        const ranks = route.map(islandDifficultyRank);
        assert.deepEqual(
          ranks,
          [...ranks].sort((a, b) => a - b),
          `${goal}/${level} 路線未依難度排序`,
        );
      }
    }
  });

  it('難度順序涵蓋 islands.ts 的每一座島', () => {
    assert.equal(ISLAND_DIFFICULTY_ORDER.length, islands.length);
    for (const island of islands) {
      assert.ok(
        (ISLAND_DIFFICULTY_ORDER as readonly string[]).includes(island.id),
        `難度順序缺少 ${island.id}`,
      );
    }
  });
});

describe('recommendPath 每日時間只影響文案', () => {
  it('不同 dailyMinutes 不改變起步島與路線，只改變 reasonText', () => {
    const five = recommendPath(answers('jlpt', 'n4', 5));
    const twenty = recommendPath(answers('jlpt', 'n4', 20));

    assert.equal(five.startIslandId, twenty.startIslandId);
    assert.deepEqual(five.routeIslandIds, twenty.routeIslandIds);
    assert.notEqual(five.reasonText, twenty.reasonText);
    assert.match(five.reasonText, /一天一課/);
    assert.match(twenty.reasonText, /一島一課/);
  });

  it('reasonText 為非空的一句繁體中文說明', () => {
    for (const goal of GOALS) {
      for (const level of LEVELS) {
        const { reasonText } = recommendPath(answers(goal, level));
        assert.ok(reasonText.trim().length > 0);
        assert.ok(reasonText.includes('，'));
      }
    }
  });
});

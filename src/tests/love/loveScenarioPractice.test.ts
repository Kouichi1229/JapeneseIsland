import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { loveScenariosForNpc } from '@/data/love/dialogues';
import {
  canPracticeLoveScenarioToday,
  createEmptyLoveScenarioProgress,
  isLoveScenarioLearned,
  loveScenarioLearnedIds,
  loveScenarioSummary,
  nextLearnedLoveScenario,
  nextLoveScenarioToLearn,
  unlearnedLoveScenarios,
  withLoveScenarioLearned,
  withoutLoveScenarioNpc,
} from '@/features/love/selectors/loveScenarioPractice';

const DAY1 = '2026-05-20';
const DAY2 = '2026-05-21';
const HARU = 'haru' as const;

describe('戀愛島情境練習：每日一次與已學習清單', () => {
  it('新存檔六組都還沒學，今天可以練一組', () => {
    const progress = createEmptyLoveScenarioProgress(DAY1);
    const scenarios = loveScenariosForNpc(HARU);
    assert.equal(scenarios.length, 6);
    assert.equal(canPracticeLoveScenarioToday(progress, HARU, DAY1), true);
    assert.equal(nextLoveScenarioToLearn(progress, HARU)?.id, scenarios[0].id);
    assert.deepEqual(loveScenarioLearnedIds(progress, HARU), []);
  });

  it('學完一組後移入已學習清單，當天不能再練新的一組', () => {
    const scenarios = loveScenariosForNpc(HARU);
    let progress = createEmptyLoveScenarioProgress(DAY1);
    progress = withLoveScenarioLearned(progress, HARU, scenarios[0].id, DAY1);

    assert.deepEqual(loveScenarioLearnedIds(progress, HARU), [scenarios[0].id]);
    assert.equal(isLoveScenarioLearned(progress, HARU, scenarios[0].id), true);
    assert.equal(canPracticeLoveScenarioToday(progress, HARU, DAY1), false);
    assert.equal(unlearnedLoveScenarios(progress, HARU).length, 5);
    assert.equal(nextLoveScenarioToLearn(progress, HARU)?.id, scenarios[1].id);
  });

  it('跨到隔天就能再練下一組新情境', () => {
    const scenarios = loveScenariosForNpc(HARU);
    let progress = createEmptyLoveScenarioProgress(DAY1);
    progress = withLoveScenarioLearned(progress, HARU, scenarios[0].id, DAY1);
    assert.equal(canPracticeLoveScenarioToday(progress, HARU, DAY2), true);
    progress = withLoveScenarioLearned(progress, HARU, scenarios[1].id, DAY2);
    assert.deepEqual(loveScenarioLearnedIds(progress, HARU), [scenarios[0].id, scenarios[1].id]);
    assert.equal(loveScenarioSummary(progress, HARU).learnedCount, 2);
  });

  it('重看已學過的情境不會重複記錄，也不會刷新練習日期', () => {
    const scenarios = loveScenariosForNpc(HARU);
    let progress = createEmptyLoveScenarioProgress(DAY1);
    progress = withLoveScenarioLearned(progress, HARU, scenarios[0].id, DAY1);
    const replay = withLoveScenarioLearned(progress, HARU, scenarios[0].id, DAY2);

    assert.equal(replay, progress);
    assert.equal(replay.npcs[HARU]?.practicedDate, DAY1);
    assert.equal(canPracticeLoveScenarioToday(replay, HARU, DAY2), true);
  });

  it('不存在的題目 ID 不會寫進學習紀錄', () => {
    const progress = createEmptyLoveScenarioProgress(DAY1);
    const next = withLoveScenarioLearned(progress, HARU, 'not-a-scenario', DAY1);
    assert.equal(next, progress);
    assert.equal(next.npcs[HARU], undefined);
  });

  it('六組全部學完後顯示完成，且下一組為 null', () => {
    const scenarios = loveScenariosForNpc(HARU);
    let progress = createEmptyLoveScenarioProgress(DAY1);
    for (const [index, scenario] of scenarios.entries()) {
      progress = withLoveScenarioLearned(progress, HARU, scenario.id, `2026-05-${20 + index}`);
    }
    const summary = loveScenarioSummary(progress, HARU);
    assert.deepEqual(summary, { learnedCount: 6, total: 6, complete: true });
    assert.equal(nextLoveScenarioToLearn(progress, HARU), null);
    assert.equal(canPracticeLoveScenarioToday(progress, HARU, DAY2), false);
  });

  it('「下一組情境」在已學習清單中循環，不會回到未學題目', () => {
    const scenarios = loveScenariosForNpc(HARU);
    let progress = createEmptyLoveScenarioProgress(DAY1);
    progress = withLoveScenarioLearned(progress, HARU, scenarios[0].id, DAY1);
    progress = withLoveScenarioLearned(progress, HARU, scenarios[1].id, DAY2);

    assert.equal(nextLearnedLoveScenario(progress, HARU, null)?.id, scenarios[0].id);
    assert.equal(nextLearnedLoveScenario(progress, HARU, scenarios[0].id)?.id, scenarios[1].id);
    assert.equal(nextLearnedLoveScenario(progress, HARU, scenarios[1].id)?.id, scenarios[0].id);
    assert.equal(nextLearnedLoveScenario(progress, HARU, 'not-learned')?.id, scenarios[0].id);
  });

  it('除錯重設只清掉單一角色的情境紀錄', () => {
    const scenarios = loveScenariosForNpc(HARU);
    let progress = createEmptyLoveScenarioProgress(DAY1);
    progress = withLoveScenarioLearned(progress, HARU, scenarios[0].id, DAY1);
    progress = withLoveScenarioLearned(progress, 'momo', loveScenariosForNpc('momo')[0].id, DAY1);

    const cleared = withoutLoveScenarioNpc(progress, HARU, DAY2);
    assert.equal(cleared.npcs[HARU], undefined);
    assert.equal(loveScenarioLearnedIds(cleared, 'momo').length, 1);
    assert.equal(canPracticeLoveScenarioToday(cleared, HARU, DAY2), true);
  });
});

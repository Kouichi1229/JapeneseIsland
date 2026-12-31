import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  KEIGO_STATION_ORDER,
  keigoFreeReviewUnlocked,
  keigoNextStationId,
  keigoPendingStation,
  keigoStationEntry,
  keigoStationReplayable,
  keigoStationUnlocked,
  startKeigoStation,
} from '@/features/keigo/engine/keigoStationFlow';
import { currentKeigoQuestion, keigoOverallQuestionNumber } from '@/features/keigo/engine/keigoDialogue';
import type { KeigoStationId } from '@/data/keigo';

const ALL = [...KEIGO_STATION_ORDER];

describe('金澤茶街・兩階段進度（首輪引導 ➔ 自由複習）', () => {
  it('首輪照 1 → 5 的順序引導，只有輪到的那一站可以開題目', () => {
    const completed: KeigoStationId[] = [];
    for (const stationId of ALL) {
      assert.equal(keigoStationEntry(completed, stationId), stationId === 'wagashi' ? 'guided' : 'locked');
    }
    assert.equal(keigoFreeReviewUnlocked(completed), false);

    // 完成一站後：該站變寒暄，下一站變引導，其餘仍未解鎖。
    completed.push('wagashi');
    assert.equal(keigoStationEntry(completed, 'wagashi'), 'greeting');
    assert.equal(keigoStationEntry(completed, 'tea-house'), 'guided');
    assert.equal(keigoStationEntry(completed, 'inn'), 'locked');
    assert.equal(keigoStationReplayable(completed, 'wagashi'), false, '還沒通關不能重玩');
    assert.equal(keigoPendingStation(completed), 'tea-house');
  });

  it('完成第五站佈告欄後解鎖全街自由複習，五站都能重玩', () => {
    const completed: KeigoStationId[] = [];
    for (const stationId of ALL) {
      completed.push(stationId);
      if (stationId !== 'board') {
        assert.equal(keigoFreeReviewUnlocked(completed), false, `${stationId} 之後還沒通關`);
      }
    }
    assert.deepEqual(completed, ALL);
    assert.equal(keigoFreeReviewUnlocked(completed), true);
    for (const stationId of ALL) {
      assert.equal(keigoStationUnlocked(completed, stationId), true, `${stationId} 已解鎖`);
      assert.equal(keigoStationEntry(completed, stationId), 'replay', `${stationId} 可自由複習`);
      assert.equal(keigoStationReplayable(completed, stationId), true);
    }
    assert.equal(keigoPendingStation(completed), null, '通關後沒有「下一站」');
    assert.equal(keigoNextStationId('board'), null);
  });

  it('自由複習重跑的是該店自己那一段題目，不會跳到別站', () => {
    for (const stationId of ALL) {
      const state = startKeigoStation(stationId);
      const question = currentKeigoQuestion(state);
      const expected = stationId === 'wagashi'
        ? 1
        : stationId === 'tea-house' ? 3 : stationId === 'inn' ? 5 : stationId === 'meeting' ? 7 : 9;
      assert.equal(keigoOverallQuestionNumber(state), expected, `${stationId} 從本站第一題開始`);
      assert.equal(question.id.startsWith('keigo-'), true);
    }
  });

  it('自由複習狀態完全由見習進度推導，缺任何一站就不解鎖', () => {
    for (const missing of ALL) {
      const completed = ALL.filter((entry) => entry !== missing);
      assert.equal(keigoFreeReviewUnlocked(completed), false, `缺 ${missing} 不該解鎖`);
      assert.equal(keigoStationEntry(completed, missing), 'guided');
    }
  });
});

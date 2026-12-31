import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { KEIGO_TOTAL_QUESTIONS } from '@/data/keigo';
import { KEIGO_SHOP_GREETINGS, KEIGO_SHOP_GUIDE } from '@/data/keigo/shopChats';
import {
  KEIGO_STATION_COUNT,
  KEIGO_STATION_ORDER,
  KEIGO_STATION_RANGES,
  keigoNextStationId,
  keigoPendingStation,
  keigoStationCompleted,
  keigoStationDialogueDone,
  keigoStationOfAct,
  keigoStationOfQuestion,
  keigoStationRange,
  keigoStationUnlocked,
  startKeigoStation,
} from '@/features/keigo/engine/keigoStationFlow';
import {
  advanceKeigo,
  answerKeigoOption,
  currentKeigoQuestion,
  keigoOverallQuestionNumber,
  type KeigoDialogueState,
} from '@/features/keigo/engine/keigoDialogue';
import type { KeigoOption, KeigoStationId } from '@/data/keigo';

const correctOption = (options: KeigoOption[]) => options.find((option) => option.kind === 'correct')!;

/** 一路答對本站的題目，直到本幕結束為止。 */
function answerStation(state: KeigoDialogueState): { state: KeigoDialogueState; seen: number[] } {
  let next = state;
  const seen: number[] = [];
  for (let guard = 0; guard < 12; guard += 1) {
    if (keigoStationDialogueDone(next)) break;
    seen.push(keigoOverallQuestionNumber(next));
    const correct = correctOption(currentKeigoQuestion(next).options);
    next = advanceKeigo(answerKeigoOption(next, correct.id));
  }
  return { state: next, seen };
}

describe('金澤茶街站點題號區間', () => {
  it('五站各自綁定自己的題號：1-2、3-4、5-6、7-8、9-11', () => {
    assert.equal(KEIGO_STATION_COUNT, 5);
    assert.deepEqual(KEIGO_STATION_ORDER, ['wagashi', 'tea-house', 'inn', 'meeting', 'board']);
    assert.deepEqual(
      KEIGO_STATION_RANGES.map((range) => [range.stationId, range.firstQuestion, range.lastQuestion]),
      [
        ['wagashi', 1, 2],
        ['tea-house', 3, 4],
        ['inn', 5, 6],
        ['meeting', 7, 8],
        ['board', 9, 11],
      ],
    );
    assert.equal(KEIGO_STATION_RANGES.at(-1)!.lastQuestion, KEIGO_TOTAL_QUESTIONS);
    assert.deepEqual(KEIGO_STATION_RANGES.map((range) => range.questionCount), [2, 2, 2, 2, 3]);
  });

  it('題號與站點雙向對應，站點與幕次一一綁定', () => {
    for (const range of KEIGO_STATION_RANGES) {
      assert.equal(keigoStationRange(range.stationId).firstQuestion, range.firstQuestion);
      assert.equal(keigoStationOfAct(range.actId), range.stationId);
      for (let question = range.firstQuestion; question <= range.lastQuestion; question += 1) {
        assert.equal(keigoStationOfQuestion(question), range.stationId, `第 ${question} 題`);
      }
    }
    assert.equal(keigoStationOfQuestion(0), null);
    assert.equal(keigoStationOfQuestion(KEIGO_TOTAL_QUESTIONS + 1), null);
  });

  it('走進哪一家店就只跑那一段題目，不會把整條劇本跑完', () => {
    for (const range of KEIGO_STATION_RANGES) {
      const start = startKeigoStation(range.stationId);
      assert.equal(start.actId, range.actId);
      const { state, seen } = answerStation(start);
      assert.deepEqual(seen, Array.from({ length: range.questionCount }, (_, index) => range.firstQuestion + index));
      assert.equal(state.actId, range.actId, `${range.stationId} 不會偷跑下一站的題目`);
      assert.equal(keigoStationDialogueDone(state), true);
      assert.equal(state.phase, range.stationId === 'board' ? 'finished' : 'act-complete');
      assert.deepEqual(state.completedActIds, [range.actId]);
    }
  });

  it('前一站完成才解鎖下一站，跳站只能拿到引導句', () => {
    const completed: KeigoStationId[] = [];
    assert.equal(keigoStationUnlocked(completed, 'wagashi'), true, '第一站永遠開放');
    for (const stationId of KEIGO_STATION_ORDER.slice(1)) {
      assert.equal(keigoStationUnlocked(completed, stationId), false, `${stationId} 還沒解鎖`);
    }
    assert.equal(keigoPendingStation(completed), 'wagashi');
    for (const stationId of KEIGO_STATION_ORDER) {
      completed.push(stationId);
      assert.equal(keigoStationCompleted(completed, stationId), true);
      const next = keigoNextStationId(stationId);
      if (next) assert.equal(keigoStationUnlocked(completed, next), true, `${next} 解鎖`);
    }
    assert.equal(keigoNextStationId('board'), null);
    assert.equal(keigoPendingStation(completed), null);
  });

  it('每間店都有中英日寒暄句，未解鎖引導句帶入正確的店名', () => {
    for (const stationId of KEIGO_STATION_ORDER) {
      const line = KEIGO_SHOP_GREETINGS[stationId];
      assert.ok(line.ja.length > 0 && line.zh.length > 0 && line.en.length > 0, `${stationId} 缺寒暄句`);
    }
    const locked = KEIGO_SHOP_GUIDE.locked('和菓子処', '和菓子店', 'Wagashi Shop');
    assert.ok(locked.zh.includes('和菓子店'));
    assert.ok(locked.en.includes('Wagashi Shop'));
    assert.ok(locked.ja.includes('和菓子処'));
    assert.ok(KEIGO_SHOP_GUIDE.allDone.zh.length > 0 && KEIGO_SHOP_GUIDE.allDone.en.length > 0);
  });
});

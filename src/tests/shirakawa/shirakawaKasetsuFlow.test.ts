import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { SOUVENIR_IDS } from '@/data/islandShops';
import { SHIRAKAWA_CERTIFICATE_SOUVENIR_ID } from '@/data/shirakawa/stamps';
import { createDefaultProgress } from '@/features/progress/persistence/progressMigration';
import { applySouvenirGrant } from '@/features/progress/selectors/progressSelectors';
import {
  advanceKasetsu,
  answerKasetsuOption,
  createKasetsuState,
  currentKasetsuLesson,
  currentKasetsuQuestion,
  kasetsuCloseIntent,
  kasetsuLessonComplete,
  kasetsuProgress,
} from '@/features/shirakawa/engine/shirakawaKasetsuFlow';
import {
  SHIRAKAWA_CHIEF_QUESTION_TOTAL,
  createShirakawaChiefState,
  shirakawaChiefChallengePassed,
} from '@/features/shirakawa/engine/shirakawaChiefChallenge';
import {
  SHIRAKAWA_STATION_ORDER,
  shirakawaFreeReviewUnlocked,
  shirakawaNextStation,
  shirakawaPendingStation,
  shirakawaStampCount,
  shirakawaStationEntry,
  shirakawaStationLessonIdOf,
  shirakawaStationTitle,
} from '@/features/shirakawa/engine/shirakawaStationFlow';
import {
  hasShirakawaCertificate,
  shirakawaCompletedStations,
} from '@/features/shirakawa/engine/shirakawaCertificate';
import {
  SHIRAKAWA_FINALE_CAMERA,
  SHIRAKAWA_FINALE_SECONDS,
  shirakawaFinaleDone,
  shirakawaFinalePose,
} from '@/features/shirakawa/engine/shirakawaFinaleCamera';
import { resolveShirakawaName, shirakawaVoiceSrc, splitShirakawaFormula } from '@/features/shirakawa/engine/shirakawaKasetsuCopy';

describe('假設句型對話狀態機', () => {
  it('第一站只有一題：選錯留在原地，選對前進並完成本站', () => {
    const start = createKasetsuState(shirakawaStationLessonIdOf(1));
    assert.equal(currentKasetsuQuestion(start).id, 'shirakawa-1-1');
    assert.deepEqual(kasetsuProgress(start), { current: 1, total: 1 });

    const wrong = answerKasetsuOption(start, 'shirakawa-1-1-c');
    assert.equal(wrong.phase, 'asking');
    assert.equal(wrong.outcome, 'joke');
    assert.deepEqual(wrong.triedOptionIds, ['shirakawa-1-1-c']);
    assert.equal(kasetsuLessonComplete(wrong), false);

    const correct = answerKasetsuOption(wrong, 'shirakawa-1-1-a');
    assert.equal(correct.phase, 'answered');
    assert.equal(correct.outcome, 'correct');
    assert.equal(kasetsuLessonComplete(correct), false);

    const done = advanceKasetsu(correct);
    assert.equal(done.phase, 'lesson-complete');
    assert.equal(kasetsuLessonComplete(done), true);
  });

  it('已作答後再點選項不會改動狀態', () => {
    const state = answerKasetsuOption(createKasetsuState('station-2'), 'shirakawa-2-1-a');
    const again = answerKasetsuOption(state, 'shirakawa-2-1-c');
    assert.equal(again, state);
    assert.equal(again.correctCount, 1);
  });

  it('未答對就按繼續不會前進', () => {
    const state = createKasetsuState('station-3');
    assert.equal(advanceKasetsu(state), state);
    const wrong = answerKasetsuOption(state, 'shirakawa-3-1-b');
    assert.equal(advanceKasetsu(wrong), wrong);
  });

  it('每站對話只跑自己那一站的題目', () => {
    for (let station = 1; station <= 6; station += 1) {
      const state = createKasetsuState(shirakawaStationLessonIdOf(station));
      const lesson = currentKasetsuLesson(state);
      assert.equal(lesson.station, station);
      assert.deepEqual(kasetsuProgress(state), { current: 1, total: lesson.questions.length });
      assert.ok(currentKasetsuQuestion(state).id.startsWith(`shirakawa-${station}-`));
    }
  });

  it('右上角 ✕ 在答對後與「繼續／完成本站」等效，絕不卡關', () => {
    const fresh = createKasetsuState(shirakawaStationLessonIdOf(1));
    assert.equal(kasetsuCloseIntent(fresh), 'close', '尚未作答時 ✕ 直接關閉');

    const wrong = answerKasetsuOption(fresh, 'shirakawa-1-1-c');
    assert.equal(kasetsuCloseIntent(wrong), 'close', '答錯重選中時 ✕ 直接關閉');

    // 第一站只有一題：答對後按 ✕ 必須結算本站印章。
    const correct = answerKasetsuOption(wrong, 'shirakawa-1-1-a');
    assert.equal(kasetsuCloseIntent(correct), 'finish');
    assert.equal(kasetsuCloseIntent(advanceKasetsu(correct)), 'finish', '完成畫面按 ✕ 也要結算');

    // 多題的村長挑戰：非最後一題答對後按 ✕ 先推進下一題，推進後回到未作答再直接關閉。
    const chief = createShirakawaChiefState();
    assert.ok(currentKasetsuLesson(chief).questions.length > 1, '村長挑戰應該有多題');
    const firstCorrect = answerKasetsuOption(
      chief,
      currentKasetsuQuestion(chief).options.find((option) => option.kind === 'correct')!.id,
    );
    assert.equal(kasetsuCloseIntent(firstCorrect), 'advance');
    const advanced = advanceKasetsu(firstCorrect);
    assert.equal(advanced.questionIndex, 1);
    assert.equal(kasetsuCloseIntent(advanced), 'close', '推進後回到未作答，✕ 直接關閉');
  });
});

describe('村長進階挑戰', () => {
  it('九題全數通過才拿到金色合掌達人印章', () => {
    let state = createShirakawaChiefState();
    assert.equal(SHIRAKAWA_CHIEF_QUESTION_TOTAL, 9);
    for (let index = 0; index < SHIRAKAWA_CHIEF_QUESTION_TOTAL; index += 1) {
      const question = currentKasetsuQuestion(state);
      const correct = question.options.find((option) => option.kind === 'correct');
      assert.ok(correct);
      state = answerKasetsuOption(state, correct.id);
      state = advanceKasetsu(state);
    }
    assert.equal(state.phase, 'lesson-complete');
    assert.equal(state.correctCount, 9);
    assert.equal(shirakawaChiefChallengePassed(state), true);
  });

  it('主線對話不會誤判成村長挑戰通過', () => {
    const state = answerKasetsuOption(createKasetsuState('station-1'), 'shirakawa-1-1-a');
    assert.equal(shirakawaChiefChallengePassed(advanceKasetsu(state)), false);
  });
});

describe('六站站點流程與點燈印章', () => {
  it('站點順序固定 1 → 6，前一站完成才解鎖下一站', () => {
    assert.deepEqual(SHIRAKAWA_STATION_ORDER, [1, 2, 3, 4, 5, 6]);
    assert.equal(shirakawaStationEntry([], 1, false), 'guided');
    assert.equal(shirakawaStationEntry([], 2, false), 'locked');
    assert.equal(shirakawaStationEntry([1], 2, false), 'guided');
    assert.equal(shirakawaStationEntry([1], 5, false), 'locked');
    assert.equal(shirakawaStationEntry([1, 2], 1, false), 'guided');
    assert.equal(shirakawaPendingStation([]), 1);
    assert.equal(shirakawaPendingStation([1, 2, 3]), 4);
    assert.equal(shirakawaPendingStation([1, 2, 3, 4, 5, 6]), null);
    assert.equal(shirakawaStampCount([1, 2, 3]), 3);
    assert.equal(shirakawaNextStation(1), 2);
    assert.equal(shirakawaNextStation(6), null);
  });

  it('第六站完成（或證書入手）才解鎖全村自由複習', () => {
    assert.equal(shirakawaFreeReviewUnlocked([1, 2, 3, 4, 5], false), false);
    assert.equal(shirakawaFreeReviewUnlocked([1, 2, 3, 4, 5, 6], false), true);
    assert.equal(shirakawaFreeReviewUnlocked([], true), true);
    assert.equal(shirakawaStationEntry([1, 2, 3, 4, 5, 6], 4, false), 'replay');
    assert.equal(shirakawaStationEntry([1, 2, 3, 4, 5, 6], 4, true), 'replay');
    assert.equal(shirakawaStationTitle(4, false), '三小屋拍照點・〜なら');
    assert.equal(shirakawaStationTitle(4, true), 'Three Houses Photo Spot · 〜なら');
  });
});

describe('點燈紀念證書串接冒險者護照', () => {
  it('證書註冊為既有紀念品欄位可辨識的 id', () => {
    assert.ok(SOUVENIR_IDS.includes(SHIRAKAWA_CERTIFICATE_SOUVENIR_ID));
    assert.equal(SHIRAKAWA_CERTIFICATE_SOUVENIR_ID, 'shirakawa-go-winter-illumination-certificate');
  });

  it('領取證書寫入 purchasedSouvenirIds，重複領取維持冪等', () => {
    const fresh = createDefaultProgress();
    assert.equal(hasShirakawaCertificate(fresh), false);
    const first = applySouvenirGrant(fresh, SHIRAKAWA_CERTIFICATE_SOUVENIR_ID);
    assert.equal(first.ok, true);
    assert.deepEqual(first.progress.purchasedSouvenirIds, [SHIRAKAWA_CERTIFICATE_SOUVENIR_ID]);
    assert.equal(hasShirakawaCertificate(first.progress), true);
    const second = applySouvenirGrant(first.progress, SHIRAKAWA_CERTIFICATE_SOUVENIR_ID);
    assert.equal(second.ok, false);
    assert.deepEqual(second.progress.purchasedSouvenirIds, [SHIRAKAWA_CERTIFICATE_SOUVENIR_ID]);
  });

  it('存檔已有證書時，六站全部視為完成', () => {
    assert.deepEqual(shirakawaCompletedStations(false), []);
    assert.deepEqual(shirakawaCompletedStations(true), [1, 2, 3, 4, 5, 6]);
  });
});

describe('全村亮燈大結局的鏡頭拉遠曲線', () => {
  it('鏡頭由橋南端平滑升高後退，看向對岸整座合掌村', () => {
    const start = shirakawaFinalePose(0);
    assert.deepEqual(start.position, [...SHIRAKAWA_FINALE_CAMERA.start.position]);
    assert.equal(start.progress, 0);
    const middle = shirakawaFinalePose(SHIRAKAWA_FINALE_CAMERA.holdSeconds + SHIRAKAWA_FINALE_CAMERA.pullSeconds / 2);
    assert.ok(middle.position[1] > start.position[1]);
    assert.ok(middle.position[2] > start.position[2]);
    assert.ok(middle.position[2] < SHIRAKAWA_FINALE_CAMERA.end.position[2]);
    const end = shirakawaFinalePose(SHIRAKAWA_FINALE_SECONDS);
    assert.deepEqual(end.position, [...SHIRAKAWA_FINALE_CAMERA.end.position]);
    assert.equal(end.progress, 1);
    assert.equal(shirakawaFinaleDone(SHIRAKAWA_FINALE_SECONDS - 0.1), false);
    assert.equal(shirakawaFinaleDone(SHIRAKAWA_FINALE_SECONDS), true);
  });
});

describe('字串與語音路徑工具', () => {
  it('{playerName} 換成玩家名稱，語音路徑固定指向白川鄉資料夾', () => {
    assert.equal(resolveShirakawaName('こんばんは、{playerName}さん。', 'Ayaka'), 'こんばんは、Ayakaさん。');
    assert.equal(shirakawaVoiceSrc('shirakawa-npc-1-1'), '/audio/shirakawa/shirakawa-npc-1-1.mp3');
  });

  it('公式卡的【】標記切成高亮片段', () => {
    assert.deepEqual(splitShirakawaFormula('着い【たら】、写真を撮ります。'), [
      { text: '着い', highlighted: false },
      { text: 'たら', highlighted: true },
      { text: '、写真を撮ります。', highlighted: false },
    ]);
  });
});

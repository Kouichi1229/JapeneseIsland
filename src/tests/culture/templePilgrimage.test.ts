import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  TEMPLE_GASSHO_ETIQUETTE,
  TEMPLE_GOSHUIN_REWARD_COINS,
  TEMPLE_PILGRIMAGE_STEPS,
  TEMPLE_SANMON_ETIQUETTE,
  TEMPLE_STEP_ANCHORS,
  TEMPLE_STEP_IDS,
  templeStep,
} from '@/data/culture/templePilgrimage';
import {
  TEMPLE_BELL,
  TEMPLE_BELL_QUESTIONS,
  TEMPLE_BONNOU_WORDS,
} from '@/data/culture/templeBellQuest';
import { TEMPLE_RITUAL_COPY } from '@/data/culture/templeRitualCopy';
import { TEMPLE_ISLAND } from '@/data/culture/templeIsland';
import { insideTempleIsland, templeIslandWalkable } from '@/features/culture/temple/engine/templeIslandWalk';
import {
  completeTempleStep,
  nextTempleStep,
  templePilgrimageComplete,
  templeStepCount,
  templeStepState,
} from '@/features/culture/temple/engine/templeWorshipMode';
import {
  TEMPLE_GESTURE_FOCUS_SECONDS,
  TEMPLE_GESTURES,
  isTempleGestureId,
  templeGestureFocusMillis,
  templeGestureFrame,
  templeGestureMillis,
  templeGestureWeight,
} from '@/features/culture/temple/engine/templeGesture';
import {
  advanceTempleBellQuestion,
  answerTempleBellQuestion,
  claimTempleBellHandReward,
  createTempleBellQuestState,
  setTempleBellMode,
  strikeTempleBellByHand,
  strikeTempleBellFinal,
  templeBellDisplayProgress,
  templeBellQuizProgress,
} from '@/features/culture/temple/engine/templeBellQuest';
import {
  TEMPLE_BELL_SWING,
  TEMPLE_BELL_SWING_SECONDS,
  TEMPLE_BELL_WAVE,
  templeBellSwing,
  templeBellWaveActive,
  templeBellWaveRings,
} from '@/features/culture/temple/engine/templeBellMotion';

const HAN = /[\u3400-\u9fff]/;

describe('古寺五步參拜：資料與順序', () => {
  it('五步依山門 → 常香爐 → 鐘樓 → 大本堂 → 納經所排列', () => {
    assert.deepEqual(TEMPLE_STEP_IDS, ['sanmon', 'censer', 'bellTower', 'hondo', 'nokyosho']);
    assert.deepEqual(TEMPLE_PILGRIMAGE_STEPS.map((step) => step.order), [1, 2, 3, 4, 5]);
    assert.equal(templeStep('sanmon').nameJa, '山門');
    assert.equal(templeStep('censer').nameJa, '常香炉');
    assert.equal(templeStep('bellTower').nameJa, '鐘楼');
    assert.equal(templeStep('hondo').nameJa, '本堂');
    assert.equal(templeStep('nokyosho').nameJa, '納経所');
    assert.equal(templeStep('sanmon').titleJa, '山門で一礼');
  });

  it('每一步都有對應的 3D 禮儀動作，且動作 ID 都合法', () => {
    assert.deepEqual(
      TEMPLE_PILGRIMAGE_STEPS.map((step) => step.gesture),
      ['bow', 'waveIncense', 'strikeBell', 'gassho', 'receiveSeal'],
    );
    for (const step of TEMPLE_PILGRIMAGE_STEPS) {
      assert.ok(isTempleGestureId(step.gesture), `${step.id} 的動作 ID 不合法`);
    }
  });

  it('山門教鳥居與山門之別、大本堂明確標註不可拍手', () => {
    assert.match(TEMPLE_SANMON_ETIQUETTE.contrastZh, /鳥居/);
    assert.match(TEMPLE_SANMON_ETIQUETTE.contrastZh, /山門/);
    assert.match(TEMPLE_SANMON_ETIQUETTE.thresholdZh, /門檻/);
    assert.match(TEMPLE_SANMON_ETIQUETTE.thresholdEn, /threshold/);
    assert.match(TEMPLE_GASSHO_ETIQUETTE.bodyZh, /拍手/);
    assert.match(TEMPLE_GASSHO_ETIQUETTE.clapEn, /No clapping/);
    assert.match(TEMPLE_GASSHO_ETIQUETTE.clapZh, /不/);
    assert.equal(HAN.test(TEMPLE_GASSHO_ETIQUETTE.clapEn), false);
  });

  it('常香爐與大本堂的日文祈福語收錄在步驟資料裡', () => {
    const censer = templeStep('censer');
    assert.ok(censer.phrases.some((phrase) => phrase.ja === '頭が良くなりますように'));
    assert.ok(censer.phrases.some((phrase) => phrase.ja === '体が丈夫になりますように'));
    assert.ok(templeStep('hondo').phrases.some((phrase) => phrase.ja.includes('合掌')));
    for (const step of TEMPLE_PILGRIMAGE_STEPS) {
      assert.ok(step.phrases.length > 0, `${step.id} 缺少日文祈福語`);
      for (const phrase of step.phrases) {
        assert.equal(HAN.test(phrase.en), false, `${phrase.ja} 的英文含中文`);
      }
    }
  });

  it('五步的感應圈都落在古寺島台內，而且彼此不重疊', () => {
    for (const step of TEMPLE_PILGRIMAGE_STEPS) {
      const anchor = TEMPLE_STEP_ANCHORS[step.id];
      assert.ok(insideTempleIsland(anchor.x, anchor.z), `${step.id} 的感應圈跑到島外`);
      assert.ok(templeIslandWalkable(anchor.x, anchor.z), `${step.id} 的感應圈踩不到`);
      assert.ok(anchor.x > TEMPLE_ISLAND.minX && anchor.x < TEMPLE_ISLAND.maxX);
    }
    const ids = TEMPLE_STEP_IDS;
    for (let i = 0; i < ids.length; i += 1) {
      for (let j = i + 1; j < ids.length; j += 1) {
        const a = TEMPLE_STEP_ANCHORS[ids[i]];
        const b = TEMPLE_STEP_ANCHORS[ids[j]];
        const distance = Math.hypot(a.x - b.x, a.z - b.z);
        // 相鄰的感應圈可以相接，但兩個落點不能重合，否則「最近者優先」會選錯地標。
        assert.ok(distance > Math.min(a.radius, b.radius), `${ids[i]} 與 ${ids[j]} 的落點太近`);
      }
    }
  });

  it('御朱印獎勵金幣寫在資料層，且五步全完成才可領', () => {
    assert.equal(TEMPLE_GOSHUIN_REWARD_COINS, 60);
    let completed: ReturnType<typeof completeTempleStep> = [];
    for (const id of TEMPLE_STEP_IDS.slice(0, 4)) completed = completeTempleStep(completed, id);
    assert.equal(templePilgrimageComplete(completed), false);
    completed = completeTempleStep(completed, 'nokyosho');
    assert.equal(templePilgrimageComplete(completed), true);
  });
});

describe('古剎島步驟狀態機', () => {
  it('五步感應圈全部落在古剎島台內，而且都在可行走地面上', () => {
    for (const step of TEMPLE_PILGRIMAGE_STEPS) {
      assert.ok(insideTempleIsland(step.anchor.x, step.anchor.z), `${step.id} 感應圈跑到島外`);
      assert.ok(templeIslandWalkable(step.anchor.x, step.anchor.z), `${step.id} 感應圈踩不到`);
      assert.ok(step.anchor.x >= TEMPLE_ISLAND.minX && step.anchor.x <= TEMPLE_ISLAND.maxX);
    }
  });

  it('步驟必須照順序完成，跳步與重複都不會改變進度', () => {
    assert.equal(nextTempleStep([]), 'sanmon');
    assert.equal(templeStepState('sanmon', []), 'current');
    assert.equal(templeStepState('hondo', []), 'locked');
    assert.deepEqual(completeTempleStep([], 'hondo'), []);
    assert.deepEqual(completeTempleStep([], 'sanmon'), ['sanmon']);
    assert.deepEqual(completeTempleStep(['sanmon'], 'sanmon'), ['sanmon']);
    assert.equal(templeStepState('sanmon', ['sanmon']), 'done');
    assert.equal(nextTempleStep(['sanmon']), 'censer');
    assert.equal(templeStepCount(['sanmon', 'censer']), 2);
    assert.equal(nextTempleStep(TEMPLE_STEP_IDS), null);
  });
});

describe('3D 禮儀動作：鞠躬、撥煙、撞鐘、合掌、領印', () => {
  it('每個動作都從 0 抬到 1 再回到 0，不會停在鞠躬姿勢', () => {
    for (const id of Object.keys(TEMPLE_GESTURES) as Array<keyof typeof TEMPLE_GESTURES>) {
      const spec = TEMPLE_GESTURES[id];
      assert.equal(templeGestureWeight(id, 0), 0);
      assert.ok(templeGestureWeight(id, spec.seconds * 0.5) > 0.9, `${id} 中段沒有抬滿`);
      assert.equal(templeGestureWeight(id, spec.seconds), 0);
      assert.equal(templeGestureFrame(id, spec.seconds).playing, false);
    }
  });

  it('撥煙動作來回擺動、合掌動作雙手對稱且身體前傾', () => {
    const wave = TEMPLE_GESTURES.waveIncense;
    const first = templeGestureFrame('waveIncense', wave.riseSeconds * 0.8).armAngle;
    const later = templeGestureFrame('waveIncense', wave.seconds * 0.6).armAngle;
    assert.notEqual(first, later, '撥煙必須一撥一撥地擺動');
    const gassho = templeGestureFrame('gassho', TEMPLE_GESTURES.gassho.riseSeconds * 2);
    // 合掌是雙臂往中線內收、掌心在胸口正前方相貼：手臂轉過肩線（|z| > 90°），
    // 手掌高度留在肩線以下，不會再現高舉雙手歡呼的姿態。
    assert.ok(Math.abs(gassho.armAngle) > Math.PI / 2, '合掌時雙臂要收向身體中線');
    assert.ok(gassho.hand.y < 0, '合掌時手掌不可高舉過肩');
    assert.ok(gassho.bodyPitch > 0, '合掌要微微前傾鞠躬');
    assert.equal(TEMPLE_GESTURES.gassho.sweeps, 0, '合掌是靜靜的，不擺動');
  });

  it('頁面排定的動作長度與引擎一致', () => {
    for (const id of Object.keys(TEMPLE_GESTURES) as Array<keyof typeof TEMPLE_GESTURES>) {
      assert.equal(templeGestureMillis(id), Math.round(TEMPLE_GESTURES[id].seconds * 1000));
      assert.ok(templeGestureMillis(id) >= 1200);
    }
  });

  it('動作特寫視窗 2.8 秒，蓋得住最長的撥煙與合掌動作', () => {
    assert.equal(TEMPLE_GESTURE_FOCUS_SECONDS, 2.8);
    assert.equal(templeGestureFocusMillis(), 2800);
    for (const id of Object.keys(TEMPLE_GESTURES) as Array<keyof typeof TEMPLE_GESTURES>) {
      assert.ok(
        TEMPLE_GESTURE_FOCUS_SECONDS >= TEMPLE_GESTURES[id].seconds,
        `${id} 的動作比彈窗收合時間還長，玩家會看不到後半段`,
      );
    }
  });
});

describe('108 除夜鐘：百八煩惱淨化快問快答', () => {
  it('十題精華版涵蓋神社 vs 寺廟常識與煩惱情緒單字', () => {
    assert.equal(TEMPLE_BELL_QUESTIONS.length, 10);
    assert.ok(TEMPLE_BELL_QUESTIONS.some((question) => question.category === 'culture'));
    assert.ok(TEMPLE_BELL_QUESTIONS.some((question) => question.category === 'bonnou'));
    for (const ja of ['迷い', '焦り', '執着', '嫉妬', '怠け心']) {
      assert.ok(TEMPLE_BONNOU_WORDS.some((word) => word.ja === ja), `缺少煩惱詞 ${ja}`);
    }
    for (const question of TEMPLE_BELL_QUESTIONS) {
      assert.equal(question.options.length, 4);
      assert.ok(question.options.some((option) => option.id === question.answerId));
      assert.ok(question.promptEn.length > 0);
      assert.ok(question.hintEn.length > 0);
    }
  });

  it('答對一題撞一次鐘並推進進度，十題答完停在 107/108', () => {
    let state = createTempleBellQuestState();
    for (let index = 0; index < TEMPLE_BELL_QUESTIONS.length; index += 1) {
      const question = TEMPLE_BELL_QUESTIONS[state.questionIndex];
      const before = state.strikeToken;
      const result = answerTempleBellQuestion(state, question.answerId);
      assert.equal(result.correct, true);
      assert.equal(result.struck, true);
      assert.equal(result.state.strikeToken, before + 1, '答對必須撞鐘一次');
      state = result.state;
      if (index < TEMPLE_BELL_QUESTIONS.length - 1) state = advanceTempleBellQuestion(state);
    }
    assert.equal(state.quizProgress, TEMPLE_BELL.quizTarget);
    assert.equal(state.quizProgress, 107);
    assert.equal(state.awaitingFinalStrike, true);
    assert.equal(templeBellQuizProgress(0), 0);
    assert.equal(templeBellQuizProgress(10), 107);
  });

  it('答錯不撞鐘也不推進，重複作答不會重複撞鐘', () => {
    const state = createTempleBellQuestState();
    const question = TEMPLE_BELL_QUESTIONS[0];
    const wrong = question.options.find((option) => option.id !== question.answerId)?.id ?? 'x';
    const wrongResult = answerTempleBellQuestion(state, wrong);
    assert.equal(wrongResult.correct, false);
    assert.equal(wrongResult.struck, false);
    assert.equal(wrongResult.state.strikeToken, 0);
    assert.equal(wrongResult.state.quizProgress, 0);
    const right = answerTempleBellQuestion(wrongResult.state, question.answerId);
    assert.equal(right.struck, true);
    const again = answerTempleBellQuestion(right.state, question.answerId);
    assert.equal(again.struck, false);
    assert.equal(again.state.strikeToken, right.state.strikeToken);
  });

  it('第 108 下留給玩家親手敲，敲完百八煩惱盡淨', () => {
    let state = { ...createTempleBellQuestState(), correctCount: 10, quizProgress: 107, awaitingFinalStrike: true };
    const token = state.strikeToken;
    state = strikeTempleBellFinal(state);
    assert.equal(state.quizProgress, TEMPLE_BELL.total);
    assert.equal(state.purified, true);
    assert.equal(state.awaitingFinalStrike, false);
    assert.equal(state.strikeToken, token + 1);
    assert.equal(strikeTempleBellFinal(state).strikeToken, state.strikeToken, '淨化後不會再敲第 109 下');
  });
});

describe('108 除夜鐘：親手連敲與隱藏彩蛋', () => {
  it('每敲一下消散一個日文煩惱詞，滿 108 下解鎖稱號與 108 金幣', () => {
    let state = createTempleBellQuestState();
    state = setTempleBellMode(state, 'hand');
    assert.equal(state.mode, 'hand');
    for (let stroke = 1; stroke <= TEMPLE_BELL.handTarget; stroke += 1) {
      state = strikeTempleBellByHand(state);
      assert.ok(state.lastWordJa.length > 0, `第 ${stroke} 下沒有消散煩惱詞`);
    }
    assert.equal(state.handStrikes, 108);
    assert.equal(templeBellDisplayProgress(state), 108);
    assert.equal(state.asceticUnlocked, true);
    const reward = claimTempleBellHandReward(state);
    assert.equal(reward.coins, TEMPLE_BELL.handRewardCoins);
    assert.equal(reward.coins, 108);
    state = reward.state;
    const again = claimTempleBellHandReward(state);
    assert.equal(again.coins, 0, '獎勵只能領一次');
    assert.match(TEMPLE_BELL.titleZh, /除夜苦行僧/);
  });

  it('連敲超過 108 下仍可繼續敲，但次數與獎勵都不再累加', () => {
    let state = { ...createTempleBellQuestState(), handStrikes: 108, asceticUnlocked: true };
    state = strikeTempleBellByHand(state);
    assert.equal(state.handStrikes, 108);
    assert.equal(state.asceticUnlocked, true);
    assert.equal(claimTempleBellHandReward(state).coins, 108);
  });
});

describe('撞鐘動畫與聲波光環', () => {
  it('撞木先往後蓄力再撞上鐘面，撞到之後梵鐘開始阻尼振盪', () => {
    const charge = templeBellSwing(TEMPLE_BELL_SWING.chargeSeconds * 0.9);
    assert.ok(charge.striker < 0, '蓄力時撞木往後擺');
    assert.equal(charge.struck, false);
    const hit = templeBellSwing(TEMPLE_BELL_SWING.chargeSeconds + TEMPLE_BELL_SWING.hitSeconds * 0.95);
    assert.ok(hit.striker > 0, '撞擊瞬間撞木向前');
    const after = templeBellSwing(TEMPLE_BELL_SWING.chargeSeconds + TEMPLE_BELL_SWING.hitSeconds + 0.1);
    assert.equal(after.struck, true);
    assert.notEqual(after.bell, 0, '梵鐘被撞後必須擺動');
    assert.equal(templeBellSwing(TEMPLE_BELL_SWING_SECONDS).done, true);
    assert.deepEqual(templeBellSwing(-1), { striker: 0, bell: 0, struck: false, done: false });
  });

  it('每次敲鐘由鐘身向外擴散三圈暖金色聲波光環', () => {
    assert.equal(TEMPLE_BELL_WAVE.ringCount, 3);
    assert.equal(TEMPLE_BELL_WAVE.color, '#FFB84D');
    const rings = templeBellWaveRings(0.5);
    assert.equal(rings.length, 3);
    assert.ok(rings[0].radius > rings[1].radius, '第一圈跑在最前面');
    assert.ok(rings[0].opacity < TEMPLE_BELL_WAVE.startOpacity, '光環要淡出');
    assert.equal(templeBellWaveActive(0.2), true);
    assert.equal(templeBellWaveActive(TEMPLE_BELL_WAVE.seconds + 1), false);
    assert.deepEqual(templeBellWaveRings(-1).map((ring) => ring.visible), [false, false, false]);
  });
});

describe('古寺參拜文案：中英日三語零殘留', () => {
  it('英文版沒有中文殘留，中文版每個欄位都有內容', () => {
    for (const value of Object.values(TEMPLE_RITUAL_COPY.en)) {
      assert.equal(HAN.test(value), false, `英文文案殘留中文：${value}`);
    }
    for (const value of Object.values(TEMPLE_RITUAL_COPY['zh-TW'])) {
      assert.ok(value.length > 0);
    }
    assert.match(TEMPLE_RITUAL_COPY['zh-TW'].noClapBadge, /不/);
  });
});

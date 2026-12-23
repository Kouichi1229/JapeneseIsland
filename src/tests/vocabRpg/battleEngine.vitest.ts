import { describe, expect, it } from 'vitest';
import {
  correctDamage,
  createBattleState,
  healInBattle,
  isUltimateReady,
  resolveAnswer,
  resolveUltimate,
  reviveBattle,
  reviveCost,
  usePurifyingWhisk,
} from '../../utils/vocabRpg/battleEngine';
import { resolveBattleSetup } from '../../utils/vocabRpg/equipment';
import { computeStageReward, splitRetreatReward, starRating } from '../../utils/vocabRpg/rewards';
import type { VocabRpgBattleSetup, VocabRpgBattleState } from '../../utils/vocabRpg/types';

const defaultSetup: VocabRpgBattleSetup = resolveBattleSetup({ weaponId: 'wooden_ema', talismanId: null }, 100);

function answerCorrect(state: VocabRpgBattleState, elapsedMs = 1000) {
  return resolveAnswer(state, defaultSetup, { correct: true, elapsedMs, wordId: 'n5-001' });
}

function answerWrong(state: VocabRpgBattleState, wordId = 'n5-002') {
  return resolveAnswer(state, defaultSetup, { correct: false, elapsedMs: 9000, wordId, timedOut: true });
}

describe('傷害與連擊公式', () => {
  it('基礎答對 25 點傷害，Combo +1、蓄力 +1', () => {
    const state = createBattleState(defaultSetup);
    const result = answerCorrect(state, 5000);
    expect(result.damageDealt).toBe(25);
    expect(result.state.combo).toBe(1);
    expect(result.state.gauge).toBe(1);
    expect(result.state.enemyHp).toBe(75);
    expect(result.critical).toBe(false);
  });

  it('4 秒內作答觸發會心一擊（×1.3）', () => {
    const state = createBattleState(defaultSetup);
    const result = answerCorrect(state, 3999);
    expect(result.critical).toBe(true);
    expect(result.damageDealt).toBe(33);
  });

  it('Combo ≥ 3 進入 Fever（×1.2），與會心疊乘', () => {
    expect(correctDamage(1000, 3)).toEqual({ damage: 39, critical: true, fever: true });
    expect(correctDamage(5000, 3)).toEqual({ damage: 30, critical: false, fever: true });
    expect(correctDamage(5000, 2)).toEqual({ damage: 25, critical: false, fever: false });
  });

  it('連續答對會累積 maxCombo 與蓄力上限', () => {
    let state = createBattleState(defaultSetup);
    for (let i = 0; i < 6; i += 1) state = answerCorrect(state, 5000).state;
    expect(state.combo).toBe(6);
    expect(state.maxCombo).toBe(6);
    expect(state.gauge).toBe(defaultSetup.gaugeMax);
  });
});

describe('答錯懲罰與替身術', () => {
  it('答錯扣 20 元氣、Combo 與蓄力清空，並記錄錯題', () => {
    let state = createBattleState(defaultSetup);
    state = answerCorrect(state, 5000).state;
    state = answerCorrect(state, 5000).state;
    const result = answerWrong(state, 'n5-005');
    expect(result.playerDamage).toBe(20);
    expect(result.state.playerHp).toBe(80);
    expect(result.state.combo).toBe(0);
    expect(result.state.gauge).toBe(0);
    expect(result.state.wrongWordIds).toEqual(['n5-005']);
    expect(result.state.wrongCount).toBe(1);
  });

  it('白狐面具替身術保留 Combo 與蓄力，且不扣元氣', () => {
    const foxSetup = resolveBattleSetup({ weaponId: 'fox_mask', talismanId: null }, 100);
    let state = createBattleState(foxSetup);
    state = resolveAnswer(state, foxSetup, { correct: true, elapsedMs: 1000, wordId: 'n5-001' }).state;
    state = resolveAnswer(state, foxSetup, { correct: true, elapsedMs: 1000, wordId: 'n5-002' }).state;
    const result = resolveAnswer(state, foxSetup, { correct: false, elapsedMs: 9000, wordId: 'n5-003' });
    expect(result.substituteConsumed).toBe(true);
    expect(result.playerDamage).toBe(0);
    expect(result.state.combo).toBe(2);
    expect(result.state.gauge).toBe(2);
    expect(result.state.substitutesLeft).toBe(0);
  });

  it('神明御幣讓答錯傷害加倍（-40）', () => {
    const goheiSetup = resolveBattleSetup({ weaponId: 'wooden_ema', talismanId: 'sacred_gohei' }, 100);
    const result = resolveAnswer(createBattleState(goheiSetup), goheiSetup, {
      correct: false,
      elapsedMs: 9000,
      wordId: 'n5-010',
    });
    expect(result.playerDamage).toBe(40);
    expect(result.state.playerHp).toBe(60);
  });

  it('元氣歸零進入 defeated，且錯題不重複記錄', () => {
    let state = createBattleState(defaultSetup);
    for (let i = 0; i < 5; i += 1) state = answerWrong(state, 'n5-007').state;
    expect(state.status).toBe('defeated');
    expect(state.playerHp).toBe(0);
    expect(state.wrongWordIds).toEqual(['n5-007']);
  });
});

describe('言靈奧義', () => {
  it('蓄力未滿時無法施放', () => {
    const state = createBattleState(defaultSetup);
    expect(isUltimateReady(state, defaultSetup)).toBe(false);
    expect(resolveUltimate(state, defaultSetup).damageDealt).toBe(0);
  });

  it('集滿 5 格造成 80 點真實傷害並清空蓄力', () => {
    const state = { ...createBattleState(defaultSetup), gauge: 5 };
    const result = resolveUltimate(state, defaultSetup);
    expect(result.damageDealt).toBe(80);
    expect(result.state.enemyHp).toBe(20);
    expect(result.state.gauge).toBe(0);
  });

  it('祭典千燈籠奧義傷害翻倍且可擊破首領護盾血量', () => {
    const lanternSetup = resolveBattleSetup({ weaponId: 'festival_lanterns', talismanId: null }, 250);
    const state = { ...createBattleState(lanternSetup), gauge: lanternSetup.gaugeMax };
    const result = resolveUltimate(state, lanternSetup);
    expect(result.damageDealt).toBe(160);
    expect(result.state.enemyHp).toBe(90);
    expect(lanternSetup.syncsNotebookOnUltimate).toBe(true);
  });

  it('金箔摺扇只需 4 格即可施放', () => {
    const fanSetup = resolveBattleSetup({ weaponId: 'gold_fan', talismanId: null }, 100);
    expect(fanSetup.gaugeMax).toBe(4);
    const state = { ...createBattleState(fanSetup), gauge: 4 };
    expect(isUltimateReady(state, fanSetup)).toBe(true);
  });
});

describe('戰敗復活與補給', () => {
  it('復活恢復 50% 元氣、保留妖怪殘血、Combo 歸零', () => {
    const defeated: VocabRpgBattleState = {
      ...createBattleState(defaultSetup),
      status: 'defeated',
      playerHp: 0,
      enemyHp: 40,
      combo: 4,
      gauge: 3,
    };
    const revived = reviveBattle(defeated, defaultSetup);
    expect(revived.status).toBe('active');
    expect(revived.playerHp).toBe(50);
    expect(revived.enemyHp).toBe(40);
    expect(revived.combo).toBe(0);
    expect(revived.gauge).toBe(0);
    expect(revived.revives).toBe(1);
  });

  it('首場復活 100 金幣，第二場 150 金幣', () => {
    expect(reviveCost(0)).toBe(100);
    expect(reviveCost(1)).toBe(150);
  });

  it('未戰敗時呼叫復活不會改變狀態', () => {
    const state = createBattleState(defaultSetup);
    expect(reviveBattle(state, defaultSetup)).toBe(state);
  });

  it('抹茶大福恢復 30 元氣但不超過上限', () => {
    const state = { ...createBattleState(defaultSetup), playerHp: 90 };
    expect(healInBattle(state, defaultSetup, 30).playerHp).toBe(100);
    expect(healInBattle({ ...state, playerHp: 30 }, defaultSetup, 30).playerHp).toBe(60);
  });

  it('明鏡止水茶筅每場只能使用一次，沒有護符則無效', () => {
    const whiskSetup = resolveBattleSetup({ weaponId: 'wooden_ema', talismanId: 'purifying_whisk' }, 100);
    const state = createBattleState(whiskSetup);
    const once = usePurifyingWhisk(state, whiskSetup);
    expect(once.optionRemoved).toBe(true);
    expect(usePurifyingWhisk(once, whiskSetup).optionRemoved).toBe(true);
    expect(usePurifyingWhisk(state, defaultSetup).optionRemoved).toBe(false);
  });

  it('開運御神籤讓開場自帶 2 連擊與 2 格蓄力', () => {
    const setup = resolveBattleSetup(
      { weaponId: 'wooden_ema', talismanId: null, consumableId: 'lucky_omikuji' },
      100,
    );
    const state = createBattleState(setup);
    expect(state.combo).toBe(2);
    expect(state.gauge).toBe(2);
  });
});

describe('結算獎勵', () => {
  const baseReward = {
    enemyMaxHp: 100,
    correctCount: 4,
    wrongCount: 0,
    reachedFever: false,
    retreated: false,
    isBoss: false,
    goldBonus: 0,
    rewardMultiplier: 1,
  };

  it('一般關卡金幣 = 基礎 60 + 每題 5 金幣', () => {
    expect(computeStageReward(baseReward).gold).toBe(80);
    expect(computeStageReward(baseReward).exp).toBe(48);
  });

  it('零失誤 3 星、失誤 ≤ 2 題 2 星、其餘 1 星', () => {
    expect(starRating(0)).toBe(3);
    expect(starRating(2)).toBe(2);
    expect(starRating(3)).toBe(1);
    expect(computeStageReward({ ...baseReward, wrongCount: 0 }).perfect).toBe(true);
  });

  it('Fever 通關搭配招財貓小判鈴 +40% 金幣', () => {
    const normal = computeStageReward({ ...baseReward, reachedFever: true }).gold;
    const boosted = computeStageReward({ ...baseReward, reachedFever: true, goldBonus: 0.4 }).gold;
    expect(boosted).toBe(Math.round(normal * 1.4));
  });

  it('首領戰基礎金幣較高，神明御幣讓金幣翻倍', () => {
    const boss = computeStageReward({ ...baseReward, isBoss: true }).gold;
    expect(boss).toBe(170);
    expect(computeStageReward({ ...baseReward, rewardMultiplier: 2 }).gold).toBe(160);
  });

  it('撤退只保留 50%，錯題特訓可領回另一半', () => {
    const reward = computeStageReward(baseReward);
    const retreat = computeStageReward({ ...baseReward, retreated: true });
    expect(retreat.gold).toBe(Math.round(reward.gold * 0.5));
    const { upfront, pending } = splitRetreatReward(reward);
    expect(upfront.gold + pending.gold).toBe(reward.gold);
    expect(pending.gold).toBeGreaterThan(0);
  });
});

/**
 * 戰鬥狀態機（PRD 3.2／3.3）。
 *
 * 純函式 reducer：輸入當前狀態與一次作答結果，輸出新的狀態與演出數值
 * （傷害、會心、Fever、反擊、奧義、復活）。UI 只負責播放。
 */
import {
  BASE_DAMAGE,
  CRIT_MULTIPLIER,
  CRIT_WINDOW_MS,
  FEVER_COMBO_THRESHOLD,
  FEVER_MULTIPLIER,
  FIRST_REVIVE_COST,
  REVIVE_COST_STEP,
  REVIVE_HP_RATIO,
} from '../../../data/vocabRpg/constants';
import type {
  VocabRpgAnswerInput,
  VocabRpgAnswerResolution,
  VocabRpgBattleSetup,
  VocabRpgBattleState,
  VocabRpgUltimateResolution,
} from '../types';

export function createBattleState(setup: VocabRpgBattleSetup): VocabRpgBattleState {
  return {
    status: 'active',
    playerHp: setup.playerMaxHp,
    enemyHp: setup.enemyMaxHp,
    combo: setup.startingCombo,
    maxCombo: setup.startingCombo,
    gauge: Math.min(setup.gaugeMax, setup.startingGauge),
    questionIndex: 0,
    correctCount: 0,
    wrongCount: 0,
    wrongWordIds: [],
    substitutesLeft: setup.substitutes,
    revives: 0,
    optionRemoved: false,
  };
}

/** 一般答對傷害：25 ×（4 秒內會心 1.3）×（Fever 1.2），四捨五入。 */
export function correctDamage(elapsedMs: number, combo: number): { damage: number; critical: boolean; fever: boolean } {
  const critical = elapsedMs <= CRIT_WINDOW_MS;
  const fever = combo >= FEVER_COMBO_THRESHOLD;
  let damage = BASE_DAMAGE;
  if (critical) damage *= CRIT_MULTIPLIER;
  if (fever) damage *= FEVER_MULTIPLIER;
  return { damage: Math.round(damage), critical, fever };
}

function registerWrongWord(state: VocabRpgBattleState, wordId: string): string[] {
  return state.wrongWordIds.includes(wordId) ? state.wrongWordIds : [...state.wrongWordIds, wordId];
}

export function resolveAnswer(
  state: VocabRpgBattleState,
  setup: VocabRpgBattleSetup,
  input: VocabRpgAnswerInput,
): VocabRpgAnswerResolution {
  const nextQuestionIndex = state.questionIndex + 1;

  if (input.correct) {
    const combo = state.combo + 1;
    const { damage, critical, fever } = correctDamage(input.elapsedMs, combo);
    const gaugeGained = Math.min(setup.gaugeMax - state.gauge, 1);
    const enemyHp = Math.max(0, state.enemyHp - damage);
    const nextState: VocabRpgBattleState = {
      ...state,
      combo,
      maxCombo: Math.max(state.maxCombo, combo),
      gauge: Math.min(setup.gaugeMax, state.gauge + 1),
      questionIndex: nextQuestionIndex,
      correctCount: state.correctCount + 1,
      enemyHp,
      status: enemyHp <= 0 ? 'victory' : state.status,
    };
    return {
      state: nextState,
      damageDealt: damage,
      critical,
      fever,
      playerDamage: 0,
      substituteConsumed: false,
      gaugeGained,
      victory: enemyHp <= 0,
      defeated: false,
    };
  }

  const substituteConsumed = state.substitutesLeft > 0;
  const playerHpRaw = state.playerHp - setup.mistakePenalty;
  const nextState: VocabRpgBattleState = {
    ...state,
    playerHp: substituteConsumed ? state.playerHp : Math.max(0, playerHpRaw),
    combo: substituteConsumed ? state.combo : 0,
    gauge: substituteConsumed ? state.gauge : 0,
    questionIndex: nextQuestionIndex,
    wrongCount: state.wrongCount + 1,
    wrongWordIds: registerWrongWord(state, input.wordId),
    substitutesLeft: substituteConsumed ? state.substitutesLeft - 1 : state.substitutesLeft,
    status: !substituteConsumed && playerHpRaw <= 0 ? 'defeated' : state.status,
  };
  return {
    state: nextState,
    damageDealt: 0,
    critical: false,
    fever: false,
    playerDamage: substituteConsumed ? 0 : setup.mistakePenalty,
    substituteConsumed,
    gaugeGained: 0,
    victory: false,
    defeated: nextState.status === 'defeated',
  };
}

export function isUltimateReady(state: VocabRpgBattleState, setup: VocabRpgBattleSetup): boolean {
  return state.status === 'active' && state.gauge >= setup.gaugeMax;
}

/** 奧義：80（千燈籠 160）點無視防禦真實傷害，並清空蓄力。 */
export function resolveUltimate(
  state: VocabRpgBattleState,
  setup: VocabRpgBattleSetup,
): VocabRpgUltimateResolution {
  if (!isUltimateReady(state, setup)) {
    return { state, damageDealt: 0, victory: false };
  }
  const damage = setup.ultimateDamage;
  const enemyHp = Math.max(0, state.enemyHp - damage);
  const nextState: VocabRpgBattleState = {
    ...state,
    enemyHp,
    gauge: 0,
    status: enemyHp <= 0 ? 'victory' : state.status,
  };
  return { state: nextState, damageDealt: damage, victory: enemyHp <= 0 };
}

/** 茶屋急救費用：首場 100，之後每多一場 +50。 */
export function reviveCost(revives: number): number {
  return FIRST_REVIVE_COST + Math.max(0, revives) * REVIVE_COST_STEP;
}

/** 原地復活：恢復 50% 元氣、保留妖怪殘血、Combo 歸零。 */
export function reviveBattle(state: VocabRpgBattleState, setup: VocabRpgBattleSetup): VocabRpgBattleState {
  if (state.status !== 'defeated') return state;
  return {
    ...state,
    status: 'active',
    playerHp: Math.round(setup.playerMaxHp * REVIVE_HP_RATIO),
    combo: 0,
    gauge: 0,
    revives: state.revives + 1,
  };
}

/** 抹茶大福：戰鬥中恢復元氣（不超過上限，且僅在 active 狀態可用）。 */
export function healInBattle(state: VocabRpgBattleState, setup: VocabRpgBattleSetup, amount: number): VocabRpgBattleState {
  if (state.status !== 'active' || amount <= 0) return state;
  return { ...state, playerHp: Math.min(setup.playerMaxHp, state.playerHp + amount) };
}

/** 明鏡止水茶筅：每場限一次，剔除當前題目的一個錯誤選項。 */
export function usePurifyingWhisk(state: VocabRpgBattleState, setup: VocabRpgBattleSetup): VocabRpgBattleState {
  if (!setup.canRemoveOption || state.optionRemoved || state.status !== 'active') return state;
  return { ...state, optionRemoved: true };
}

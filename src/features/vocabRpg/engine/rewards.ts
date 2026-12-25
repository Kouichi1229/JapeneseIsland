/**
 * 結算獎勵與星數（PRD 3.3／4.2）。純函式。
 */
import {
  EXP_PER_CORRECT,
  GOLD_BOSS_BASE,
  GOLD_PER_CORRECT,
  GOLD_STAGE_BASE,
  RETREAT_REWARD_RATIO,
  STAR_TWO_MAX_MISTAKES,
} from '../../../data/vocabRpg/constants';
import type { VocabRpgReward, VocabRpgRewardInput } from '../types';

/** 星數：零失誤 3 星、失誤 ≤ 2 題 2 星、其餘 1 星。 */
export function starRating(wrongCount: number): number {
  if (wrongCount <= 0) return 3;
  if (wrongCount <= STAR_TWO_MAX_MISTAKES) return 2;
  return 1;
}

export function computeStageReward(input: VocabRpgRewardInput): VocabRpgReward {
  const base = input.isBoss ? GOLD_BOSS_BASE : GOLD_STAGE_BASE;
  const goldRaw = (base + input.correctCount * GOLD_PER_CORRECT) * input.rewardMultiplier;
  const withFever = goldRaw * (input.reachedFever ? 1 + input.goldBonus : 1);
  const withRetreat = withFever * (input.retreated ? RETREAT_REWARD_RATIO : 1);
  const expRaw = input.correctCount * EXP_PER_CORRECT * input.rewardMultiplier * (input.retreated ? RETREAT_REWARD_RATIO : 1);
  return {
    gold: Math.round(withRetreat),
    exp: Math.round(expRaw),
    stars: starRating(input.wrongCount),
    perfect: input.wrongCount === 0,
  };
}

/** 撤退時先發 50%，錯題特訓答對後補發剩下的 50%。 */
export function splitRetreatReward(reward: VocabRpgReward): { upfront: VocabRpgReward; pending: VocabRpgReward } {
  const upfrontGold = Math.round(reward.gold * RETREAT_REWARD_RATIO);
  const upfrontExp = Math.round(reward.exp * RETREAT_REWARD_RATIO);
  return {
    upfront: { ...reward, gold: upfrontGold, exp: upfrontExp },
    pending: { ...reward, gold: reward.gold - upfrontGold, exp: reward.exp - upfrontExp },
  };
}

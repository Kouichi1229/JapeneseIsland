/**
 * 抽題規則（純函式）。
 *
 * 一輪 8 題：四個助詞組各抽 2 題、題目不得重複，且鯨魚擱淺題（q4）必出
 * ——q4 固定由 に／で 組抽中，該組再抽 1 題補滿 2 題。
 * 再來一輪會避開上一輪出過的題目（至少換掉 2 題），每題選項也各自打亂順序。
 * 亂數來源可注入，測試以固定 seed 驗證抽題結果。
 */

import {
  PARTICLE_GAME_GROUPS,
  PARTICLE_WHALE_QUESTION_ID,
  type ParticleChoice,
  type ParticleGameQuestion,
} from '../../../data/particleGameQuestions';
import { PARTICLE_GROUP_QUOTA, PARTICLE_MIN_FRESH_QUESTIONS, PARTICLE_ROUND_SIZE } from '../constants';

export type ParticleRandomSource = () => number;

export function shuffleWithRandom<T>(items: readonly T[], random: ParticleRandomSource): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export interface ParticleRoundQuestion extends ParticleGameQuestion {
  /** 本輪顯示的選項順序：內容與 choices 相同，每題獨立隨機打亂。 */
  displayChoices: readonly ParticleChoice[];
}

export interface BuildParticleRoundOptions {
  /** 預設 Math.random；測試可注入固定 seed。 */
  random?: ParticleRandomSource;
  /** 上一輪的出題順序；新一輪至少換掉 2 題，出題順序必然不同。 */
  previousQuestionIds?: readonly string[];
}

/**
 * 抽出本輪 8 題（已打亂出題順序）。
 * 題庫不足或鯨魚題缺席時直接拋錯，避免開出一輪不完整的遊戲。
 */
export function buildParticleRound(
  bank: readonly ParticleGameQuestion[],
  options: BuildParticleRoundOptions = {},
): ParticleRoundQuestion[] {
  const random = options.random ?? Math.random;
  const previousIds = options.previousQuestionIds ?? [];
  const previousSet = new Set(previousIds);
  const whale = bank.find((question) => question.id === PARTICLE_WHALE_QUESTION_ID);
  if (!whale) throw new Error(`Particle round requires the whale question ${PARTICLE_WHALE_QUESTION_ID}.`);

  const picked: ParticleGameQuestion[] = [whale];
  for (const group of PARTICLE_GAME_GROUPS) {
    const pool = bank.filter((question) => question.group === group && question.id !== whale.id);
    const quota = PARTICLE_GROUP_QUOTA - (whale.group === group ? 1 : 0);
    // 先排上一輪沒出過的題目，配額不足才回頭重用舊題。
    const fresh = shuffleWithRandom(pool.filter((question) => !previousSet.has(question.id)), random);
    const reused = shuffleWithRandom(pool.filter((question) => previousSet.has(question.id)), random);
    if (fresh.length + reused.length < quota) {
      throw new Error(`Particle group ${group} needs at least ${PARTICLE_GROUP_QUOTA} questions.`);
    }
    picked.push(...[...fresh, ...reused].slice(0, quota));
  }

  if (picked.length !== PARTICLE_ROUND_SIZE) {
    throw new Error(`Particle round must contain ${PARTICLE_ROUND_SIZE} questions, got ${picked.length}.`);
  }
  if (new Set(picked.map((question) => question.id)).size !== picked.length) {
    throw new Error('Particle round contains duplicate questions.');
  }
  const freshCount = picked.filter((question) => !previousSet.has(question.id)).length;
  if (previousIds.length > 0 && freshCount < PARTICLE_MIN_FRESH_QUESTIONS) {
    throw new Error(`Particle round must replace at least ${PARTICLE_MIN_FRESH_QUESTIONS} questions.`);
  }

  return shuffleWithRandom(picked, random).map((question) => ({
    ...question,
    displayChoices: shuffleWithRandom(question.choices, random),
  }));
}

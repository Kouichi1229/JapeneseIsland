/**
 * 計分與答題紀錄（純函式）。
 *
 * 第一次答對 10 分／10 金幣，第二次答對 5 分／5 金幣；金幣在結算時一次發放。
 * 只有「選到 acceptedChoices」的助詞才會查 grammarByChoice 點亮文法，
 * を／へ 沒有對應條目時 grammarId 為 null，答對只給分數與金幣。
 */

import type {
  ParticleChoice,
  ParticleGameQuestion,
  ParticleGameSceneId,
} from '../../../data/particleGameQuestions';
import {
  PARTICLE_FIRST_TRY_SCORE,
  PARTICLE_SECOND_TRY_SCORE,
} from '../constants';

export type ParticleAttemptNumber = 1 | 2;

export interface ParticleAnswerScore {
  score: number;
  coins: number;
}

export function scoreParticleAnswer(attempt: ParticleAttemptNumber): ParticleAnswerScore {
  const value = attempt === 1 ? PARTICLE_FIRST_TRY_SCORE : PARTICLE_SECOND_TRY_SCORE;
  return { score: value, coins: value };
}

export interface ParticleAnswerRecord {
  questionId: string;
  choice: ParticleChoice;
  /** 第幾次作答答對（1 = 第一次就對）。 */
  attempt: ParticleAttemptNumber;
  score: number;
  coins: number;
  grammarId: string | null;
  sceneId: ParticleGameSceneId;
}

export function isParticleChoiceAccepted(
  question: ParticleGameQuestion,
  choice: ParticleChoice,
): boolean {
  return question.acceptedChoices.includes(choice);
}

/** 只有答對的助詞才可能點亮文法；本島沒有條目時回傳 null。 */
export function resolveParticleGrammarId(
  question: ParticleGameQuestion,
  choice: ParticleChoice,
): string | null {
  if (!isParticleChoiceAccepted(question, choice)) return null;
  return question.grammarByChoice[choice] ?? null;
}

export function recordParticleCorrectAnswer(
  question: ParticleGameQuestion,
  choice: ParticleChoice,
  attempt: ParticleAttemptNumber,
): ParticleAnswerRecord {
  const sceneId = question.correctSceneIds[choice];
  if (!sceneId) throw new Error(`Question ${question.id} has no correct scene for ${choice}.`);
  const { score, coins } = scoreParticleAnswer(attempt);
  return {
    questionId: question.id,
    choice,
    attempt,
    score,
    coins,
    grammarId: resolveParticleGrammarId(question, choice),
    sceneId,
  };
}

/**
 * 單字冒險島的戰鬥結算 reducer（純函式，不引入 React／瀏覽器 API）。
 *
 * 規則集中在這裡，UI 只負責把結算結果接到金幣、存檔、錯題本與結算面板：
 * - 勝利取「既有最高星數」與本場星數的較大值，重打不會掉星。
 * - 撤退把一半獎勵暫存在 `pendingReward`，由錯題特訓領回。
 * - 錯題淨化戰只移除「這次答對」的單字，答錯的仍留在錯題清單。
 */
import { chapterPool, chapterReview } from '../../../data/vocabRpg/chapters';
import { generateQuestions } from '../../../utils/vocabRpg/questionGenerator';
import { withWrongWords, withoutWrongWords } from '../../../utils/vocabRpg/storage';
import type {
  VocabQuestion,
  VocabRpgLocaleCode,
  VocabRpgReward,
  VocabRpgSaveData,
  VocabRpgStageDef,
} from '../../../utils/vocabRpg/types';

export interface VocabRpgBattleOutcome {
  kind: 'victory' | 'retreat';
  /** 立即入帳的獎勵（撤退時已折半）。 */
  reward: VocabRpgReward;
  /** 撤退時暫存、由錯題特訓領回的另一半。 */
  pendingReward?: VocabRpgReward;
  wrongWordIds: string[];
  lanternSync: boolean;
}

export interface BattleSettlementInput {
  save: VocabRpgSaveData;
  stage: VocabRpgStageDef;
  questions: readonly VocabQuestion[];
  outcome: VocabRpgBattleOutcome;
  locale: VocabRpgLocaleCode;
}

export interface BattleSettlement {
  save: VocabRpgSaveData;
  /** 立刻入帳的金幣。 */
  goldEarned: number;
  /** 撤退時待錯題特訓領回的獎勵；勝利或無暫存獎勵時為 null。 */
  pendingReward: VocabRpgReward | null;
  /** 要同步寫進全站錯題本的單字（裝備奧義同步且本場有錯題時才有值）。 */
  notebookWrongWordIds: readonly string[];
  /** 錯題淨化戰中答對、已從錯題清單移除的單字。 */
  purifiedWordIds: readonly string[];
  /** 撤退後立即特訓的題目；沒有錯題時為空陣列。 */
  drillQuestions: VocabQuestion[];
}

export function settleBattle({ save, stage, questions, outcome, locale }: BattleSettlementInput): BattleSettlement {
  const chapterId = stage.chapterId;
  const wrongWordIds = new Set(outcome.wrongWordIds);
  const purifiedWordIds = stage.kind === 'review'
    ? [...new Set(questions.map((question) => question.wordId).filter((wordId) => !wrongWordIds.has(wordId)))]
    : [];

  let nextSave = withWrongWords(save, chapterId, outcome.wrongWordIds);
  if (purifiedWordIds.length > 0) {
    nextSave = withoutWrongWords(nextSave, chapterId, purifiedWordIds);
  }
  if (outcome.kind === 'victory') {
    const previousStars = nextSave.clearedStages[stage.id] ?? 0;
    nextSave = {
      ...nextSave,
      clearedStages: {
        ...nextSave.clearedStages,
        [stage.id]: Math.max(previousStars, outcome.reward.stars),
      },
    };
  }

  const pool = chapterPool(chapterId);
  const drillWords = outcome.kind === 'retreat' ? pool.filter((word) => wrongWordIds.has(word.id)) : [];
  const drillQuestions = drillWords.length > 0
    ? generateQuestions({
      stage: chapterReview(chapterId),
      pool,
      targetWords: drillWords,
      locale,
      seed: 'drill',
    })
    : [];

  return {
    save: nextSave,
    goldEarned: outcome.reward.gold,
    pendingReward: outcome.kind === 'retreat' ? outcome.pendingReward ?? null : null,
    notebookWrongWordIds: outcome.lanternSync && outcome.wrongWordIds.length > 0 ? outcome.wrongWordIds : [],
    purifiedWordIds,
    drillQuestions,
  };
}

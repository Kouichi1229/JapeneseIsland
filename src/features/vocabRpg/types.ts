/**
 * 單字冒險島的型別契約（純邏輯層，不引入 React 或瀏覽器 API）。
 */
import type { VocabRpgWord } from '../../data/vocabRpg/types';

export type {
  BattleEnvironment,
  VocabRpgEnemyId,
  VocabRpgItemDef,
  VocabRpgItemId,
  VocabRpgItemSlot,
  VocabRpgStageDef,
} from '../../data/vocabRpg/types';

export type VocabRpgTheme = 'milk-tea' | 'night-sea';
export type VocabRpgLocaleCode = 'zh' | 'en';

export type VocabQuestionKind = 'reading' | 'kanji_reverse' | 'example';

/** 沒有例句時的輔助詞性標籤。 */
export type VocabWordPos =
  | 'noun'
  | 'verb'
  | 'transitive_verb'
  | 'intransitive_verb'
  | 'i_adjective'
  | 'na_adjective'
  | 'adverb';

/** 解析卡片用的單字資料（頁面依語系組好後傳給戰鬥畫面）。 */
export interface VocabGlossaryEntry {
  reading: string;
  meaning: string;
  example?: string;
  exampleTranslation?: string;
}

export interface VocabQuestion {
  id: string;
  kind: VocabQuestionKind;
  wordId: string;
  /** 題幹主字（純日語：漢字、假名或挖空例句）。 */
  prompt: string;
  /** 例句填空題的完整日文句子（含空格符號）。 */
  sentence?: string;
  /**
   * 假名→漢字題的語境線索：目標單字已挖空的日文例句，
   * 讓玩家依上下文分辨同音漢字，而不是靠中文直譯對照。
   */
  contextSentence?: string;
  /** 沒有例句可挖空時的輔助詞性標籤（如 [他動詞]、[名詞]）。 */
  pos?: VocabWordPos;
  /** 例句填空題的語意提示，僅在同形詞不會洩漏答案時顯示。 */
  clue?: string;
  options: string[];
  answer: string;
  answerIndex: number;
  /** Boss 戰 8 秒限時。 */
  timeLimitMs?: number;
}

export interface VocabRpgBattleSetup {
  playerMaxHp: number;
  enemyMaxHp: number;
  gaugeMax: number;
  ultimateDamage: number;
  substitutes: number;
  mistakePenalty: number;
  rewardMultiplier: number;
  canRemoveOption: boolean;
  syncsNotebookOnUltimate: boolean;
  goldBonus: number;
  startingCombo: number;
  startingGauge: number;
}

export type VocabRpgBattleStatus = 'active' | 'victory' | 'defeated';

export interface VocabRpgBattleState {
  status: VocabRpgBattleStatus;
  playerHp: number;
  enemyHp: number;
  combo: number;
  maxCombo: number;
  gauge: number;
  questionIndex: number;
  correctCount: number;
  wrongCount: number;
  wrongWordIds: string[];
  substitutesLeft: number;
  revives: number;
  optionRemoved: boolean;
}

export interface VocabRpgAnswerInput {
  correct: boolean;
  /** 從題目出現到作答的毫秒數，用於 4 秒會心一擊判定。 */
  elapsedMs: number;
  wordId: string;
  timedOut?: boolean;
}

export interface VocabRpgAnswerResolution {
  state: VocabRpgBattleState;
  damageDealt: number;
  critical: boolean;
  fever: boolean;
  playerDamage: number;
  substituteConsumed: boolean;
  gaugeGained: number;
  /** 本題是否把妖怪打到 0 HP。 */
  victory: boolean;
  /** 本題是否把玩家打到 0 HP。 */
  defeated: boolean;
}

export interface VocabRpgUltimateResolution {
  state: VocabRpgBattleState;
  damageDealt: number;
  victory: boolean;
}

export interface VocabRpgRewardInput {
  enemyMaxHp: number;
  correctCount: number;
  wrongCount: number;
  reachedFever: boolean;
  retreated: boolean;
  isBoss: boolean;
  goldBonus: number;
  rewardMultiplier: number;
}

export interface VocabRpgReward {
  gold: number;
  exp: number;
  stars: number;
  perfect: boolean;
}

export interface VocabRpgSaveData {
  version: number;
  unlockedChapters: string[];
  clearedStages: Record<string, number>;
  ownedWeapons: string[];
  ownedTalismans: string[];
  equippedWeapon: string;
  equippedTalisman: string | null;
  consumables: Record<string, number>;
  chapterWrongWordIds: Record<string, string[]>;
}

export interface VocabRpgWordPool {
  chapterId: string;
  words: VocabRpgWord[];
}

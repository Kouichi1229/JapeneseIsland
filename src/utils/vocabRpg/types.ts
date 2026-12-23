/**
 * 單字冒險島的型別契約（純邏輯層，不引入 React 或瀏覽器 API）。
 */
import type { VocabRpgWord } from '../../data/vocabRpg/types';

export type VocabRpgTheme = 'milk-tea' | 'night-sea';
export type VocabRpgLocaleCode = 'zh' | 'en';

/** 3D 戰場環境：低階神社石陣、中階木造古都町家、高階神域結界。 */
export type BattleEnvironment = 'village' | 'town' | 'shrine';

export type VocabRpgEnemyId =
  | 'daruma'
  | 'tanuki'
  | 'chochin'
  | 'scroll_boss'
  | 'kappa'
  | 'tengu'
  | 'tengu_boss'
  | 'kitsune'
  | 'oni_boss';

export type VocabRpgItemId =
  | 'wooden_ema'
  | 'fox_mask'
  | 'gold_fan'
  | 'festival_lanterns'
  | 'furigana_loupe'
  | 'maneki_bell'
  | 'purifying_whisk'
  | 'sacred_gohei'
  | 'matcha_daifuku'
  | 'lucky_omikuji';

export type VocabRpgItemSlot = 'weapon' | 'talisman' | 'consumable';

export interface VocabRpgItemDef {
  id: VocabRpgItemId;
  slot: VocabRpgItemSlot;
  price: number;
  /** 奧義蓄力需求格數（預設 5；金箔摺扇為 4）。 */
  gaugeMax?: number;
  /** 奧義傷害（預設 80；祭典千燈籠為 160）。 */
  ultimateDamage?: number;
  /** 每場替身術次數（答錯不清空 Combo）。 */
  substitutes?: number;
  /** 結算金幣加成（招財貓小判鈴 0.4）。 */
  goldBonus?: number;
  /** 一場一次：剔除一個錯誤選項。 */
  canRemoveOption?: boolean;
  /** 答錯傷害倍率（神明御幣 2 倍）。 */
  mistakePenaltyMultiplier?: number;
  /** 每題金幣與經驗倍率。 */
  rewardMultiplier?: number;
  /** 施放奧義時同步寫入全站錯題本。 */
  syncsNotebookOnUltimate?: boolean;
  /** 恢復元氣量（抹茶大福 30）。 */
  healsHp?: number;
  /** 開場 Combo 與奧義能量。 */
  startingCombo?: number;
  startingGauge?: number;
  /** 一般關卡自動顯示振假名。 */
  showsFurigana?: boolean;
}

export type VocabQuestionKind = 'reading' | 'kanji_reverse' | 'example';

export interface VocabQuestion {
  id: string;
  kind: VocabQuestionKind;
  wordId: string;
  /** 題幹主字（純日語：漢字、假名或挖空例句）。 */
  prompt: string;
  /** 例句填空題的完整日文句子（含空格符號）。 */
  sentence?: string;
  /**
   * 語意提示（例：今天／Today）：逆向選字題一律顯示以區隔同音異義詞；
   * 例句填空題僅在同形詞不會洩漏答案時顯示。
   */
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

export interface VocabRpgStageDef {
  id: string;
  chapterId: string;
  index: number;
  kind: 'stage' | 'boss' | 'review';
  titleKey: string;
  enemyId: VocabRpgEnemyId;
  enemyHp: number;
  /** 從章節題庫取用的單字範圍 [start, end)。 */
  wordRange: [number, number];
  questionCount: number;
  /** 每題限時（毫秒），Boss 為 8000。 */
  timeLimitMs?: number;
  /** 戰場環境；未指定時沿用低階神社石陣。 */
  env?: BattleEnvironment;
  /**
   * 神域盲測：即使裝備「振假名放大鏡」也不顯示任何讀音提示。
   * 目前僅高階第 11 關「雷鳴大鬼神」啟用。
   */
  blindTest?: boolean;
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

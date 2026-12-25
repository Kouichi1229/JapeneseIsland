/**
 * 單字冒險島題庫型別（純資料契約，不引入 React／瀏覽器 API）。
 */
export type SupportedLocale = 'zh' | 'en' | 'ko';

export type JlptLevel = 'N5' | 'N4' | 'N3' | 'N2' | 'N1';

/** 語意分類：例句填空題靠它排除同類別干擾項，確保提示膠囊指向唯一正解。 */
export type VocabSemanticCategory =
  | 'time'
  | 'person'
  | 'place'
  | 'food'
  | 'vehicle'
  | 'nature'
  | 'body'
  | 'object'
  | 'color'
  | 'action'
  | 'activity'
  | 'adjective'
  | 'other';

export interface VocabRpgExample {
  /** 日文例句，需包含單字表記本身，供填空題挖空。 */
  ja: string;
  zh?: string;
  en?: string;
  ko?: string;
}

export interface VocabRpgWord {
  id: string;
  word: string;
  reading: string;
  level: JlptLevel;
  meaning: {
    en: string;
    zh?: string;
    ko?: string;
  };
  example?: VocabRpgExample;
  /** 語意分類標記；N3 之後的題庫逐詞標註，例句誘答直接依此排除同類別。 */
  category?: VocabSemanticCategory;
}

/** 題庫原始列：word, reading, en, zh, exampleJa, exampleZh, exampleEn。 */
export type RawVocabRow = readonly [string, string, string, string, string, string, string];

export function expandVocabRows(
  rows: readonly RawVocabRow[],
  idPrefix: string,
  level: JlptLevel,
  startIndex = 0,
): VocabRpgWord[] {
  return rows.map(([word, reading, en, zh, exampleJa, exampleZh, exampleEn], index) => ({
    id: `${idPrefix}-${String(startIndex + index + 1).padStart(3, '0')}`,
    word,
    reading,
    level,
    meaning: { en, zh },
    example: { ja: exampleJa, zh: exampleZh, en: exampleEn },
  }));
}

/** 帶語意分類的題庫列：word, reading, en, zh, exampleJa, exampleZh, exampleEn, category。 */
export type CategorizedVocabRow = readonly [string, string, string, string, string, string, string, VocabSemanticCategory];

export function expandCategorizedVocabRows(
  rows: readonly CategorizedVocabRow[],
  idPrefix: string,
  level: JlptLevel,
  startIndex = 0,
): VocabRpgWord[] {
  return rows.map(([word, reading, en, zh, exampleJa, exampleZh, exampleEn, category], index) => ({
    id: `${idPrefix}-${String(startIndex + index + 1).padStart(3, '0')}`,
    word,
    reading,
    level,
    meaning: { en, zh },
    example: { ja: exampleJa, zh: exampleZh, en: exampleEn },
    category,
  }));
}

/* ── 道具與關卡契約：`data/vocabRpg/equipment.ts`、`chapters.ts` 直接引用 ── */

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

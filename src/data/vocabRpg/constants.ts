/**
 * 單字冒險島的設定值與存檔鍵（純資料，不引入 React／瀏覽器 API）。
 *
 * 規格書 PRD_VOCAB_RPG 3.2／3.3／5.2 的戰鬥數值集中在此，
 * `features/vocabRpg` 與各元件一律從這裡取值。
 */

/** 獨立存檔鍵：不得與既有 jli-progress 等 key 混用。 */
export const VOCAB_RPG_STORAGE_KEY = 'jli_vocab_rpg_v1';
/** 站長預覽鎖：僅此鍵為 "true" 時才渲染島嶼。 */
export const VOCAB_RPG_ADMIN_KEY = 'jli_vocab_rpg_admin_unlocked';
export const VOCAB_RPG_PREVIEW_PARAM = 'rpg_preview';
export const VOCAB_RPG_PREVIEW_CODE = 'KOUICHI2026';
export const VOCAB_RPG_ADMIN_SAVE_CODE = 'JLI-ADMIN-RPG';

export const SAVE_VERSION = 1;

export const PLAYER_MAX_HP = 100;
export const NORMAL_ENEMY_HP = 100;
export const BOSS_ENEMY_HP = 250;
/** 中階大天狗首領強化版：三層護盾讓戰鬥更耐久。 */
export const MID_BOSS_ENEMY_HP = 320;
/** 高階神域守關首領「雷鳴大鬼神」：400 HP 與 7 秒極限作答。 */
export const HIGH_BOSS_ENEMY_HP = 400;

export const BASE_DAMAGE = 25;
export const CRIT_MULTIPLIER = 1.3;
export const FEVER_MULTIPLIER = 1.2;
export const FEVER_COMBO_THRESHOLD = 3;
export const CRIT_WINDOW_MS = 4000;

export const DEFAULT_GAUGE_MAX = 5;
export const ULTIMATE_DAMAGE = 80;

export const MISTAKE_PENALTY = 20;
export const REVIVE_HP_RATIO = 0.5;
export const FIRST_REVIVE_COST = 100;
export const REVIVE_COST_STEP = 50;
export const RETREAT_REWARD_RATIO = 0.5;

export const BOSS_TIME_LIMIT_MS = 8000;
/** 神域首領戰的極限作答時限。 */
export const HIGH_BOSS_TIME_LIMIT_MS = 7000;
export const STAGE_QUESTION_COUNT = 10;
export const BOSS_QUESTION_COUNT = 8;
export const REVIEW_QUESTION_COUNT = 8;

export const GOLD_PER_CORRECT = 5;
export const GOLD_STAGE_BASE = 60;
export const GOLD_BOSS_BASE = 150;
export const EXP_PER_CORRECT = 12;

export const STAGE_COUNT_PER_CHAPTER = 10;
export const CHAPTER_1_ID = 'ch1';
export const CHAPTER_2_ID = 'ch2';
export const CHAPTER_3_ID = 'ch3';

/** 中階戰區的第 11 關首領與第 12 關錯題淨化戰索引。 */
export const CHAPTER_BOSS_STAGE_INDEX = 11;
export const CHAPTER_REVIEW_STAGE_INDEX = 12;

/** 3 星：零失誤；2 星：失誤 ≤ 2 題；其餘 1 星。 */
export const STAR_TWO_MAX_MISTAKES = 2;

export const OPTION_COUNT = 4;


export const MAX_WRONG_WORDS_PER_CHAPTER = 120;

export const VOCAB_RPG_ISLAND_ID = 'vocab-rpg-island';

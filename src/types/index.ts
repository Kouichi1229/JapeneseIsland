/**
 * 全站共用型別（shared）公開入口。
 *
 * 這裡只放跨功能、不屬於單一領域的型別：島嶼與場景結構（Island／IslandSpot）、
 * 角色外觀（CharacterAppearance 系列）、文法教材內容（GrammarItem 系列）、
 * 學習進度（UserProgress）與日語能力等級（JLPTLevel）。
 *
 * 領域專屬型別留在各自的 features 模組，本檔僅保留相容 re-export，讓既有
 * `import ... from '@/types'` 與相對路徑匯入維持可用：
 * - 測驗題庫：`src/features/quiz/types.ts`
 * - 文化探索三島（地理／神社／工藝）：`src/features/culture/types.ts`
 *
 * 注意 `Island['region']` 是島嶼分層（foundation／semantic／secret／culture），
 * 與文化模組的 `JapanRegionId`（日本八大地區）是不同概念，不可互換。
 */

import type { EmaWish, GoshuinRecord, OmikujiTie } from '../features/culture/types';
import type { LoveNpcId } from '../features/love/types';
import type { JLPTLevel } from './language';

export type { JLPTLevel };
export type { QuizItem, QuizQuestionType } from '../features/quiz/types';

export type LandmarkType = 'fuji-shrine' | 'fushimi-torii' | 'itsukushima' | 'himeji-castle' | 'furano-flower' | 'kinkakuji' | 'nara-pagoda' | 'kawagoe-clock' | 'shirakawa-house' | 'fuji-tv' | 'snow-corridor' | 'arashiyama-bridge' | 'hakone-onsen' | 'kenrokuen' | 'canal' | 'energy-dome' | 'japan-map' | 'shrine-goshuin' | 'temple-joya' | 'craft-workshops' | 'knowledge-island' | 'okinawa-street' | 'love-island' | 'vocab-rpg';
export type IslandSeason = 'spring' | 'summer' | 'autumn' | 'winter';
export type CharacterHeadwear =
  | 'none'
  | 'straw-hat'
  | 'headband'
  | 'fox-mask'
  | 'sakura-pin'
  | 'samurai-topknot'
  | 'gold-kabuto'
  | 'ninja-hood'
  | 'fuji-crown'
  // 14 座島嶼限定頭飾
  | 'fushimi-fox-mask'
  | 'momiji-hairpin'
  | 'shirasagi-kabuto'
  | 'lavender-wreath'
  | 'deer-antler'
  | 'edo-tenugui'
  | 'silver-goggles'
  | 'snow-beanie'
  | 'bamboo-hat'
  | 'eboshi'
  | 'fuji-goraiko-crown'
  // 文化島工藝獎勵（活動限定）
  | 'sakura-wagashi'
  // 網美運河長島「祭典屋台 4/4 全制霸」限定
  | 'apple-candy-hairpin';
/** 與 ChibiHeadAndHair 的 12 款髮型一致：8 基礎＋4 任務限定。 */
export type CharacterHairstyle =
  // 基礎男生 4 款
  | 'short'
  | 'parted'
  | 'spiky'
  | 'samurai'
  // 基礎女生 4 款
  | 'bob'
  | 'ponytail'
  | 'buns'
  | 'twintails'
  // 任務限定 4 款
  | 'ronin'
  | 'fox_ears'
  | 'hime'
  | 'braids';
export type CharacterHairColor = 'chestnut' | 'charcoal' | 'milk-tea' | 'sakura';
export type CharacterSkinTone = 'porcelain' | 'warm' | 'tan';
/** 對應 /images/avatar/face/eyes-sheet.svg 由上至下 4 款鏡像動漫眼（eyeIndex 0~3）。 */
export type CharacterEyeStyle = 1 | 2 | 3 | 4;
export type CharacterEyebrowStyle = 1 | 2 | 3 | 4 | 5;
export type CharacterMouthStyle = 1 | 2 | 3 | 4;
export type CharacterEyeColor = 'deep-brown' | 'deep-blue' | 'amber';
export type CharacterOutfit =
  | 'indigo-haori'
  | 'sunset-hoodie'
  | 'matcha-cape'
  | 'miko'
  | 'furisode'
  | 'ninja'
  | 'gold-haori'
  | 'shirakawa-cloak'
  | 'hakone-yukata'
  // 文化島工藝獎勵（活動限定）
  | 'indigo-dye-haori'
  // 沖繩伴手禮店「かりゆし」花襯衫短褲組
  | 'kariyushi';
export type CharacterPet = 'none' | 'shiba' | 'rabbit' | 'seagull' | 'kitsune' | 'matcha-bowl';
/** 網美拍照模式的角色姿勢 */
export type CharacterPose =
  | 'none' | 'peace' | 'cheer' | 'sit' | 'hold'
  // 古寺參拜的五個禮儀動作（山門鞠躬、常香爐撥煙、撞鐘、大本堂合掌、納經所領印）
  | 'bow' | 'waveIncense' | 'strikeBell' | 'gassho' | 'receiveSeal';
export type SpotKind = 'shrine' | 'tower' | 'bridge' | 'garden' | 'market' | 'mountain' | 'onsen' | 'castle' | 'lake' | 'museum';
export interface IslandSpot {
  id: string;
  name: string;
  description: string;
  offset: [number, number];
  kind: SpotKind;
}
export interface CharacterAppearance {
  headwear: CharacterHeadwear;
  hairStyle: CharacterHairstyle;
  hairColor: CharacterHairColor;
  skinTone: CharacterSkinTone;
  eyeStyle: CharacterEyeStyle;
  eyebrowStyle: CharacterEyebrowStyle;
  mouthStyle: CharacterMouthStyle;
  eyeColor: CharacterEyeColor;
  outfit: CharacterOutfit;
  shirtColor: string;
  pet: CharacterPet;
  /**
   * 戀愛心動島 Lv.5 告白解鎖的定情信物（等於角色 ID）。
   * 舊存檔沒有這個欄位時由 `mergeAppearance` 安全補成 null。
   */
  equippedKeepsake?: LoveNpcId | null;
}
export interface Island {
  id: string;
  name: string;
  region: 'foundation' | 'semantic' | 'secret' | 'culture';
  subtitle: string;
  description: string;
  themeColor: string;
  radius?: number;
  position: [number, number, number];
  landmarkType: LandmarkType;
  landmarkName: string;
  season: IslandSeason;
  prefecture: string;
  spots: IslandSpot[];
  /** 島上是否真的有神社／鳥居地標；只有 true 的島嶼才會在入口廣場立紅色鳥居。 */
  hasShrine?: boolean;
  /** 無橋樑的海外秘境：只能透過港口傳送陣前往 */
  hidden?: boolean;
  /** 預設開放的無橋島嶼（不需要秘境通行證） */
  alwaysUnlocked?: boolean;
  shape?: 'round' | 'canal';
  /** 長型運河島的實際尺寸（寬, 長） */
  size?: [number, number];
}
export interface GrammarExample { japanese: string; chinese: string; context?: string; /** 假名標註（{漢字|よみ} 格式）；開源資料匯入的例句才有。 */ furigana?: string }
export type InteractiveWidgetType =
  | 'particle-spotlight'
  | 'giving-arrows'
  | 'onomatopoeia-tactile'
  | 'causative-passive-theater'
  | 'none';
export interface GrammarQuickCheck {
  question: string;
  /** 固定二選一，節奏明快 */
  options: [string, string];
  correctIndex: 0 | 1;
  hint?: string;
}
export interface GrammarItem { id: string; islandId: string; pattern: string; jlptLevel: JLPTLevel; connection: string; nuanceTags: string[]; explanationZh: string; comparisonNote: string; restrictions?: string; examples: GrammarExample[]; relatedIds: string[]; interactiveType?: InteractiveWidgetType; quickCheck?: GrammarQuickCheck; disableQuiz?: boolean; /** 開源資料匯入時提供的中文釋義；既有教材卡未使用。 */ meaningZh?: string; /** 英文模式的教材翻譯狀態；未翻的手寫卡標為 beta，不顯示中文。 */ englishStatus?: 'available' | 'beta' }
export interface UserProgress {
  /** 文化島御朱印（神社 + 地理達人）。選用欄位，舊存檔缺欄位時視為空陣列。 */
  culturalGoshuin?: GoshuinRecord[];
  /** 社務所請領的御守 ID；舊存檔缺欄位時視為空陣列。 */
  purchasedOmamoriIds: string[];
  /** 繪馬掛所上屬於玩家的願望；舊存檔缺欄位時視為空陣列。 */
  emaWishes: EmaWish[];
  /** 綁在神社綁籤架上的白色紙籤；舊存檔缺欄位時視為空陣列。 */
  omikujiTies: OmikujiTie[];
  /** 每日免費抽籤的最後使用日期（YYYY-MM-DD）；空字串代表今天還沒用過。 */
  omikujiLastFreeDate: string;
  completedGrammarIds: string[];
  completedQuizIds: string[];
  incorrectQuizIds: string[];
  earnedBadgeIslandIds: string[];
  visitedSpotIds: string[];
  coins: number;
  unlockedCosmetics: string[];
  purchasedSouvenirIds: string[];
  appearance: CharacterAppearance;
  dailyBottleCompletions: number;
  updatedAt: string;
}

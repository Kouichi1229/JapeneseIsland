export type JLPTLevel = 'pre-jlpt' | 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
export type LandmarkType = 'fuji-shrine' | 'fushimi-torii' | 'itsukushima' | 'himeji-castle' | 'furano-flower' | 'kinkakuji' | 'nara-pagoda' | 'kawagoe-clock' | 'shirakawa-house' | 'fuji-tv' | 'snow-corridor' | 'arashiyama-bridge' | 'hakone-onsen' | 'byodoin';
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
  | 'fuji-goraiko-crown';
export type CharacterHairstyle = 'short' | 'bob' | 'ponytail' | 'double-bun';
export type CharacterHairColor = 'chestnut' | 'charcoal' | 'milk-tea' | 'sakura';
export type CharacterOutfit =
  | 'indigo-haori'
  | 'sunset-hoodie'
  | 'matcha-cape'
  | 'miko'
  | 'furisode'
  | 'ninja'
  | 'gold-haori'
  | 'shirakawa-cloak'
  | 'hakone-yukata';
export type CharacterPet = 'none' | 'shiba' | 'rabbit' | 'seagull' | 'kitsune';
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
  outfit: CharacterOutfit;
  shirtColor: string;
  pet: CharacterPet;
}
export interface Island {
  id: string;
  name: string;
  region: 'foundation' | 'semantic';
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
}
export interface GrammarExample { japanese: string; chinese: string; context?: string }
export interface GrammarItem { id: string; islandId: string; pattern: string; jlptLevel: JLPTLevel; connection: string; nuanceTags: string[]; explanationZh: string; comparisonNote: string; restrictions?: string; examples: GrammarExample[]; relatedIds: string[] }
export interface QuizItem { id: string; islandId: string; grammarId: string; type: 'multiple-choice' | 'fill-in'; question: string; options?: string[]; correctAnswers: string[]; explanation: string; jlptLevel: JLPTLevel }
export interface UserProgress {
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

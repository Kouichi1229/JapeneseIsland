export type JLPTLevel = 'pre-jlpt' | 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
export type LandmarkType = 'fuji-shrine' | 'fushimi-torii' | 'itsukushima' | 'himeji-castle' | 'furano-flower' | 'kinkakuji' | 'nara-pagoda' | 'kawagoe-clock' | 'shirakawa-house' | 'fuji-tv' | 'snow-corridor' | 'arashiyama-bridge' | 'hakone-onsen' | 'byodoin';
export type IslandSeason = 'spring' | 'summer' | 'autumn' | 'winter';
export type CharacterHeadwear = 'straw-hat' | 'headband' | 'fox-mask' | 'sakura-pin' | 'samurai-topknot' | 'gold-kabuto' | 'ninja-hood' | 'fuji-crown';
export type CharacterPet = 'none' | 'shiba' | 'rabbit' | 'seagull' | 'kitsune';
export type SpotKind = 'shrine' | 'tower' | 'bridge' | 'garden' | 'market' | 'mountain' | 'onsen' | 'castle' | 'lake' | 'museum';
export interface IslandSpot {
  id: string;
  name: string;
  description: string;
  offset: [number, number];
  kind: SpotKind;
}
export interface CharacterAppearance { headwear: CharacterHeadwear; shirtColor: string; pet: CharacterPet }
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
  appearance: CharacterAppearance;
  dailyBottleCompletions: number;
  updatedAt: string;
}

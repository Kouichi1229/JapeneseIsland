import type { CharacterAppearance, CharacterHeadwear, CharacterPet } from '../types';

export interface CosmeticItem {
  id: string;
  category: 'headwear' | 'shirt' | 'pet';
  value: string;
  label: string;
  icon: string;
  unlockHint: string;
  starter?: boolean;
}

export const DEFAULT_APPEARANCE: CharacterAppearance = {
  headwear: 'straw-hat',
  shirtColor: '#334b78',
  pet: 'rabbit',
};

export const COSMETIC_ITEMS: CosmeticItem[] = [
  // Headwear
  { id: 'headwear:straw-hat', category: 'headwear', value: 'straw-hat', label: '草帽', icon: '👒', unlockHint: '初始配件', starter: true },
  { id: 'headwear:headband', category: 'headwear', value: 'headband', label: '和風頭帶', icon: '🎀', unlockHint: '初始配件', starter: true },
  { id: 'headwear:fox-mask', category: 'headwear', value: 'fox-mask', label: '狐狸面具', icon: '🦊', unlockHint: '累計答對 3 題或完成每日漂流瓶' },
  { id: 'headwear:sakura-pin', category: 'headwear', value: 'sakura-pin', label: '櫻花髮飾', icon: '🌸', unlockHint: '累計答對 6 題或完成每日漂流瓶' },
  { id: 'headwear:samurai-topknot', category: 'headwear', value: 'samurai-topknot', label: '武士髮髻', icon: '⚔️', unlockHint: '累計答對 9 題或完成每日漂流瓶' },
  { id: 'headwear:ninja-hood', category: 'headwear', value: 'ninja-hood', label: '忍者面罩', icon: '🥷', unlockHint: '累計答對 15 題或完成每日漂流瓶' },
  { id: 'headwear:gold-kabuto', category: 'headwear', value: 'gold-kabuto', label: '黃金武士兜', icon: '🪖', unlockHint: '累計答對 21 題或完成每日漂流瓶' },
  { id: 'headwear:fuji-crown', category: 'headwear', value: 'fuji-crown', label: '富士山皇冠', icon: '👑', unlockHint: '制霸任一座島嶼全部測驗即可解鎖！' },

  // Shirts
  { id: 'shirt:#334b78', category: 'shirt', value: '#334b78', label: '靛藍和服', icon: '👘', unlockHint: '初始配件', starter: true },
  { id: 'shirt:#668b58', category: 'shirt', value: '#668b58', label: '抹茶綠', icon: '🍵', unlockHint: '初始配件', starter: true },
  { id: 'shirt:#e79db5', category: 'shirt', value: '#e79db5', label: '櫻花粉', icon: '🌸', unlockHint: '初始配件', starter: true },
  { id: 'shirt:#b9433c', category: 'shirt', value: '#b9433c', label: '巫女紅白服', icon: '⛩️', unlockHint: '累計答對 12 題或完成每日漂流瓶' },
  { id: 'shirt:#df824d', category: 'shirt', value: '#df824d', label: '夕陽橘', icon: '🌅', unlockHint: '累計答對 27 題或完成每日漂流瓶' },
  { id: 'shirt:#25283b', category: 'shirt', value: '#25283b', label: '夜空黑', icon: '🌌', unlockHint: '累計答對 30 題或完成每日漂流瓶' },

  // Pets
  { id: 'pet:none', category: 'pet', value: 'none', label: '無', icon: '➖', unlockHint: '初始設定', starter: true },
  { id: 'pet:rabbit', category: 'pet', value: 'rabbit', label: '白兔', icon: '🐇', unlockHint: '初始夥伴', starter: true },
  { id: 'pet:shiba', category: 'pet', value: 'shiba', label: '柴犬', icon: '🐕', unlockHint: '初始夥伴', starter: true },
  { id: 'pet:seagull', category: 'pet', value: 'seagull', label: '小海鷗', icon: '🕊️', unlockHint: '累計答對 18 題或完成每日漂流瓶' },
  { id: 'pet:kitsune', category: 'pet', value: 'kitsune', label: '九尾狐跟班', icon: '🦊', unlockHint: '累計答對 24 題或完成每日漂流瓶' },
];

export const STARTER_COSMETIC_IDS = COSMETIC_ITEMS.filter((item) => item.starter).map((item) => item.id);

export const RARE_UNLOCK_ORDER: string[] = [
  'headwear:fox-mask',
  'headwear:sakura-pin',
  'headwear:samurai-topknot',
  'shirt:#b9433c',
  'headwear:ninja-hood',
  'pet:seagull',
  'headwear:gold-kabuto',
  'pet:kitsune',
  'shirt:#df824d',
  'shirt:#25283b',
  'headwear:fuji-crown',
];

export const ISLAND_TOTALS: Record<string, { grammar: number; quizzes: number; quizPrefix: string }> = {
  'kana-island': { grammar: 8, quizzes: 9, quizPrefix: 'kana-' },
  'particle-island': { grammar: 12, quizzes: 10, quizPrefix: 'particle-' },
  'verb-island': { grammar: 8, quizzes: 9, quizPrefix: 'verb-' },
  'adjective-island': { grammar: 8, quizzes: 9, quizPrefix: 'adj-' },
  'reason-island': { grammar: 12, quizzes: 10, quizPrefix: 'reason-' },
  'contrast-island': { grammar: 12, quizzes: 10, quizPrefix: 'contrast-' },
  'time-island': { grammar: 14, quizzes: 10, quizPrefix: 'time-' },
  'condition-island': { grammar: 15, quizzes: 10, quizPrefix: 'condition-' },
  'conjecture-island': { grammar: 14, quizzes: 10, quizPrefix: 'conjecture-' },
  'extent-island': { grammar: 13, quizzes: 10, quizPrefix: 'extent-' },
  'voice-island': { grammar: 12, quizzes: 10, quizPrefix: 'voice-' },
  'onomatopoeia-island': { grammar: 16, quizzes: 10, quizPrefix: 'onoma-' },
  'keigo-island': { grammar: 11, quizzes: 10, quizPrefix: 'keigo-' },
  'n1-challenge-island': { grammar: 11, quizzes: 10, quizPrefix: 'challenge-' },
};

export function findCosmeticLabel(id: string): string {
  if (id.startsWith('mastery:')) return '島嶼制霸紀念徽章';
  const found = COSMETIC_ITEMS.find((item) => item.id === id);
  return found ? `${found.icon} ${found.label}` : id;
}

export function isHeadwearValue(val: string): val is CharacterHeadwear {
  return ['straw-hat', 'headband', 'fox-mask', 'sakura-pin', 'samurai-topknot', 'gold-kabuto', 'ninja-hood', 'fuji-crown'].includes(val);
}

export function isPetValue(val: string): val is CharacterPet {
  return ['none', 'shiba', 'rabbit', 'seagull', 'kitsune'].includes(val);
}

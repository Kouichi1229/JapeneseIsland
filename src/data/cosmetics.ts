import type {
  CharacterAppearance,
  CharacterEyebrowStyle,
  CharacterEyeColor,
  CharacterEyeStyle,
  CharacterHairColor,
  CharacterHairstyle,
  CharacterHeadwear,
  CharacterMouthStyle,
  CharacterOutfit,
  CharacterPet,
  CharacterSkinTone,
} from '../types';
import { islandShops } from './islandShops';

export interface CosmeticItem {
  id: string;
  category: 'headwear' | 'outfit' | 'pet' | 'hair';
  value: string;
  label: string;
  icon: string;
  unlockHint: string;
  starter?: boolean;
  shopIslandId?: string;
  /** 活動限定：只能透過文化島工藝完成免費解鎖，不可用金幣購買。 */
  eventLimited?: boolean;
}

export interface HairStyleOption {
  value: CharacterHairstyle;
  label: string;
  icon: string;
  /** 任務限定髮型預設未解鎖，需在存檔中寫入 `hair:<value>` 才會開放。 */
  taskLimited?: boolean;
  unlockHint?: string;
}

export interface HairColorOption {
  value: CharacterHairColor;
  label: string;
  hex: string;
}

export interface SkinToneOption {
  value: CharacterSkinTone;
  label: string;
  hex: string;
}

export interface FaceStyleOption<T extends number | string> {
  value: T;
  label: string;
  icon: string;
}

export interface OutfitOption {
  value: CharacterOutfit;
  id: string;
  label: string;
  icon: string;
  unlockHint: string;
  shirtColor: string;
  starter?: boolean;
}

export const BASE_HAIRSTYLE_OPTIONS: HairStyleOption[] = [
  // 基礎男生 4 款
  { value: 'short', label: '日系清爽短髮', icon: '✂️' },
  { value: 'parted', label: '帥氣中分', icon: '💇‍♂️' },
  { value: 'spiky', label: '元氣刺蝟頭', icon: '🦔' },
  { value: 'samurai', label: '武士小髮髻', icon: '⚔️' },
  // 基礎女生 4 款
  { value: 'bob', label: '妹妹頭齊劉海', icon: '💇' },
  { value: 'ponytail', label: '元氣高馬尾', icon: '🎀' },
  { value: 'buns', label: '雙丸子頭', icon: '🍡' },
  { value: 'twintails', label: '甜美雙馬尾', icon: '🎀' },
];

export const TASK_HAIRSTYLE_OPTIONS: HairStyleOption[] = [
  { value: 'ronin', label: '浪人高馬尾', icon: '🗡️', taskLimited: true, unlockHint: '完成浪人修行任務解鎖' },
  { value: 'fox_ears', label: '神社狐耳短髮', icon: '🦊', taskLimited: true, unlockHint: '完成神社奉納任務解鎖' },
  { value: 'hime', label: '大和公主切', icon: '👑', taskLimited: true, unlockHint: '完成京都宮廷任務解鎖' },
  { value: 'braids', label: '田園麻花雙辮', icon: '🌾', taskLimited: true, unlockHint: '完成田園採集任務解鎖' },
];

export const HAIRSTYLE_OPTIONS: HairStyleOption[] = [...BASE_HAIRSTYLE_OPTIONS, ...TASK_HAIRSTYLE_OPTIONS];

/** 任務限定髮型在存檔中的解鎖 ID；沿用 `unlockedCosmetics` 陣列，舊存檔可直接相容。 */
export function hairUnlockId(value: CharacterHairstyle): string {
  return `hair:${value}`;
}

const LEGACY_HAIRSTYLE_MAP: Record<string, CharacterHairstyle> = {
  'double-bun': 'buns',
  'center-part': 'parted',
};

/** 舊存檔的 'double-bun'／'center-part' 會轉到新 ID；未知值一律安全退回短髮。 */
export function normalizeHairstyle(value: unknown): CharacterHairstyle {
  if (typeof value !== 'string') return DEFAULT_APPEARANCE.hairStyle;
  const mapped = LEGACY_HAIRSTYLE_MAP[value] ?? value;
  return isHairstyleValue(mapped) ? mapped : DEFAULT_APPEARANCE.hairStyle;
}

/** CharacterEyeStyle（1~4）對應 eyes-sheet.svg 的 0~3 索引。 */
export function eyeIndexForStyle(style: CharacterEyeStyle): number {
  return Math.min(3, Math.max(0, style - 1));
}

/** CharacterMouthStyle 對應 ChibiHeadAndHair 的 4 款線條嘴型。 */
export function chibiMouthStyleFor(style: CharacterMouthStyle): 'smile' | 'cat' | 'open' | 'cool' {
  switch (style) {
    case 2: return 'cat';
    case 3: return 'open';
    case 4: return 'cool';
    default: return 'smile';
  }
}

export const HAIR_COLOR_OPTIONS: HairColorOption[] = [
  { value: 'chestnut', label: '栗子棕', hex: '#6b4226' },
  { value: 'charcoal', label: '炭黑', hex: '#23212b' },
  { value: 'milk-tea', label: '奶茶金', hex: '#c9a06a' },
  { value: 'sakura', label: '櫻花粉', hex: '#f0a8bd' },
];

export const SKIN_TONE_HEX: Record<CharacterSkinTone, string> = {
  porcelain: '#FFE6D5',
  warm: '#F3C6A5',
  tan: '#D69A73',
};

export const EYE_COLOR_HEX: Record<CharacterEyeColor, string> = {
  'deep-brown': '#6B4630',
  'deep-blue': '#3A5A96',
  amber: '#B8762A',
};

export const SKIN_TONE_OPTIONS: SkinToneOption[] = [
  { value: 'porcelain', label: '白皙肌', hex: SKIN_TONE_HEX.porcelain },
  { value: 'warm', label: '自然暖膚', hex: SKIN_TONE_HEX.warm },
  { value: 'tan', label: '健康小麥', hex: SKIN_TONE_HEX.tan },
];

export const EYE_STYLE_OPTIONS: FaceStyleOption<CharacterEyeStyle>[] = [
  { value: 1, label: '溫柔知性眼', icon: '👁️' },
  { value: 2, label: '元氣水汪汪眼', icon: '👁️' },
  { value: 3, label: '帥氣少年眼', icon: '👁️' },
  { value: 4, label: '酷酷狐狸眼', icon: '👁️' },
];

export const EYEBROW_STYLE_OPTIONS: FaceStyleOption<CharacterEyebrowStyle>[] = [
  { value: 1, label: '自然平眉', icon: '🪶' },
  { value: 2, label: '柔和柳眉', icon: '🪶' },
  { value: 3, label: '英氣劍眉', icon: '🪶' },
  { value: 4, label: '可愛圓眉', icon: '🪶' },
  { value: 5, label: '日系細眉', icon: '🪶' },
];

export const MOUTH_STYLE_OPTIONS: FaceStyleOption<CharacterMouthStyle>[] = [
  { value: 1, label: '微笑弧線', icon: '🙂' },
  { value: 2, label: '萌系貓咪嘴', icon: '😺' },
  { value: 3, label: '元氣小張嘴', icon: '😄' },
  { value: 4, label: '酷酷微抿嘴', icon: '😎' },
];

export const EYE_COLOR_OPTIONS: FaceStyleOption<CharacterEyeColor>[] = [
  { value: 'deep-brown', label: '深棕瞳', icon: '🟤' },
  { value: 'deep-blue', label: '深藍瞳', icon: '🔵' },
  { value: 'amber', label: '琥珀瞳', icon: '🟠' },
];

export const OUTFIT_ITEMS: OutfitOption[] = [
  { value: 'indigo-haori', id: 'outfit:indigo-haori', label: '靛藍和風外套', icon: '👘', unlockHint: '初始服裝', shirtColor: '#334b78', starter: true },
  { value: 'matcha-cape', id: 'outfit:matcha-cape', label: '抹茶綠書生披風', icon: '🍵', unlockHint: '初始服裝', shirtColor: '#668b58', starter: true },
  { value: 'furisode', id: 'outfit:furisode', label: '櫻花粉振袖和服', icon: '🌸', unlockHint: '初始服裝', shirtColor: '#e79db5', starter: true },
  { value: 'miko', id: 'outfit:miko', label: '巫女紅白服', icon: '⛩️', unlockHint: '累計答對 12 題或完成每日漂流瓶', shirtColor: '#b9433c' },
  { value: 'sunset-hoodie', id: 'outfit:sunset-hoodie', label: '夕陽橘連帽衛衣', icon: '🌅', unlockHint: '累計答對 27 題或完成每日漂流瓶', shirtColor: '#df824d' },
  { value: 'ninja', id: 'outfit:ninja', label: '夜空黑忍者裝', icon: '🥷', unlockHint: '累計答對 30 題或完成每日漂流瓶', shirtColor: '#25283b' },
];

export const DEFAULT_APPEARANCE: CharacterAppearance = {
  headwear: 'none',
  hairStyle: 'short',
  hairColor: 'chestnut',
  skinTone: 'warm',
  eyeStyle: 1,
  eyebrowStyle: 1,
  mouthStyle: 1,
  eyeColor: 'deep-brown',
  outfit: 'indigo-haori',
  shirtColor: '#334b78',
  pet: 'rabbit',
};

/** 商店限定飾品的顯示名稱與簡介以 islandShops 為單一來源；id／value 必須維持不變以相容舊存檔。 */
const SHOP_COSMETIC_ITEMS: CosmeticItem[] = islandShops.map((shop) => ({
  id: shop.cosmetic.id,
  category: shop.cosmetic.kind,
  value: shop.cosmetic.value,
  label: shop.cosmetic.label,
  icon: shop.cosmetic.icon,
  unlockHint: `至${shop.prefecture}的「${shop.shopName}」以 ${shop.cosmetic.price} 金幣購買`,
  shopIslandId: shop.islandId,
}));

export const COSMETIC_ITEMS: CosmeticItem[] = [
  // Headwear
  { id: 'headwear:none', category: 'headwear', value: 'none', label: '不戴頭飾', icon: '➖', unlockHint: '初始選項', starter: true },
  { id: 'headwear:straw-hat', category: 'headwear', value: 'straw-hat', label: '草帽', icon: '👒', unlockHint: '初始配件', starter: true },
  { id: 'headwear:headband', category: 'headwear', value: 'headband', label: '和風頭帶', icon: '🎀', unlockHint: '初始配件', starter: true },
  // id／value 維持 fox-mask 以兼容舊存檔；商店的「伏見白狐面具」是另一個獨立 id。
  { id: 'headwear:fox-mask', category: 'headwear', value: 'fox-mask', label: '能面', icon: '🎭', unlockHint: '累計答對 3 題或完成每日漂流瓶' },
  { id: 'headwear:sakura-pin', category: 'headwear', value: 'sakura-pin', label: '櫻花髮飾', icon: '🌸', unlockHint: '累計答對 6 題或完成每日漂流瓶' },
  { id: 'headwear:samurai-topknot', category: 'headwear', value: 'samurai-topknot', label: '武士髮髻', icon: '⚔️', unlockHint: '累計答對 9 題或完成每日漂流瓶' },
  { id: 'headwear:ninja-hood', category: 'headwear', value: 'ninja-hood', label: '忍者面罩', icon: '🥷', unlockHint: '累計答對 15 題或完成每日漂流瓶' },
  { id: 'headwear:gold-kabuto', category: 'headwear', value: 'gold-kabuto', label: '黃金武士兜', icon: '🪖', unlockHint: '累計答對 21 題或完成每日漂流瓶' },
  { id: 'headwear:fuji-crown', category: 'headwear', value: 'fuji-crown', label: '富士山皇冠', icon: '👑', unlockHint: '制霸任一座島嶼全部測驗即可解鎖！' },

  // Outfits
  ...OUTFIT_ITEMS.map((outfit) => ({
    id: outfit.id,
    category: 'outfit' as const,
    value: outfit.value,
    label: outfit.label,
    icon: outfit.icon,
    unlockHint: outfit.unlockHint,
    starter: outfit.starter,
  })),

  // Pets
  { id: 'pet:none', category: 'pet', value: 'none', label: '無', icon: '➖', unlockHint: '初始設定', starter: true },
  { id: 'pet:rabbit', category: 'pet', value: 'rabbit', label: '白兔', icon: '🐇', unlockHint: '初始夥伴', starter: true },
  { id: 'pet:shiba', category: 'pet', value: 'shiba', label: '柴犬', icon: '🐕', unlockHint: '初始夥伴', starter: true },
  { id: 'pet:seagull', category: 'pet', value: 'seagull', label: '小海鷗', icon: '🕊️', unlockHint: '累計答對 18 題或完成每日漂流瓶' },
  { id: 'pet:kitsune', category: 'pet', value: 'kitsune', label: '九尾狐跟班', icon: '🦊', unlockHint: '累計答對 24 題或完成每日漂流瓶' },

  // 任務限定髮型（預設未解鎖，透過存檔的 unlockedCosmetics 解鎖）
  ...TASK_HAIRSTYLE_OPTIONS.map((hair) => ({
    id: hairUnlockId(hair.value),
    category: 'hair' as const,
    value: hair.value,
    label: hair.label,
    icon: hair.icon,
    unlockHint: hair.unlockHint ?? '完成任務解鎖',
  })),

  // 14 座島嶼限定裝扮（商店購買解鎖）
  ...SHOP_COSMETIC_ITEMS,

  // 文化島工藝獎勵（活動限定，完成工藝後免費解鎖，不可用金幣購買）
  { id: 'headwear:sakura-wagashi', category: 'headwear', value: 'sakura-wagashi', label: '櫻花練切髮飾', icon: '🌸', unlockHint: '完成町家菓子屋的練切和菓子體驗', eventLimited: true },
  { id: 'outfit:indigo-dye-haori', category: 'outfit', value: 'indigo-dye-haori', label: '手作藍染羽織', icon: '🌀', unlockHint: '完成木造染坊的藍染體驗', eventLimited: true },
  { id: 'pet:matcha-bowl', category: 'pet', value: 'matcha-bowl', label: '抹茶茶碗小精靈', icon: '🍵', unlockHint: '完成竹林茶室的抹茶點茶體驗', eventLimited: true },

  // 網美運河長島「祭典屋台 4/4 全制霸」限定頭飾（試吃四座屋台後自動解鎖）
  { id: 'headwear:apple-candy-hairpin', category: 'headwear', value: 'apple-candy-hairpin', label: '祭典亮晶晶蘋果糖髮飾', icon: '🍎', unlockHint: '在網美運河長島品嚐糰子、蘋果糖、炒麵與章魚燒 4/4 全制霸', eventLimited: true },
];

/** 活動限定配件 ID：只能由文化島工藝免費解鎖，`purchaseCosmetic` 會拒絕購買。 */
export const EVENT_LIMITED_COSMETIC_IDS = COSMETIC_ITEMS
  .filter((item) => item.eventLimited)
  .map((item) => item.id);

const LEGACY_SHIRT_TO_OUTFIT: Record<string, string> = {
  'shirt:#334b78': 'outfit:indigo-haori',
  'shirt:#668b58': 'outfit:matcha-cape',
  'shirt:#e79db5': 'outfit:furisode',
  'shirt:#b9433c': 'outfit:miko',
  'shirt:#df824d': 'outfit:sunset-hoodie',
  'shirt:#25283b': 'outfit:ninja',
};

export function normalizeCosmeticId(id: string): string {
  return LEGACY_SHIRT_TO_OUTFIT[id] ?? id;
}

export function cosmeticIdForOutfit(outfit: CharacterOutfit): string {
  return `outfit:${outfit}`;
}

export function cosmeticIdForHeadwear(headwear: CharacterHeadwear): string {
  return `headwear:${headwear}`;
}

export const STARTER_COSMETIC_IDS = COSMETIC_ITEMS.filter((item) => item.starter).map((item) => item.id);

export const RARE_UNLOCK_ORDER: string[] = [
  'headwear:fox-mask',
  'headwear:sakura-pin',
  'headwear:samurai-topknot',
  'outfit:miko',
  'headwear:ninja-hood',
  'pet:seagull',
  'headwear:gold-kabuto',
  'pet:kitsune',
  'outfit:sunset-hoodie',
  'outfit:ninja',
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
  'n1-challenge-island': { grammar: 11, quizzes: 60, quizPrefix: 'challenge-' },
};

export function findCosmeticLabel(id: string): string {
  if (id.startsWith('mastery:')) return '島嶼制霸紀念徽章';
  const found = COSMETIC_ITEMS.find((item) => item.id === id);
  return found ? `${found.icon} ${found.label}` : id;
}

export function isHeadwearValue(val: string): val is CharacterHeadwear {
  return COSMETIC_ITEMS.some((item) => item.category === 'headwear' && item.value === val);
}

export function isPetValue(val: string): val is CharacterPet {
  return COSMETIC_ITEMS.some((item) => item.category === 'pet' && item.value === val);
}

export function isHairstyleValue(val: string): val is CharacterHairstyle {
  return HAIRSTYLE_OPTIONS.some((item) => item.value === val);
}

export function isTaskLimitedHairstyle(val: CharacterHairstyle): boolean {
  return TASK_HAIRSTYLE_OPTIONS.some((item) => item.value === val);
}

export function isHairColorValue(val: string): val is CharacterHairColor {
  return HAIR_COLOR_OPTIONS.some((item) => item.value === val);
}

export function isSkinToneValue(val: unknown): val is CharacterSkinTone {
  return SKIN_TONE_OPTIONS.some((item) => item.value === val);
}

export function isEyeStyleValue(val: unknown): val is CharacterEyeStyle {
  return EYE_STYLE_OPTIONS.some((item) => item.value === val);
}

export function isEyebrowStyleValue(val: unknown): val is CharacterEyebrowStyle {
  return EYEBROW_STYLE_OPTIONS.some((item) => item.value === val);
}

export function isMouthStyleValue(val: unknown): val is CharacterMouthStyle {
  return MOUTH_STYLE_OPTIONS.some((item) => item.value === val);
}

export function isEyeColorValue(val: unknown): val is CharacterEyeColor {
  return EYE_COLOR_OPTIONS.some((item) => item.value === val);
}

const NPC_HEADWEAR: CharacterHeadwear[] = [
  'none',
  'none',
  'straw-hat',
  'headband',
  'sakura-pin',
  'momiji-hairpin',
  'snow-beanie',
  'bamboo-hat',
  'edo-tenugui',
  'silver-goggles',
];

const NPC_OUTFITS: CharacterOutfit[] = [...new Set(
  COSMETIC_ITEMS.filter((item) => item.category === 'outfit').map((item) => item.value as CharacterOutfit),
)];

function pickRandom<T>(items: readonly T[], random: () => number): T {
  return items[Math.min(items.length - 1, Math.floor(random() * items.length))];
}

/** 島上隨機 NPC：從膚色、五官、8 款基礎髮型、髮色與服裝中組合出獨一無二的紙娃娃角色。 */
export function createRandomAppearance(random: () => number = Math.random): CharacterAppearance {
  const outfit = pickRandom(NPC_OUTFITS, random);
  return {
    headwear: pickRandom(NPC_HEADWEAR, random),
    hairStyle: pickRandom(BASE_HAIRSTYLE_OPTIONS, random).value,
    hairColor: pickRandom(HAIR_COLOR_OPTIONS, random).value,
    skinTone: pickRandom(SKIN_TONE_OPTIONS, random).value,
    eyeStyle: pickRandom(EYE_STYLE_OPTIONS, random).value,
    eyebrowStyle: 1,
    mouthStyle: pickRandom(MOUTH_STYLE_OPTIONS, random).value,
    eyeColor: pickRandom(EYE_COLOR_OPTIONS, random).value,
    outfit,
    shirtColor: shirtColorForOutfit(outfit),
    pet: 'none',
  };
}

export function isOutfitValue(val: string): val is CharacterOutfit {
  return COSMETIC_ITEMS.some((item) => item.category === 'outfit' && item.value === val)
    || islandShops.some((shop) => shop.cosmetic.kind === 'outfit' && shop.cosmetic.value === val);
}

export function shirtColorForOutfit(outfit: CharacterOutfit): string {
  return OUTFIT_ITEMS.find((item) => item.value === outfit)?.shirtColor ?? '#334b78';
}

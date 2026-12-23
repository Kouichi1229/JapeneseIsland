/**
 * 外觀選項與色票資料；由 `cosmetics.ts` 統一輸出。
 */

import type { CharacterEyeColor, CharacterEyebrowStyle, CharacterEyeStyle, CharacterMouthStyle, CharacterSkinTone } from '../types';
import type { FaceStyleOption, OutfitOption, SkinToneOption } from './cosmetics';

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


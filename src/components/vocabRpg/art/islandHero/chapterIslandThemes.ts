/**
 * 三章浮空島的主題設定：每一章有獨立的島型、天空漸層與打光氛圍。
 *
 * 第一章：春櫻晴空新手村（綠草浮島、朱紅鳥居、粉櫻、暖陽）
 * 第二章：秋楓古都町家島（青石板、深褐町家、石燈籠、紅橙楓樹、秋暮金橘）
 * 第三章：紫金神域結界島（深紫岩基、注連繩石柱、紫金神社、金色光塵、暮紫光暈）
 */
import type { VocabRpgTheme } from '../../../../utils/vocabRpg/types';
import { CHAPTER_1_ID, CHAPTER_2_ID, CHAPTER_3_ID } from '../../../../data/vocabRpg/constants';
import type { SkyPalette } from '../SceneAtmosphere3D';

export type ChapterIslandKind = 'springVillage' | 'autumnCapital' | 'divineRealm';

export interface ChapterIslandLighting {
  background: string;
  hemisphereSky: string;
  hemisphereGround: string;
  hemisphereIntensity: number;
  ambientColor: string;
  ambientIntensity: number;
  keyColor: string;
  keyIntensity: number;
  rimColor: string;
  rimIntensity: number;
}

export interface ChapterIslandThemeDef {
  kind: ChapterIslandKind;
  chapterId: string;
  sky: Record<VocabRpgTheme, SkyPalette>;
  lighting: Record<VocabRpgTheme, ChapterIslandLighting>;
}

const DAY = 'milk-tea' as const;
const NIGHT = 'night-sea' as const;

export const CHAPTER_ISLAND_THEMES: Record<ChapterIslandKind, ChapterIslandThemeDef> = {
  springVillage: {
    kind: 'springVillage',
    chapterId: CHAPTER_1_ID,
    sky: {
      [DAY]: { top: 0xfdf6e3, middle: 0xfde68a, bottom: 0xfed7aa, fog: '#FDE68A', fogDensity: 0.032 },
      [NIGHT]: { top: 0x0f172a, middle: 0x1e1b4b, bottom: 0x312e81, fog: '#1E1B4B', fogDensity: 0.045 },
    },
    lighting: {
      [DAY]: {
        background: '#FDF6E3',
        hemisphereSky: '#BFDBFE', hemisphereGround: '#FDE68A', hemisphereIntensity: 0.75,
        ambientColor: '#BFDBFE', ambientIntensity: 0.45,
        keyColor: '#FFF1D6', keyIntensity: 1.25,
        rimColor: '#BAE6FD', rimIntensity: 0.35,
      },
      [NIGHT]: {
        background: '#0F172A',
        hemisphereSky: '#BFDBFE', hemisphereGround: '#1E1B4B', hemisphereIntensity: 0.55,
        ambientColor: '#BFDBFE', ambientIntensity: 0.35,
        keyColor: '#FFF1D6', keyIntensity: 0.8,
        rimColor: '#64DFDF', rimIntensity: 0.5,
      },
    },
  },
  autumnCapital: {
    kind: 'autumnCapital',
    chapterId: CHAPTER_2_ID,
    sky: {
      [DAY]: { top: 0xfde6c8, middle: 0xf5a25c, bottom: 0xb4471f, fog: '#E08A4B', fogDensity: 0.038 },
      [NIGHT]: { top: 0x1b1220, middle: 0x4a1d1a, bottom: 0x7c2d12, fog: '#3B1A16', fogDensity: 0.05 },
    },
    lighting: {
      [DAY]: {
        background: '#F5A25C',
        hemisphereSky: '#FDBA74', hemisphereGround: '#7C2D12', hemisphereIntensity: 0.7,
        ambientColor: '#FED7AA', ambientIntensity: 0.42,
        keyColor: '#FFD9A0', keyIntensity: 1.2,
        rimColor: '#F97316', rimIntensity: 0.45,
      },
      [NIGHT]: {
        background: '#1B1220',
        hemisphereSky: '#B45309', hemisphereGround: '#3B1A16', hemisphereIntensity: 0.5,
        ambientColor: '#FBBF24', ambientIntensity: 0.34,
        keyColor: '#FDE68A', keyIntensity: 0.85,
        rimColor: '#F97316', rimIntensity: 0.55,
      },
    },
  },
  divineRealm: {
    kind: 'divineRealm',
    chapterId: CHAPTER_3_ID,
    sky: {
      [DAY]: { top: 0x1e0b36, middle: 0x4c1d95, bottom: 0x8b5cf6, fog: '#3B0764', fogDensity: 0.05 },
      [NIGHT]: { top: 0x0b0618, middle: 0x2e1065, bottom: 0x5b21b6, fog: '#1E0B36', fogDensity: 0.055 },
    },
    lighting: {
      [DAY]: {
        background: '#2E1065',
        hemisphereSky: '#C4B5FD', hemisphereGround: '#2E1065', hemisphereIntensity: 0.55,
        ambientColor: '#7C3AED', ambientIntensity: 0.42,
        keyColor: '#FDE68A', keyIntensity: 1.05,
        rimColor: '#A855F7', rimIntensity: 0.65,
      },
      [NIGHT]: {
        background: '#0B0618',
        hemisphereSky: '#A78BFA', hemisphereGround: '#1E0B36', hemisphereIntensity: 0.45,
        ambientColor: '#6D28D9', ambientIntensity: 0.38,
        keyColor: '#FCD34D', keyIntensity: 0.95,
        rimColor: '#C084FC', rimIntensity: 0.7,
      },
    },
  },
};

export const CHAPTER_ISLAND_ORDER: ChapterIslandKind[] = ['springVillage', 'autumnCapital', 'divineRealm'];

/** 依章節 id 取得島型設定；未知章節一律回退第一章的春櫻新手村。 */
export function chapterIslandThemeOf(chapterId?: string): ChapterIslandThemeDef {
  return Object.values(CHAPTER_ISLAND_THEMES).find((entry) => entry.chapterId === chapterId)
    ?? CHAPTER_ISLAND_THEMES.springVillage;
}

/** 三個章節的島型 id（供測試與除錯確認章節差異）。 */
export function chapterIslandKindOf(chapterId?: string): ChapterIslandKind {
  return chapterIslandThemeOf(chapterId).kind;
}

/**
 * 「心動相簿（CG Gallery）」的 24 張紀念 CG 清單（純資料，不引入 React／瀏覽器 API）。
 *
 * 六位主角 × Lv.2～Lv.5 四個心動階段；標題直接沿用對應心動劇場的劇本標題，
 * 避免相簿與劇場兩邊文案走鐘。目前只有 Lv.2（粉心）已有實圖，
 * Lv.3～Lv.5 先預留路徑並以「敬請期待」顯示。
 */
import { LOVE_NPCS } from './npcs';
import { loveHeartEventsFor } from './heartEvents';
import type { LoveNpcId } from './types';

export type LoveCgHeartLevel = 2 | 3 | 4 | 5;

export type LoveCgMeta = {
  /** 例如 `haru_heart2`。 */
  id: string;
  characterId: LoveNpcId;
  heartLevel: LoveCgHeartLevel;
  /** 相簿卡片左上角的編號，例如 `#01`～`#04`。 */
  numberLabel: string;
  titleZh: string;
  titleEn: string;
  /** 點擊「▶ 播放重溫」會重播的心動劇場 ID。 */
  eventId: string;
  imageUrl: string;
  /** 目前是否已有實圖；false 代表先顯示「敬請期待」封蠟卡。 */
  isAvailable: boolean;
  /** 未解鎖時顯示的條件文字。 */
  unlockHint: string;
};

export type LoveCgCharacterMeta = {
  characterId: LoveNpcId;
  name: string;
  kana: string;
  role: string;
  /** Q 版圓形頭像；圖檔缺席時改用 fallbackPortraitUrl 或姓名徽章。 */
  iconUrl: string;
  fallbackPortraitUrl: string;
  /** 角色專屬主題色（相簿卡片光暈、選中頭像外框）。 */
  themeColor: string;
  /** 角色柔和底色（頭像底圈、未解鎖封蠟）。 */
  softColor: string;
};

/** 相簿頭像列與卡片的固定顯示順序。 */
export const LOVE_CG_GALLERY_ORDER: readonly LoveNpcId[] = [
  'haru', 'momo', 'ren', 'kotoha', 'reina', 'shion',
];

export const LOVE_CG_HEART_LEVELS: readonly LoveCgHeartLevel[] = [2, 3, 4, 5];

export const LOVE_CG_LEVEL_LABEL: Record<LoveCgHeartLevel, string> = {
  2: '粉心',
  3: '雙粉心',
  4: '閃耀心',
  5: '滿溢紅心',
};

export function loveCgId(characterId: LoveNpcId, heartLevel: LoveCgHeartLevel): string {
  return `${characterId}_heart${heartLevel}`;
}

export function loveCgNumberLabel(heartLevel: LoveCgHeartLevel): string {
  return `#${String(heartLevel - 1).padStart(2, '0')}`;
}

export function loveCgImageUrl(characterId: LoveNpcId, heartLevel: LoveCgHeartLevel): string {
  return `/images/love/cg/${characterId}_heart${heartLevel}.jpg`;
}

export function loveCgUnlockHint(heartLevel: LoveCgHeartLevel, available: boolean): string {
  if (!available) return '敬請期待';
  return `♥ Lv.${heartLevel} ${LOVE_CG_LEVEL_LABEL[heartLevel]}事件解鎖`;
}

const CHARACTER_META: Record<LoveNpcId, LoveCgCharacterMeta> = Object.fromEntries(
  LOVE_NPCS.map((npc) => [npc.id, {
    characterId: npc.id,
    name: npc.name,
    kana: npc.kana,
    role: npc.role,
    iconUrl: `/images/love/icons/${npc.id}_chibi.png`,
    fallbackPortraitUrl: `/images/love/${npc.id}_normal.png`,
    themeColor: npc.palette.accent,
    softColor: npc.palette.primary,
  }]),
) as Record<LoveNpcId, LoveCgCharacterMeta>;

export const LOVE_CG_CHARACTERS: readonly LoveCgCharacterMeta[] =
  LOVE_CG_GALLERY_ORDER.map((id) => CHARACTER_META[id]);

function buildLoveCgs(): LoveCgMeta[] {
  return LOVE_CG_GALLERY_ORDER.flatMap((characterId) => {
    const events = loveHeartEventsFor(characterId);
    return LOVE_CG_HEART_LEVELS.map((heartLevel) => {
      const event = events.find((item) => item.level === heartLevel);
      const isAvailable = heartLevel === 2;
      return {
        id: loveCgId(characterId, heartLevel),
        characterId,
        heartLevel,
        numberLabel: loveCgNumberLabel(heartLevel),
        titleZh: event?.titleZh ?? '',
        titleEn: event?.titleEn ?? '',
        eventId: event?.id ?? `${characterId}-heart-lv${heartLevel}`,
        imageUrl: loveCgImageUrl(characterId, heartLevel),
        isAvailable,
        unlockHint: loveCgUnlockHint(heartLevel, isAvailable),
      };
    });
  });
}

export const LOVE_CGS: readonly LoveCgMeta[] = buildLoveCgs();

export const LOVE_CG_TOTAL = LOVE_CGS.length;

export const LOVE_CG_BY_ID: ReadonlyMap<string, LoveCgMeta> =
  new Map(LOVE_CGS.map((cg) => [cg.id, cg]));

export const LOVE_CG_IDS: readonly string[] = LOVE_CGS.map((cg) => cg.id);

export function isLoveCgId(value: unknown): value is string {
  return typeof value === 'string' && LOVE_CG_BY_ID.has(value);
}

export function loveCgsForCharacter(characterId: LoveNpcId): LoveCgMeta[] {
  return LOVE_CGS.filter((cg) => cg.characterId === characterId);
}

/** 心動劇場高潮時要展示的 CG；沒有對應 CG 或還沒實圖時回傳 null。 */
export function loveCgForEvent(characterId: LoveNpcId, level: number): LoveCgMeta | null {
  if (level !== 2 && level !== 3 && level !== 4 && level !== 5) return null;
  const cg = LOVE_CG_BY_ID.get(loveCgId(characterId, level as LoveCgHeartLevel));
  return cg && cg.isAvailable ? cg : null;
}

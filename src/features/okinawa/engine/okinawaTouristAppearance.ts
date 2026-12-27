/**
 * 沖繩旅行島路人／隨機 NPC 的外觀規則（純計算）。
 *
 * 觀光島只允許一般旅遊造型：草帽、太陽眼鏡或無頭飾；
 * 戀愛心動島的六件定情信物（`LOVE_KEEPSAKES`）屬於玩家專屬回憶，
 * 嚴禁出現在任何非玩家路人身上，也不允許路人配戴其他活動限定頭飾。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import { createRandomAppearance } from '../../../data/cosmetics';
import { LOVE_KEEPSAKES } from '../../../data/love/keepsakes';
import type { CharacterAppearance, CharacterHeadwear } from '../../../types';

/** 路邊 NPC 唯一允許的三種頭部造型（普通旅遊帽、草帽、太陽眼鏡、無頭飾）。 */
export const OKINAWA_TOURIST_HEADWEAR: readonly CharacterHeadwear[] = ['none', 'straw-hat', 'silver-goggles'];

/** 戀愛心動島六件定情信物的 ID：任何路人 NPC 都不得持有。 */
export const LOVE_KEEPSAKE_IDS: readonly string[] = LOVE_KEEPSAKES.map((keepsake) => keepsake.id);

const TOURIST_HEADWEAR_SET = new Set<string>(OKINAWA_TOURIST_HEADWEAR);
const LOVE_KEEPSAKE_ID_SET = new Set<string>(LOVE_KEEPSAKE_IDS);

export function isLoveKeepsakeId(value: unknown): boolean {
  return typeof value === 'string' && LOVE_KEEPSAKE_ID_SET.has(value);
}

export function isTouristHeadwear(value: unknown): value is CharacterHeadwear {
  return typeof value === 'string' && TOURIST_HEADWEAR_SET.has(value);
}

function pickHeadwear(random: () => number): CharacterHeadwear {
  const index = Math.min(OKINAWA_TOURIST_HEADWEAR.length - 1, Math.floor(random() * OKINAWA_TOURIST_HEADWEAR.length));
  return OKINAWA_TOURIST_HEADWEAR[index];
}

/**
 * 把任意外觀收斂成合法旅遊造型：
 * 頭飾不在白名單就換成隨機旅遊頭飾，定情信物一律卸下、寵物不跟隨。
 */
export function sanitizeOkinawaTouristAppearance(
  appearance: CharacterAppearance,
  random: () => number = Math.random,
): CharacterAppearance {
  const equippedKeepsake = isLoveKeepsakeId(appearance.equippedKeepsake) ? null : appearance.equippedKeepsake ?? null;
  return {
    ...appearance,
    headwear: isTouristHeadwear(appearance.headwear) ? appearance.headwear : pickHeadwear(random),
    pet: 'none',
    equippedKeepsake,
  };
}

/** 觀光島隨機路人：一般五官、服裝與髮型，但頭飾與配件一律走旅遊白名單。 */
export function createOkinawaTouristAppearance(random: () => number = Math.random): CharacterAppearance {
  return sanitizeOkinawaTouristAppearance(createRandomAppearance(random), random);
}

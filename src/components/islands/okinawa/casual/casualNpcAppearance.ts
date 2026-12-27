import { createRandomAppearance } from '../../../../data/cosmetics';
import { sanitizeOkinawaTouristAppearance } from '../../../../features/okinawa/engine/okinawaTouristAppearance';
import type { OkinawaCasualNpcId } from '../../../../data/okinawa/travelCasualChats';
import type { CharacterAppearance } from '../../../../types';

/** 只用既有換裝項目，替 11 位一般島民挑出符合身分的固定外觀。 */
const OVERRIDES: Partial<Record<OkinawaCasualNpcId, Partial<CharacterAppearance>>> = {
  'airport-ground-staff': { outfit: 'indigo-haori', headwear: 'none', hairStyle: 'short', hairColor: 'charcoal', mouthStyle: 1 },
  'arriving-tourist': { outfit: 'matcha-cape', headwear: 'straw-hat', hairStyle: 'bob', hairColor: 'milk-tea', mouthStyle: 4 },
  'soba-stall-owner': { outfit: 'indigo-haori', headwear: 'none', hairStyle: 'short', hairColor: 'charcoal', mouthStyle: 1 },
  'bingata-clerk': { outfit: 'matcha-cape', headwear: 'none', hairStyle: 'bob', hairColor: 'milk-tea', mouthStyle: 4 },
  'konbini-clerk': { outfit: 'hakone-yukata', headwear: 'none', hairStyle: 'parted', hairColor: 'chestnut', mouthStyle: 1 },
  'tsuboya-potter': { outfit: 'indigo-haori', headwear: 'none', hairStyle: 'parted', hairColor: 'charcoal', mouthStyle: 1 },
  'shuri-grandma': { outfit: 'hakone-yukata', headwear: 'none', hairStyle: 'buns', hairColor: 'milk-tea', mouthStyle: 4 },
  'minshuku-helper': { outfit: 'hakone-yukata', headwear: 'none', hairStyle: 'bob', hairColor: 'chestnut', mouthStyle: 4 },
  'senaga-cafe-clerk': { outfit: 'matcha-cape', headwear: 'none', hairStyle: 'bob', hairColor: 'milk-tea', mouthStyle: 4 },
  'sunset-photographer': { outfit: 'matcha-cape', headwear: 'straw-hat', hairStyle: 'short', hairColor: 'charcoal', mouthStyle: 1 },
  'taketomi-guide': { outfit: 'indigo-haori', headwear: 'straw-hat', hairStyle: 'parted', hairColor: 'charcoal', mouthStyle: 4 },
};

function seededRandom(seed: number) {
  let value = seed >>> 0;
  return () => {
    value += 0x6d2b79f5;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function idSeed(id: string): number {
  let seed = 7;
  for (let index = 0; index < id.length; index += 1) seed = (seed * 31 + id.charCodeAt(index)) >>> 0;
  return seed;
}

/** 同一位 NPC 每次載入都長一樣，避免每次進島外觀跳動。 */
export function casualNpcAppearance(id: OkinawaCasualNpcId): CharacterAppearance {
  const random = seededRandom(idSeed(id));
  return sanitizeOkinawaTouristAppearance({
    ...createRandomAppearance(random),
    pet: 'none',
    ...(OVERRIDES[id] ?? {}),
  }, random);
}

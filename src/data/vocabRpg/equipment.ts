import type { VocabRpgItemDef, VocabRpgItemId } from '../../utils/vocabRpg/types';

/**
 * RPG 專屬裝備庫（PRD 4.1～4.3）。僅限單字冒險島內生效，價格以全站旅行金幣計價。
 */
export const VOCAB_RPG_ITEMS: VocabRpgItemDef[] = [
  // 主手奧義法器
  {
    id: 'wooden_ema',
    slot: 'weapon',
    price: 0,
    gaugeMax: 5,
    ultimateDamage: 80,
  },
  {
    id: 'fox_mask',
    slot: 'weapon',
    price: 500,
    gaugeMax: 5,
    ultimateDamage: 80,
    substitutes: 1,
  },
  {
    id: 'gold_fan',
    slot: 'weapon',
    price: 2000,
    gaugeMax: 4,
    ultimateDamage: 80,
  },
  {
    id: 'festival_lanterns',
    slot: 'weapon',
    price: 5000,
    gaugeMax: 5,
    ultimateDamage: 160,
    syncsNotebookOnUltimate: true,
  },
  // 隨身言靈護符
  {
    id: 'furigana_loupe',
    slot: 'talisman',
    price: 400,
    showsFurigana: true,
  },
  {
    id: 'maneki_bell',
    slot: 'talisman',
    price: 1800,
    goldBonus: 0.4,
  },
  {
    id: 'purifying_whisk',
    slot: 'talisman',
    price: 2200,
    canRemoveOption: true,
  },
  {
    id: 'sacred_gohei',
    slot: 'talisman',
    price: 4500,
    mistakePenaltyMultiplier: 2,
    rewardMultiplier: 2,
  },
  // 茶屋補給品
  {
    id: 'matcha_daifuku',
    slot: 'consumable',
    price: 50,
    healsHp: 30,
  },
  {
    id: 'lucky_omikuji',
    slot: 'consumable',
    price: 120,
    startingCombo: 2,
    startingGauge: 2,
  },
];

export const VOCAB_RPG_ITEM_MAP: Record<VocabRpgItemId, VocabRpgItemDef> = VOCAB_RPG_ITEMS.reduce(
  (map, item) => ({ ...map, [item.id]: item }),
  {} as Record<VocabRpgItemId, VocabRpgItemDef>,
);

export function findVocabRpgItem(id: string): VocabRpgItemDef | null {
  return VOCAB_RPG_ITEM_MAP[id as VocabRpgItemId] ?? null;
}

/** 每把法器對應的奧義蓄力條美術（勾玉／摺扇／燈籠）。 */
export const WEAPON_GAUGE_VARIANT: Record<string, 'magatama' | 'fan' | 'lantern'> = {
  wooden_ema: 'magatama',
  fox_mask: 'magatama',
  gold_fan: 'fan',
  festival_lanterns: 'lantern',
};

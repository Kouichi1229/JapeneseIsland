/**
 * 行前整備「角色裝備屬性」純邏輯：把主手法器與護符換算成紙娃娃面板顯示的戰鬥數值，
 * 並提供更換裝備前後的差值（供介面以綠色高亮顯示提升幅度）。無 React／three 依賴。
 */
import { findVocabRpgItem } from '../../../data/vocabRpg/equipment';
import { BASE_DAMAGE, CRIT_MULTIPLIER, DEFAULT_GAUGE_MAX, PLAYER_MAX_HP } from '../../../data/vocabRpg/constants';
import type { VocabRpgSaveData } from '../types';

export interface LoadoutStats {
  /** 元氣上限（HP）。 */
  maxHp: number;
  /** 言靈基礎傷害。 */
  baseDamage: number;
  /** 會心暴擊倍率。 */
  critMultiplier: number;
  /** 奧義所需連擊數（越低越好）。 */
  ultimateCombo: number;
  /** Fever 金幣加成比率（0.4 代表 +40%）。 */
  feverGoldBonus: number;
  /** 替身防錯次數。 */
  substitutes: number;
}

export type LoadoutStatKey = keyof LoadoutStats;

/** 數值越低越好的屬性：奧義所需連擊數。 */
const LOWER_IS_BETTER: ReadonlySet<LoadoutStatKey> = new Set<LoadoutStatKey>(['ultimateCombo']);

export interface LoadoutStatDelta {
  key: LoadoutStatKey;
  value: number;
  /** 相對基準值的變化量（可為負）。 */
  delta: number;
  /** 這次變化是否讓冒險者變強。 */
  better: boolean;
}

export function loadoutStats(weaponId: string | null, talismanId: string | null): LoadoutStats {
  const weapon = weaponId ? findVocabRpgItem(weaponId) : null;
  const talisman = talismanId ? findVocabRpgItem(talismanId) : null;
  return {
    maxHp: PLAYER_MAX_HP,
    baseDamage: BASE_DAMAGE,
    critMultiplier: CRIT_MULTIPLIER,
    ultimateCombo: weapon?.gaugeMax ?? DEFAULT_GAUGE_MAX,
    feverGoldBonus: talisman?.goldBonus ?? 0,
    substitutes: weapon?.substitutes ?? 0,
  };
}

export function statsOfSave(save: VocabRpgSaveData): LoadoutStats {
  return loadoutStats(save.equippedWeapon, save.equippedTalisman);
}

/** 裸裝基準值：沒有任何法器／護符加成的原始機體數值。 */
export const BASE_LOADOUT_STATS: LoadoutStats = loadoutStats(null, null);

export function isStatImproved(key: LoadoutStatKey, delta: number): boolean {
  if (delta === 0) return false;
  return LOWER_IS_BETTER.has(key) ? delta < 0 : delta > 0;
}

/** 逐項比較兩組屬性，回傳每項的數值、差值與是否為強化。 */
export function compareLoadoutStats(previous: LoadoutStats, current: LoadoutStats): LoadoutStatDelta[] {
  return (Object.keys(current) as LoadoutStatKey[]).map((key) => {
    const delta = current[key] - previous[key];
    return { key, value: current[key], delta, better: isStatImproved(key, delta) };
  });
}

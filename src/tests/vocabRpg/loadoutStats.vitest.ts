import { describe, expect, it } from 'vitest';
import { BASE_DAMAGE, CRIT_MULTIPLIER, DEFAULT_GAUGE_MAX, PLAYER_MAX_HP } from '../../utils/vocabRpg/constants';
import {
  BASE_LOADOUT_STATS,
  compareLoadoutStats,
  isStatImproved,
  loadoutStats,
  statsOfSave,
} from '../../utils/vocabRpg/loadoutStats';
import { createDefaultSave } from '../../utils/vocabRpg/progressMigration';

describe('角色裝備戰鬥屬性', () => {
  it('裸裝時回傳機體基礎數值', () => {
    expect(BASE_LOADOUT_STATS).toEqual({
      maxHp: PLAYER_MAX_HP,
      baseDamage: BASE_DAMAGE,
      critMultiplier: CRIT_MULTIPLIER,
      ultimateCombo: DEFAULT_GAUGE_MAX,
      feverGoldBonus: 0,
      substitutes: 0,
    });
  });

  it('法器決定奧義連擊數與替身防錯次數', () => {
    expect(loadoutStats('gold_fan', null).ultimateCombo).toBe(4);
    expect(loadoutStats('wooden_ema', null).ultimateCombo).toBe(5);
    expect(loadoutStats('fox_mask', null).substitutes).toBe(1);
    expect(loadoutStats('festival_lanterns', null).substitutes).toBe(0);
  });

  it('護符決定 Fever 金幣加成', () => {
    expect(loadoutStats('wooden_ema', 'maneki_bell').feverGoldBonus).toBeCloseTo(0.4);
    expect(loadoutStats('wooden_ema', 'furigana_loupe').feverGoldBonus).toBe(0);
  });

  it('未知裝備 ID 不會讓面板爆掉，回退成裸裝基準', () => {
    expect(loadoutStats('unknown_relic', 'unknown_talisman')).toEqual(BASE_LOADOUT_STATS);
  });

  it('存檔可直接換算目前總合數值', () => {
    const save = createDefaultSave();
    expect(statsOfSave(save).ultimateCombo).toBe(DEFAULT_GAUGE_MAX);
    expect(statsOfSave({ ...save, equippedWeapon: 'gold_fan', equippedTalisman: 'maneki_bell' })).toMatchObject({
      ultimateCombo: 4,
      feverGoldBonus: 0.4,
    });
  });
});

describe('裝備更換的屬性差值', () => {
  it('奧義連擊數下降與金幣加成提升都算強化', () => {
    const before = loadoutStats('wooden_ema', null);
    const after = loadoutStats('gold_fan', 'maneki_bell');
    const deltas = compareLoadoutStats(before, after);
    const byKey = Object.fromEntries(deltas.map((entry) => [entry.key, entry]));

    expect(byKey.ultimateCombo.value).toBe(4);
    expect(byKey.ultimateCombo.delta).toBe(-1);
    expect(byKey.ultimateCombo.better).toBe(true);

    expect(byKey.feverGoldBonus.value).toBeCloseTo(0.4);
    expect(byKey.feverGoldBonus.delta).toBeCloseTo(0.4);
    expect(byKey.feverGoldBonus.better).toBe(true);
  });

  it('換回較弱的法器時連擊數上升不算強化', () => {
    const deltas = compareLoadoutStats(loadoutStats('gold_fan', null), loadoutStats('wooden_ema', null));
    const combo = deltas.find((entry) => entry.key === 'ultimateCombo');
    expect(combo?.delta).toBe(1);
    expect(combo?.better).toBe(false);
  });

  it('卸下護符時金幣加成下降不算強化', () => {
    const deltas = compareLoadoutStats(loadoutStats('wooden_ema', 'maneki_bell'), loadoutStats('wooden_ema', null));
    const gold = deltas.find((entry) => entry.key === 'feverGoldBonus');
    expect(gold?.delta).toBeCloseTo(-0.4);
    expect(gold?.better).toBe(false);
  });

  it('沒有變化時不標記任何強化', () => {
    const deltas = compareLoadoutStats(BASE_LOADOUT_STATS, loadoutStats('wooden_ema', null));
    expect(deltas.every((entry) => entry.better === false)).toBe(true);
    expect(deltas.every((entry) => entry.delta === 0)).toBe(true);
  });

  it('isStatImproved：越低越好的屬性單獨判定', () => {
    expect(isStatImproved('ultimateCombo', -1)).toBe(true);
    expect(isStatImproved('ultimateCombo', 1)).toBe(false);
    expect(isStatImproved('substitutes', 1)).toBe(true);
    expect(isStatImproved('feverGoldBonus', -0.4)).toBe(false);
    expect(isStatImproved('maxHp', 0)).toBe(false);
  });
});

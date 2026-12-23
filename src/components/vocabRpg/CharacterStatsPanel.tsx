import React from 'react';
import type { LoadoutStatDelta, LoadoutStatKey } from '../../utils/vocabRpg/loadoutStats';
import type { VrpgT } from './text';

const signed = (value: number) => (value > 0 ? `+${value}` : `${value}`);

function valueText(key: LoadoutStatKey, value: number, t: VrpgT): string {
  switch (key) {
    case 'critMultiplier':
      return t('vrpg.equip.valueCrit', { value: value.toFixed(1) });
    case 'ultimateCombo':
      return t('vrpg.equip.valueCombo', { count: value });
    case 'feverGoldBonus':
      return t('vrpg.equip.valuePercent', { percent: signed(Math.round(value * 100)) });
    case 'substitutes':
      return t('vrpg.equip.valueTimes', { count: value });
    case 'maxHp':
    case 'baseDamage':
    default:
      return t('vrpg.equip.valueNumber', { value });
  }
}

function deltaText(key: LoadoutStatKey, delta: number, t: VrpgT): string {
  switch (key) {
    case 'feverGoldBonus':
      return t('vrpg.equip.deltaPercent', { delta: signed(Math.round(delta * 100)) });
    case 'ultimateCombo':
    case 'substitutes':
    case 'maxHp':
    case 'baseDamage':
    case 'critMultiplier':
    default:
      return t('vrpg.equip.deltaNumber', { delta: signed(delta) });
  }
}

const LABEL_KEY: Record<LoadoutStatKey, string> = {
  maxHp: 'vrpg.equip.statHp',
  baseDamage: 'vrpg.equip.statDamage',
  critMultiplier: 'vrpg.equip.statCrit',
  ultimateCombo: 'vrpg.equip.statCombo',
  feverGoldBonus: 'vrpg.equip.statGold',
  substitutes: 'vrpg.equip.statSubstitute',
};

const ORDER: LoadoutStatKey[] = [
  'maxHp',
  'baseDamage',
  'critMultiplier',
  'ultimateCombo',
  'feverGoldBonus',
  'substitutes',
];

export interface CharacterStatsPanelProps {
  t: VrpgT;
  deltas: LoadoutStatDelta[];
}

/** 角色戰鬥屬性面板：依目前裝備即時計算，強化中的數值以綠色高亮並標出變化量。 */
export const CharacterStatsPanel: React.FC<CharacterStatsPanelProps> = ({ t, deltas }) => {
  const byKey = new Map(deltas.map((entry) => [entry.key, entry]));
  return (
    <section className="vrpg-stats" aria-label={t('vrpg.equip.statsTitle')}>
      <h3 className="vrpg-stats-title">{t('vrpg.equip.statsTitle')}</h3>
      <div className="vrpg-stats-grid">
        {ORDER.map((key) => {
          const entry = byKey.get(key);
          const value = entry?.value ?? 0;
          const delta = entry?.delta ?? 0;
          const improved = Boolean(entry?.better);
          // 從裸裝基準起算時，數值本身即為裝備加成（例如 +40%），不必再重複顯示差值。
          const showDelta = improved && delta !== value;
          return (
            <div key={key} className={`vrpg-stat-card${improved ? ' improved' : ''}`}>
              <span className="vrpg-stat-label">{t(LABEL_KEY[key])}</span>
              <strong className="vrpg-stat-value">
                {valueText(key, value, t)}
                {showDelta ? <em className="vrpg-stat-delta">{deltaText(key, delta, t)}</em> : null}
              </strong>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default CharacterStatsPanel;

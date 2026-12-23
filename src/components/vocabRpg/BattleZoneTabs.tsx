import React from 'react';
import type { VrpgT } from './text';
import { VOCAB_RPG_ZONES, type VocabRpgZoneId } from './zones';

export interface BattleZoneTabsProps {
  t: VrpgT;
  zone: VocabRpgZoneId;
  onChange: (zone: VocabRpgZoneId) => void;
}

/** 戰區切換分頁：低階新手村、中階古都試煉、高階神域（顯示敬請期待）。 */
export const BattleZoneTabs: React.FC<BattleZoneTabsProps> = ({ t, zone, onChange }) => (
  <div className="vrpg-zone-tabs" role="tablist" aria-label={t('vrpg.zone.label')}>
    {VOCAB_RPG_ZONES.map((entry) => {
      const active = entry.id === zone;
      return (
        <button
          key={entry.id}
          type="button"
          role="tab"
          aria-selected={active}
          disabled={!entry.available}
          className={`vrpg-zone-tab${active ? ' active' : ''}${entry.available ? '' : ' coming-soon'}`}
          onClick={() => {
            if (entry.available) onChange(entry.id);
          }}
        >
          <span className="vrpg-zone-tab-label">{t(entry.tabKey)}</span>
          {entry.available ? null : (
            <small className="vrpg-zone-tab-badge">{t('vrpg.zone.comingSoon')}</small>
          )}
        </button>
      );
    })}
  </div>
);

export default BattleZoneTabs;

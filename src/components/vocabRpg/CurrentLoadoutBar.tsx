'use client';

import React from 'react';
import { findVocabRpgItem } from '../../data/vocabRpg/equipment';
import { EquipmentIcon } from './art/EquipmentIcons';
import type { VrpgT } from './text';
import type { VocabRpgSaveData, VocabRpgTheme } from '../../utils/vocabRpg/types';

export interface CurrentLoadoutBarProps {
  t: VrpgT;
  theme: VocabRpgTheme;
  save: VocabRpgSaveData;
  /** 點擊護符槽：一鍵卸下目前護符。 */
  onUnequipTalisman: () => void;
}

function bagCount(save: VocabRpgSaveData): number {
  return Object.values(save.consumables).reduce((total, count) => total + count, 0);
}

/** 道具屋中的「冒險者目前配置」三格裝備欄：法器、護符、補給行囊。 */
export const CurrentLoadoutBar: React.FC<CurrentLoadoutBarProps> = ({ t, theme, save, onUnequipTalisman }) => {
  const weapon = findVocabRpgItem(save.equippedWeapon);
  const talisman = save.equippedTalisman ? findVocabRpgItem(save.equippedTalisman) : null;
  const supplies = bagCount(save);

  return (
    <section className="vrpg-loadout" aria-label={t('vrpg.shop.loadoutTitle')}>
      <div className={`vrpg-loadout-slot ${weapon ? 'filled equipped' : ''}`} aria-label={t('vrpg.shop.loadoutWeapon')}>
        <span className="vrpg-loadout-label">{t('vrpg.shop.loadoutWeapon')}</span>
        {weapon ? (
          <>
            <EquipmentIcon itemId={weapon.id} theme={theme} className="w-9 h-9" />
            <span className="vrpg-loadout-name">{t(`vrpg.item.${weapon.id}.name`)}</span>
          </>
        ) : (
          <span className="vrpg-loadout-empty">{t('vrpg.shop.loadoutEmpty')}</span>
        )}
      </div>

      <button
        type="button"
        className={`vrpg-loadout-slot ${talisman ? 'filled equipped actionable' : ''}`}
        onClick={onUnequipTalisman}
        disabled={!talisman}
        title={talisman ? t('vrpg.shop.loadoutTapToUnequip') : t('vrpg.shop.loadoutEmpty')}
        aria-label={talisman ? `${t('vrpg.shop.loadoutTalisman')} ${t('vrpg.shop.loadoutTapToUnequip')}` : t('vrpg.shop.loadoutTalisman')}
      >
        <span className="vrpg-loadout-label">{t('vrpg.shop.loadoutTalisman')}</span>
        {talisman ? (
          <>
            <EquipmentIcon itemId={talisman.id} theme={theme} className="w-9 h-9" />
            <span className="vrpg-loadout-name">{t(`vrpg.item.${talisman.id}.name`)}</span>
            <span className="vrpg-loadout-hint">{t('vrpg.shop.loadoutTapToUnequip')}</span>
          </>
        ) : (
          <span className="vrpg-loadout-empty">{t('vrpg.shop.loadoutEmpty')}</span>
        )}
      </button>

      <div className={`vrpg-loadout-slot ${supplies > 0 ? 'filled equipped' : ''}`} aria-label={t('vrpg.shop.loadoutBag')}>
        <span className="vrpg-loadout-label">{t('vrpg.shop.loadoutBag')}</span>
        {supplies > 0 ? (
          <>
            <EquipmentIcon itemId="matcha_daifuku" theme={theme} className="w-9 h-9" />
            <span className="vrpg-loadout-name">{t('vrpg.shop.loadoutBagCount', { count: supplies })}</span>
          </>
        ) : (
          <span className="vrpg-loadout-empty">{t('vrpg.shop.loadoutBagEmpty')}</span>
        )}
      </div>
    </section>
  );
};

export default CurrentLoadoutBar;

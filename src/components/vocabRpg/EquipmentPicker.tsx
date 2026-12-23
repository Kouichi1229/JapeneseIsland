import React from 'react';
import { findVocabRpgItem } from '../../data/vocabRpg/equipment';
import { EquipmentIcon } from './art/EquipmentIcons';
import { VrpgNavButton } from './VrpgNavButton';
import type { EquipmentSlotId } from './EquipmentSlots';
import type { VrpgT } from './text';
import type { VocabRpgSaveData, VocabRpgTheme } from '../../utils/vocabRpg/types';

export interface EquipmentPickerProps {
  t: VrpgT;
  theme: VocabRpgTheme;
  save: VocabRpgSaveData;
  slot: EquipmentSlotId;
  onEquip: (itemId: string) => void;
  onClose: () => void;
}

/** 裝備槽點擊後展開的持有品清單：切換法器或替換／卸下護符。 */
export const EquipmentPicker: React.FC<EquipmentPickerProps> = ({ t, theme, save, slot, onEquip, onClose }) => {
  const ownedIds = slot === 'weapon' ? save.ownedWeapons : save.ownedTalismans;
  const equippedId = slot === 'weapon' ? save.equippedWeapon : save.equippedTalisman;
  const items = ownedIds.map((id) => findVocabRpgItem(id)).filter((item) => item !== null);

  return (
    <section className="vrpg-picker" aria-label={slot === 'weapon' ? t('vrpg.equip.pickerWeapon') : t('vrpg.equip.pickerTalisman')}>
      <header className="vrpg-picker-head">
        <h3>{slot === 'weapon' ? t('vrpg.equip.pickerWeapon') : t('vrpg.equip.pickerTalisman')}</h3>
        <VrpgNavButton icon="close" label={t('vrpg.common.close')} onClick={onClose} />
      </header>

      {items.length === 0 ? (
        <p className="vrpg-picker-empty">{t('vrpg.equip.pickerEmpty')}</p>
      ) : (
        <ul className="vrpg-picker-list">
          {items.map((item) => {
            const equipped = equippedId === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  className={`vrpg-picker-item${equipped ? ' equipped' : ''}`}
                  onClick={() => onEquip(item.id)}
                  title={t(`vrpg.item.${item.id}.desc`)}
                >
                  <EquipmentIcon itemId={item.id} theme={theme} className="w-9 h-9" />
                  <span className="vrpg-picker-item-body">
                    <strong>{t(`vrpg.item.${item.id}.name`)}</strong>
                    <small>{t(`vrpg.item.${item.id}.desc`)}</small>
                  </span>
                  <span className="vrpg-picker-item-action rounded-full border-b-4 transition-all">
                    {equipped ? t('vrpg.equip.remove') : t('vrpg.equip.equipNow')}
                  </span>
                  {equipped ? <span className="vrpg-seal-badge">{t('vrpg.shop.equipped')}</span> : null}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};

export default EquipmentPicker;

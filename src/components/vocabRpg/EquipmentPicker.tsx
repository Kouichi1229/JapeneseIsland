import React, { useEffect } from 'react';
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

/**
 * 裝備槽點擊後的中央浮層：桌機與手機同一套 2×2 道具格，
 * 一屏看完持有裝備，不排在面板下方、不用往下滑。
 */
export const EquipmentPicker: React.FC<EquipmentPickerProps> = ({ t, theme, save, slot, onEquip, onClose }) => {
  const ownedIds = slot === 'weapon' ? save.ownedWeapons : save.ownedTalismans;
  const equippedId = slot === 'weapon' ? save.equippedWeapon : save.equippedTalisman;
  const items = ownedIds.map((id) => findVocabRpgItem(id)).filter((item) => item !== null);
  const title = slot === 'weapon' ? t('vrpg.equip.pickerWeapon') : t('vrpg.equip.pickerTalisman');

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div className="vrpg-picker-backdrop" onClick={onClose}>
      <section
        className="vrpg-picker"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(event) => event.stopPropagation()}
      >
        <header className="vrpg-picker-head">
          <h3>{title}</h3>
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
                    <EquipmentIcon itemId={item.id} theme={theme} className="w-11 h-11" />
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
    </div>
  );
};

export default EquipmentPicker;
